'use strict';

const { body, param } = require('express-validator');
const scheduleModel = require('../models/scheduleModel');
const bookingModel  = require('../models/bookingModel');
const { handleValidationErrors } = require('../middleware/validate');

// ──────────────────────────────────────────────────────────────
// Validation rules
// ──────────────────────────────────────────────────────────────
const createValidation = [
  body('title').optional().trim().isLength({ max: 150 }).withMessage('Title max 150 chars.'),
  body('date').notEmpty().withMessage('Date is required.').isDate().withMessage('Invalid date format (YYYY-MM-DD).'),
  body('time_slot').trim().notEmpty().withMessage('Time slot is required.').isLength({ max: 50 }),
  body('location').optional().trim().isLength({ max: 200 }),
  handleValidationErrors,
];

const updateValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid schedule ID.'),
  body('title').optional().trim().isLength({ max: 150 }),
  body('date').optional().isDate().withMessage('Invalid date format.'),
  body('time_slot').optional().trim().isLength({ max: 50 }),
  body('location').optional().trim().isLength({ max: 200 }),
  handleValidationErrors,
];

// ──────────────────────────────────────────────────────────────
// Controllers
// ──────────────────────────────────────────────────────────────

/**
 * GET /api/schedules
 * All authenticated users can list schedules.
 * Query params: available=true|false, teacherId=<n>
 */
const getSchedules = async (req, res) => {
  try {
    const { available, teacherId } = req.query;

    const filters = {};
    if (available !== undefined) filters.available = available === 'true';
    if (teacherId)               filters.teacherId = parseInt(teacherId, 10);

    // Teachers can only see their own schedules
    if (req.user.role === 'teacher') {
      filters.teacherId = req.user.id;
    }

    const schedules = await scheduleModel.findAll(filters);
    return res.status(200).json({ success: true, data: { schedules } });
  } catch (err) {
    console.error('GetSchedules error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * GET /api/schedules/:id
 */
const getScheduleById = async (req, res) => {
  try {
    const schedule = await scheduleModel.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found.' });
    }
    return res.status(200).json({ success: true, data: { schedule } });
  } catch (err) {
    console.error('GetScheduleById error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * POST /api/schedules  (teacher only)
 */
const createSchedule = async (req, res) => {
  try {
    const { title, date, time_slot, location } = req.body;

    const schedule = await scheduleModel.create({
      teacherId: req.user.id,
      title:     title || 'Office Hours',
      date,
      timeSlot:  time_slot,
      location,
    });

    return res.status(201).json({
      success: true,
      message: 'Schedule created successfully.',
      data: { schedule },
    });
  } catch (err) {
    if (err.code === '23505') {
      // Unique constraint violation
      return res.status(409).json({
        success: false,
        message: 'A schedule for this date and time slot already exists.',
      });
    }
    console.error('CreateSchedule error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * PUT /api/schedules/:id  (teacher only, owns the schedule)
 */
const updateSchedule = async (req, res) => {
  try {
    const schedule = await scheduleModel.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found.' });
    }
    if (schedule.teacher_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorised to edit this schedule.' });
    }

    const { title, date, time_slot, location } = req.body;
    const updated = await scheduleModel.update(req.params.id, {
      title:    title    || schedule.title,
      date:     date     || schedule.date,
      timeSlot: time_slot || schedule.time_slot,
      location: location !== undefined ? location : schedule.location,
    });

    return res.status(200).json({ success: true, message: 'Schedule updated.', data: { schedule: updated } });
  } catch (err) {
    console.error('UpdateSchedule error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * DELETE /api/schedules/:id  (teacher only, owns the schedule)
 */
const deleteSchedule = async (req, res) => {
  try {
    const schedule = await scheduleModel.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found.' });
    }
    if (schedule.teacher_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorised to delete this schedule.' });
    }
    if (!schedule.is_available) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete a schedule that has an active booking. Cancel the booking first.',
      });
    }

    await scheduleModel.remove(req.params.id);
    return res.status(200).json({ success: true, message: 'Schedule deleted.' });
  } catch (err) {
    console.error('DeleteSchedule error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  getSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  createValidation,
  updateValidation,
};
