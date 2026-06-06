'use strict';

const express = require('express');
const router  = express.Router();
const {
  getBookings,
  bookSlot,
  cancelBooking,
  bookValidation,
  cancelValidation,
} = require('../controllers/bookingController');
const { authenticate, authorize } = require('../middleware/auth');

// All booking routes require authentication
router.use(authenticate);

// GET /api/bookings         – all roles (filtered by role in controller)
router.get('/bookings', getBookings);

// POST /api/book            – students only
router.post('/book', authorize('student'), bookValidation, bookSlot);

// POST /api/cancel/:id      – all roles (authorisation inside controller)
router.post('/cancel/:id', cancelValidation, cancelBooking);

module.exports = router;
