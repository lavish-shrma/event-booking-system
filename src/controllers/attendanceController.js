const pool = require('../config/db');
const { isNonEmptyString, isPositiveInteger, toISODateTime } = require('../middleware/validate');

const recordAttendance = async (req, res) => {
  try {
    const eventId = Number(req.params.id);
    const { booking_code } = req.body;

    if (!isPositiveInteger(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'id must be a positive integer'
      });
    }

    if (!isNonEmptyString(booking_code)) {
      return res.status(400).json({
        success: false,
        message: 'booking_code is required and must be a non-empty string'
      });
    }

    const [bookingRows] = await pool.query(
      'SELECT id, user_id, event_id, booking_code FROM bookings WHERE booking_code = ?',
      [booking_code]
    );

    if (bookingRows.length === 0 || bookingRows[0].event_id !== eventId) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or does not belong to this event'
      });
    }

    const booking = bookingRows[0];

    const [attendanceRows] = await pool.query(
      'SELECT id FROM event_attendance WHERE booking_id = ?',
      [booking.id]
    );

    if (attendanceRows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Attendance already recorded for this booking'
      });
    }

    const [insertResult] = await pool.query(
      'INSERT INTO event_attendance (user_id, booking_id) VALUES (?, ?)',
      [booking.user_id, booking.id]
    );

    const [entryRows] = await pool.query(
      'SELECT entry_time FROM event_attendance WHERE id = ?',
      [insertResult.insertId]
    );

    return res.status(200).json({
      success: true,
      data: {
        message: 'Attendance recorded',
        booking_code: booking.booking_code,
        user_id: booking.user_id,
        event_id: booking.event_id,
        tickets_booked: 1,
        entry_time: toISODateTime(entryRows[0].entry_time)
      }
    });
  } catch (error) {
    console.error('Error recording attendance:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  recordAttendance
};
