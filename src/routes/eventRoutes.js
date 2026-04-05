const express = require('express');
const { getEvents, createEvent } = require('../controllers/eventController');
const { recordAttendance } = require('../controllers/attendanceController');

const router = express.Router();

router.get('/', getEvents);
router.post('/', createEvent);
router.post('/:id/attendance', recordAttendance);

module.exports = router;
