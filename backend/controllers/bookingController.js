'use strict';

const { body, param } = require('express-validator');
const bookingModel      = require('../models/bookingModel');
const scheduleModel     = require('../models/scheduleModel');
const notificationModel = require('../models/notificationModel');
const { handleValidationErrors } = require('../middleware/validate');

// ──────────────────────────────────────────────────────────────
// Validation rules
// ──────────────────────────────────────────────────────────────
const bookValidation = [
  body('schedule_id')
    .notEmpty().withMessage('schedule_id is required.')
    .isInt({ min: 1 }).withMessage('schedule_id must be a positive integer.'),
  body('note').optional().trim().isLength({ max: 500 }).withMessage('Note max 500 chars.'),
  handleValidationErrors,
];

const cancelValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid booking ID.'),
  handleValidationErrors,
];

// ──────────────────────────────────────────────────────────────
// Controllers
// ──────────────────────────────────────────────────────────────

/**
 * GET /api/bookings
 * Returns bookings relevant to the requesting user's role.
 */
const getBookings = async (req, res) => {
  try {
    let bookings;
    if (req.user.role === 'student') {
      bookings = await bookingModel.findByStudent(req.user.id);
    } else if (req.user.role === 'teacher') {
      bookings = await bookingModel.findByTeacher(req.user.id);
    } else {
      bookings = await bookingModel.findAll();
    }
    return res.status(200).json({ success: true, data: { bookings } });
  } catch (err) {
    console.error('GetBookings error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * POST /api/book  (student only)
 * Full business logic:
 *  1. Check slot exists
 *  2. Check is_available = true
 *  3. Create booking (atomic transaction)
 *  4. Update schedule availability
 *  5. Create notifications for student & teacher
 */
const bookSlot = async (req, res) => {
  try {
    const { schedule_id, note } = req.body;

    const { booking, schedule } = await bookingModel.createWithTransaction({
      studentId:  req.user.id,
      scheduleId: schedule_id,
      note,
    });

    // Notification for student
    await notificationModel.create(
      req.user.id,
      `✅ Your booking for "${schedule.title}" on ${new Date(schedule.date).toDateString()} ` +
      `at ${schedule.time_slot} has been confirmed.`
    );

    // Notification for teacher
    await notificationModel.create(
      schedule.teacher_id,
      `📅 ${req.user.name} booked your slot "${schedule.title}" on ` +
      `${new Date(schedule.date).toDateString()} at ${schedule.time_slot}.`
    );

    return res.status(201).json({
      success: true,
      message: 'Slot booked successfully.',
      data: { booking },
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('BookSlot error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * POST /api/cancel/:id
 * Student cancels own booking; teacher/admin can cancel any booking in their scope.
 */
const cancelBooking = async (req, res) => {
  try {
    const booking = await bookingModel.cancelWithTransaction(
      req.params.id,
      req.user.id,
      req.user.role
    );

    // Fetch schedule to include details in notification
    const schedule = await scheduleModel.findById(booking.schedule_id);

    // Notify student
    if (req.user.role !== 'student' || req.user.id === booking.student_id) {
      await notificationModel.create(
        booking.student_id,
        `❌ Your booking for "${schedule ? schedule.title : 'a session'}" on ` +
        `${schedule ? new Date(schedule.date).toDateString() : ''} has been cancelled.`
      );
    }

    // Notify teacher if student cancelled
    if (req.user.role === 'student' && schedule) {
      await notificationModel.create(
        schedule.teacher_id,
        `⚠️ ${req.user.name} cancelled their booking for "${schedule.title}" on ` +
        `${new Date(schedule.date).toDateString()} at ${schedule.time_slot}.`
      );
    }

    return res.status(200).json({ success: true, message: 'Booking cancelled successfully.' });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('CancelBooking error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getBookings, bookSlot, cancelBooking, bookValidation, cancelValidation };
