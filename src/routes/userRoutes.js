const express = require('express');
const { getUserBookings } = require('../controllers/bookingController');

const router = express.Router();

router.get('/:id/bookings', getUserBookings);

module.exports = router;
