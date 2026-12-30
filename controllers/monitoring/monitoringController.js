const { Room, Schedule, Booking, User } = require('../../models');
const { Op } = require('sequelize');

const TIME_SLOTS = [
  { label: '07.00 - 08.40', start: '07:00', end: '08:40' },
  { label: '08.40 - 10.20', start: '08:40', end: '10:20' },
  { label: '10.20 - 12.00', start: '10:20', end: '12:00' },
  { label: '12.00 - 13.40', start: '12:00', end: '13:40' },
  { label: '13.40 - 15.20', start: '13:40', end: '15:20' },
  { label: '15.20 - 17.00', start: '15:20', end: '17:00' },
  { label: '17.00 - 18.40', start: '17:00', end: '18:40' },
  { label: '18.40 - 20.30', start: '18:40', end: '20:30' },
];

// ==================== GET MONITORING DATA (Public - tanpa auth) ====================
exports.getMonitoringData = async (req, res) => {
  try {
    const { date } = req.query; // format: YYYY-MM-DD

    let targetDate;
    let dayOfWeek;
    let dateString;

    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [year, month, day] = date.split('-').map(Number);
      targetDate = new Date(Date.UTC(year, month - 1, day));
      dayOfWeek = targetDate.getUTCDay();
      dateString = date;
    } else {
      const today = new Date();
      const wibOptions = { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' };
      dateString = today.toLocaleDateString('en-CA', wibOptions);
      const [y, m, d] = dateString.split('-').map(Number);
      targetDate = new Date(Date.UTC(y, m - 1, d));
      dayOfWeek = targetDate.getUTCDay();
    }

    const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

    const [rooms, schedules, bookings] = await Promise.all([
      Room.findAll({ order: [['code', 'ASC']] }),
      Schedule.findAll({ where: { dayOfWeek }, order: [['startTime', 'ASC']] }),
      Booking.findAll({
        where: {
          bookingDate: dateString,
          status: { [Op.in]: ['pending', 'approved'] },
        },
        include: [{ model: User, as: 'user', attributes: ['id', 'username'] }],
        order: [['startTime', 'ASC']],
      }),
    ]);

    const isOverlap = (aStart, aEnd, bStart, bEnd) => {
      const bStartFull = bStart.length === 5 ? `${bStart}:00` : bStart;
      const bEndFull = bEnd.length === 5 ? `${bEnd}:00` : bEnd;
      return aStart < bEndFull && aEnd > bStartFull;
    };

    const now = new Date();
    const wibTime = now.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const todayWibStr = now.toLocaleDateString('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const [cHour, cMin] = wibTime.split(':').map(Number);
    const currentMins = cHour * 60 + cMin;

    const scheduleStatusMap = {
      aktif: 'dipakai',
      online: 'online',
      ditunda: 'terjadwal',
      batal: 'dibatalkan',
    };

    const monitoringData = rooms.map((room) => {
      const roomSchedules = schedules.filter((s) => s.roomId === room.id);
      const roomBookings = bookings.filter((b) => b.roomId === room.id);

      const slots = TIME_SLOTS.map((slot) => {
        const matchedBooking = roomBookings.find((b) =>
          isOverlap(b.startTime, b.endTime, slot.start, slot.end)
        );
        const matchedSchedule = roomSchedules.find((s) =>
          isOverlap(s.startTime, s.endTime, slot.start, slot.end)
        );

        if (matchedBooking && matchedBooking.status === 'approved') {
          return {
            status: 'dipakai',
            title: matchedBooking.purpose,
            person: matchedBooking.user?.username || '-',
            timeRange: `${String(matchedBooking.startTime).slice(0, 5)} - ${String(matchedBooking.endTime).slice(0, 5)}`,
            bookingId: matchedBooking.id,
            source: 'booking',
          };
        }

        if (matchedBooking && matchedBooking.status === 'pending') {
          return {
            status: 'pending',
            title: matchedBooking.purpose,
            person: matchedBooking.user?.username || '-',
            timeRange: `${String(matchedBooking.startTime).slice(0, 5)} - ${String(matchedBooking.endTime).slice(0, 5)}`,
            bookingId: matchedBooking.id,
            source: 'booking',
          };
        }

        if (matchedSchedule) {
          let computedStatus = scheduleStatusMap[matchedSchedule.status] || 'terjadwal';
          if (dateString === todayWibStr && matchedSchedule.status === 'ditunda') {
            const [sHour, sMin] = String(matchedSchedule.startTime).split(':').map(Number);
            if (currentMins >= sHour * 60 + sMin - 15) {
              computedStatus = 'dibatalkan';
            }
          }

          return {
            status: computedStatus,
            title: matchedSchedule.activity,
            person: matchedSchedule.semester || 'Gasal 2026/2027',
            timeRange: `${String(matchedSchedule.startTime).slice(0, 5)} - ${String(matchedSchedule.endTime).slice(0, 5)}`,
            scheduleId: matchedSchedule.id,
            source: 'schedule',
          };
        }

        if (room.status === 'maintenance') {
          return {
            status: 'maintenance',
            title: 'Maintenance',
            person: '-',
            source: 'room',
          };
        }

        return { status: 'kosong', start: slot.start, end: slot.end };
      });

      return {
        id: room.id,
        code: room.code,
        name: room.name,
        capacity: room.capacity,
        location: room.location,
        facilities: room.facilities || [],
        roomStatus: room.status,
        slots,
      };
    });

    // Summary stats
    let totalSlots = 0;
    let emptySlots = 0;
    let usedSlots = 0;
    let pendingSlots = 0;
    let onlineSlots = 0;
    let cancelledSlots = 0;

    for (const r of monitoringData) {
      for (const s of r.slots) {
        totalSlots += 1;
        if (s.status === 'kosong') emptySlots += 1;
        else if (s.status === 'dipakai' || s.status === 'terjadwal') usedSlots += 1;
        else if (s.status === 'pending') pendingSlots += 1;
        else if (s.status === 'online') onlineSlots += 1;
        else if (s.status === 'dibatalkan') cancelledSlots += 1;
      }
    }

    res.status(200).json({
      message: `Data monitoring ruangan untuk ${dayNames[dayOfWeek]}, ${dateString}`,
      semester: 'Gasal 2026/2027',
      date: dateString,
      dayOfWeek,
      dayName: dayNames[dayOfWeek],
      serverTimeWib: wibTime.slice(0, 5),
      timeSlots: TIME_SLOTS.map((s) => s.label),
      timeSlotMeta: TIME_SLOTS,
      total: monitoringData.length,
      summary: {
        totalRooms: monitoringData.length,
        totalSlots,
        emptySlots,
        usedSlots,
        pendingSlots,
        onlineSlots,
        cancelledSlots,
      },
      data: monitoringData,
    });
  } catch (error) {
    console.error('Error getMonitoringData:', error.message);
    res.status(500).json({ message: 'Gagal mengambil data monitoring dari database.' });
  }
};
