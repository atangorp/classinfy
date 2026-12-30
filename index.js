require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { testConnection, sequelize, seedRoles, Role, Room, Schedule, isDatabaseConfigured } = require('./models');

// Import Routes
const authRoutes = require('./routes/auth/authRoutes');
const roomRoutes = require('./routes/room/roomRoutes');
const scheduleRoutes = require('./routes/schedule/scheduleRoutes');
const bookingRoutes = require('./routes/booking/bookingRoutes');
const monitoringRoutes = require('./routes/monitoring/monitoringRoutes');
const chatRoutes = require('./routes/chat/chatRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Health check endpoint (database connectivity + basic counts)
app.get('/api/health', async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({ status: 'unconfigured', database: false });
  }
  try {
    await sequelize.authenticate();
    const [rooms, schedules] = await Promise.all([Room.count(), Schedule.count()]);
    return res.status(200).json({
      status: 'ok',
      database: true,
      counts: { rooms, schedules },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Health check DB error:', err.message);
    return res.status(503).json({ status: 'error', database: false });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', roomRoutes);
app.use('/api', scheduleRoutes);
app.use('/api', bookingRoutes);
app.use('/api', monitoringRoutes); // Public - tanpa auth
app.use('/api', require('./routes/user/userRoutes'));
app.use('/api', require('./routes/akademik/akademikRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api', chatRoutes);

// API root info
app.get('/api', (req, res) => {
  res.json({
    message: 'CLASSINFY API — Monitoring & Peminjaman Ruang Kampus UNESA 5 Magetan',
    version: '2.1.0',
    semester: 'Gasal 2026/2027',
    endpoints: {
      health: 'GET /api/health',
      monitoring: 'GET /api/monitoring?date=YYYY-MM-DD',
      rooms: ['GET /api/rooms', 'GET /api/rooms/:id', 'POST /api/rooms'],
      auth: ['POST /api/auth/register', 'POST /api/auth/login', 'GET /api/auth/profile'],
      schedules: ['GET /api/schedules/me', 'GET /api/schedules/:roomId', 'PATCH /api/schedules/:id/status'],
      bookings: ['POST /api/bookings/check-conflict', 'POST /api/bookings', 'GET /api/bookings/me', 'GET /api/bookings'],
    },
  });
});

// Export untuk Vercel Serverless Function
module.exports = app;

// Jalankan Server Lokal (Hanya jika bukan Vercel)
if (!process.env.VERCEL && require.main === module) {
  app.listen(PORT, async () => {
    console.log(`🚀 CLASSINFY API berjalan di http://localhost:${PORT}`);
    const connected = await testConnection();
    if (!connected) return;
    try {
      await Role.sync();
      await seedRoles();
      await sequelize.sync();
      console.log('✅ Schema database tersinkronisasi.');
    } catch (error) {
      console.error('❌ Gagal sinkronisasi database:', error.message);
    }
  });
}
