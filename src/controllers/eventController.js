const pool = require('../config/db');
const { isNonEmptyString, isFutureDateTime, toISODateTime } = require('../middleware/validate');

const getEvents = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, description, date, total_capacity, remaining_tickets
       FROM events
       WHERE date >= NOW()
       ORDER BY date ASC`
    );

    const data = rows.map((event) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      date: toISODateTime(event.date),
      total_capacity: event.total_capacity,
      remaining_tickets: event.remaining_tickets
    }));

    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, description, date, total_capacity } = req.body;

    if (!isNonEmptyString(title)) {
      return res.status(400).json({
        success: false,
        message: 'title is required and must be a non-empty string'
      });
    }

    if (typeof description !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'description is required and must be a string'
      });
    }

    if (!isFutureDateTime(date)) {
      return res.status(400).json({
        success: false,
        message: 'date is required and must be a valid future datetime'
      });
    }

    if (!Number.isInteger(total_capacity) || total_capacity < 1) {
      return res.status(400).json({
        success: false,
        message: 'total_capacity is required and must be an integer greater than or equal to 1'
      });
    }

    const remaining_tickets = total_capacity;
    const mysqlDate = new Date(date).toISOString().slice(0, 19).replace('T', ' ');

    const [result] = await pool.query(
      `INSERT INTO events (title, description, date, total_capacity, remaining_tickets)
       VALUES (?, ?, ?, ?, ?)`,
      [title.trim(), description, mysqlDate, total_capacity, remaining_tickets]
    );

    const [rows] = await pool.query(
      `SELECT id, title, description, date, total_capacity, remaining_tickets
       FROM events
       WHERE id = ?`,
      [result.insertId]
    );

    const event = rows[0];

    return res.status(201).json({
      success: true,
      data: {
        id: event.id,
        title: event.title,
        description: event.description,
        date: toISODateTime(event.date),
        total_capacity: event.total_capacity,
        remaining_tickets: event.remaining_tickets
      }
    });
  } catch (error) {
    console.error('Error creating event:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getEvents,
  createEvent
};
