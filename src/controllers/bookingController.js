const { randomUUID } = require('crypto');
const pool = require('../config/db');
const { isPositiveInteger, toISODateTime } = require('../middleware/validate');

const createBooking = async (req, res) => {
  let connection;

  try {
    const { user_id, event_id } = req.body;

    if (!isPositiveInteger(user_id)) {
      return res.status(400).json({
        success: false,
        message: 'user_id is required and must be a positive integer'
      });
    }

    if (!isPositiveInteger(event_id)) {
      return res.status(400).json({
        success: false,
        message: 'event_id is required and must be a positive integer'
      });
    }

    const [userRows] = await pool.query('SELECT id FROM users WHERE id = ?', [user_id]);
    if (userRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [eventRows] = await connection.query(
      'SELECT id, remaining_tickets FROM events WHERE id = ? FOR UPDATE',
      [event_id]
    );

    if (eventRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (eventRows[0].remaining_tickets < 1) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: 'No tickets available'
      });
    }

    const booking_code = randomUUID();

    const [insertResult] = await connection.query(
      'INSERT INTO bookings (user_id, event_id, booking_code) VALUES (?, ?, ?)',
      [user_id, event_id, booking_code]
    );

    await connection.query(
      'UPDATE events SET remaining_tickets = remaining_tickets - 1 WHERE id = ?',
      [event_id]
    );

    const [bookingRows] = await connection.query(
      `SELECT id AS booking_id, booking_code, event_id, user_id, booking_date
       FROM bookings
       WHERE id = ?`,
      [insertResult.insertId]
    );

    await connection.commit();

    const booking = bookingRows[0];

    return res.status(201).json({
      success: true,
      data: {
        booking_id: booking.booking_id,
        booking_code: booking.booking_code,
        event_id: booking.event_id,
        user_id: booking.user_id,
        booking_date: toISODateTime(booking.booking_date)
      }
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error('Error creating booking:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getUserBookings = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!isPositiveInteger(userId)) {
      return res.status(400).json({
        success: false,
        message: 'id must be a positive integer'
      });
    }

    const [userRows] = await pool.query('SELECT id FROM users WHERE id = ?', [userId]);
    if (userRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const [rows] = await pool.query(
      `SELECT b.id AS booking_id, b.booking_code, b.booking_date,
              e.id AS event_id, e.title AS event_title, e.date AS event_date
       FROM bookings b
       INNER JOIN events e ON e.id = b.event_id
       WHERE b.user_id = ?
       ORDER BY b.booking_date DESC`,
      [userId]
    );

    const data = rows.map((row) => ({
      booking_id: row.booking_id,
      booking_code: row.booking_code,
      booking_date: toISODateTime(row.booking_date),
      event: {
        id: row.event_id,
        title: row.event_title,
        date: toISODateTime(row.event_date)
      }
    }));

    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  createBooking,
  getUserBookings
};
