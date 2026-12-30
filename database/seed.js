/**
 * CLASSINFY — Idempotent Database Schema Sync & Seeder
 * Source: Kampus UNESA 5 Magetan — Rekapitulasi Penggunaan Ruang Perkuliahan (Gasal 2026/2027)
 *
 * Usage:
 *   npm run seed             # Sync schema & seed missing data
 *   npm run seed:force       # Refresh Gasal 2026/2027 schedules before inserting
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const {
  sequelize,
  Role,
  User,
  Room,
  Schedule,
  Booking,
  BookingLog,
  Prodi,
  Matkul,
  Kelas,
  Notification,
  isDatabaseConfigured,
} = require('../models');

const DATA_FILE = path.join(__dirname, 'unesa5_data.json');
const RESET_SCHEDULES = process.argv.includes('--reset-schedules');
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'password123';

async function syncSchema() {
  console.log('📦 Sinkronisasi schema PostgreSQL...');
  await sequelize.authenticate();
  await Role.sync();
  await Prodi.sync();
  await Matkul.sync();
  await Kelas.sync();
  await Room.sync();
  await User.sync();
  await Schedule.sync();
  await Booking.sync();
  await BookingLog.sync();
  await Notification.sync();
  await sequelize.sync();
  console.log('✅ Semua tabel siap.');
}

async function seedDatabase() {
  if (!isDatabaseConfigured()) {
    throw new Error('DATABASE_URL / POSTGRES_URL belum diset. Jalankan dengan .env atau vercel env pull.');
  }

  const payload = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  await syncSchema();

  // 1. Roles (idempotent)
  for (const role of payload.roles) {
    await Role.findOrCreate({ where: { id: role.id }, defaults: role });
  }
  await sequelize.query(`SELECT setval(pg_get_serial_sequence('"Roles"', 'id'), COALESCE((SELECT MAX(id) FROM "Roles"), 1));`);
  console.log(`✅ Roles: ${payload.roles.length}`);

  // 2. Prodis (preserve IDs for Matkul/Kelas foreign keys)
  for (const p of payload.prodis) {
    const existing = await Prodi.findOne({ where: { code: p.code } });
    if (!existing) {
      await Prodi.create({ id: p.id, code: p.code, name: p.name });
    }
  }
  await sequelize.query(`SELECT setval(pg_get_serial_sequence('"Prodis"', 'id'), COALESCE((SELECT MAX(id) FROM "Prodis"), 1));`);
  const prodiRows = await Prodi.findAll();
  const prodiByOldId = new Map();
  for (const p of payload.prodis) {
    const match = prodiRows.find((r) => r.code === p.code);
    if (match) prodiByOldId.set(p.id, match.id);
  }
  console.log(`✅ Prodis: ${prodiRows.length}`);

  // 3. Matkuls
  let matkulAdded = 0;
  for (const m of payload.matkuls) {
    const targetProdiId = prodiByOldId.get(m.prodiId);
    if (!targetProdiId) continue;
    const [, created] = await Matkul.findOrCreate({
      where: { code: m.code },
      defaults: { name: m.name, prodiId: targetProdiId },
    });
    if (created) matkulAdded += 1;
  }
  console.log(`✅ Matkuls: +${matkulAdded} baru (total ${await Matkul.count()})`);

  // 4. Kelas
  let kelasAdded = 0;
  for (const k of payload.kelas) {
    const targetProdiId = prodiByOldId.get(k.prodiId);
    if (!targetProdiId) continue;
    const [, created] = await Kelas.findOrCreate({
      where: { code: k.code },
      defaults: { name: k.name, prodiId: targetProdiId },
    });
    if (created) kelasAdded += 1;
  }
  console.log(`✅ Kelas: +${kelasAdded} baru (total ${await Kelas.count()})`);

  // 5. Rooms (20 official UNESA 5 Magetan rooms)
  const roomIdByCode = new Map();
  for (const r of payload.rooms) {
    const [room] = await Room.findOrCreate({
      where: { code: r.code },
      defaults: {
        name: r.name,
        capacity: r.capacity,
        location: r.location,
        facilities: r.facilities,
        status: r.status,
      },
    });
    // Ensure richer metadata is applied on re-seed
    if (room.location === 'Kampus UNESA MG' || !room.facilities || room.facilities.length === 0) {
      await room.update({
        name: r.name,
        capacity: r.capacity,
        location: r.location,
        facilities: r.facilities,
      });
    }
    roomIdByCode.set(r.code, room.id);
  }
  console.log(`✅ Rooms: ${roomIdByCode.size}`);

  // 6. Demo Users (sanitized — NO real user data from legacy dump)
  const infProdi = prodiRows.find((p) => p.code === 'S1-INF');
  const demoUsers = [
    { username: 'Admin CLASSINFY', email: 'admin@classinfy.ac.id', roleId: 1, prodiId: null },
    { username: 'Dosen Informatika', email: 'dosen@classinfy.ac.id', roleId: 3, prodiId: infProdi?.id || null },
    { username: 'PJ Mata Kuliah', email: 'pj@classinfy.ac.id', roleId: 4, prodiId: infProdi?.id || null },
    { username: 'Mahasiswa UNESA 5', email: 'mahasiswa@classinfy.ac.id', roleId: 2, prodiId: infProdi?.id || null },
  ];

  const demoUserMap = {};
  for (const du of demoUsers) {
    const [u] = await User.findOrCreate({
      where: { email: du.email },
      defaults: {
        username: du.username,
        password: DEMO_PASSWORD, // Hashed by User beforeCreate hook
        roleId: du.roleId,
        prodiId: du.prodiId,
        isVerified: true,
        verifiedAt: new Date(),
      },
    });
    demoUserMap[du.email] = u;
  }
  console.log(`✅ Demo accounts siap (${demoUsers.map((d) => d.email).join(', ')})`);

  // 7. Schedules (Gasal 2026/2027)
  if (RESET_SCHEDULES) {
    const deleted = await Schedule.destroy({ where: { semester: payload.semester } });
    console.log(`🗑️  Menghapus ${deleted} jadwal lama (${payload.semester})`);
  }

  const existingScheduleCount = await Schedule.count({ where: { semester: payload.semester } });
  if (existingScheduleCount === 0 || RESET_SCHEDULES) {
    const pjUser = demoUserMap['pj@classinfy.ac.id'];
    const rows = [];
    for (const s of payload.schedules) {
      const roomId = roomIdByCode.get(s.roomCode);
      if (!roomId) continue;
      rows.push({
        roomId,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
        activity: s.activity,
        semester: s.semester,
        status: s.status,
        pjId: s.roomCode === 'MG1.04.08' && /Inf/i.test(s.activity) ? pjUser?.id || null : null,
      });
    }
    await Schedule.bulkCreate(rows);
    console.log(`✅ Schedules inserted: ${rows.length} (${payload.semester})`);
  } else {
    console.log(`ℹ️  Schedules sudah terisi (${existingScheduleCount} baris). Pakai --reset-schedules untuk muat ulang.`);
  }

  // 8. Sample Bookings (only if table is empty — demonstrates Admin Control Center & Pending status)
  const bookingCount = await Booking.count();
  if (bookingCount === 0) {
    const adminUser = demoUserMap['admin@classinfy.ac.id'];
    const mhsUser = demoUserMap['mahasiswa@classinfy.ac.id'];
    const targetRoom = roomIdByCode.get('MG1.04.08');
    const secondRoom = roomIdByCode.get('MG1.01.07');

    // Upcoming Sunday / Saturday slot to avoid blocking normal weekday lectures
    const upcomingDate = (offsetDays) => {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() + offsetDays);
      return d.toISOString().split('T')[0];
    };

    const samples = [];
    if (targetRoom && mhsUser) {
      samples.push({
        roomId: targetRoom,
        userId: mhsUser.id,
        bookingDate: upcomingDate(3),
        startTime: '19:00:00',
        endTime: '20:30:00',
        purpose: 'Workshop UI/UX HMP Informatika | Jurusan: S1 Inf | Peserta: 30 orang | WA: +6281200000001 | Alasan: Pelatihan desain antarmuka mahasiswa',
        status: 'pending',
        activityWeight: 2,
      });
    }
    if (secondRoom && adminUser) {
      samples.push({
        roomId: secondRoom,
        userId: adminUser.id,
        bookingDate: upcomingDate(1),
        startTime: '18:40:00',
        endTime: '20:30:00',
        purpose: 'Rapat Koordinasi Akademik Kampus 5 | Jurusan: Rektorat | Peserta: 25 orang | WA: +6281200000002 | Alasan: Evaluasi penjadwalan semester',
        status: 'approved',
        activityWeight: 1,
      });
    }
    for (const sample of samples) {
      const b = await Booking.create(sample);
      await BookingLog.create({
        bookingId: b.id,
        actorId: sample.userId,
        actorRole: sample.status === 'approved' ? 'Admin' : 'Mahasiswa',
        oldStatus: '-',
        newStatus: sample.status,
        action: sample.status === 'approved' ? 'approved' : 'created',
        notes: 'Sample seed record for demonstration',
      });
    }
    console.log(`✅ Sample bookings seeded: ${samples.length}`);
  }

  console.log('\n🎉 SEEDING SELESAI!');
  console.log(`   Sumber data: ${payload.source}`);
  await sequelize.close();
}

seedDatabase().catch(async (err) => {
  console.error('❌ Seed gagal:', err.message);
  try { await sequelize.close(); } catch {}
  process.exit(1);
});
