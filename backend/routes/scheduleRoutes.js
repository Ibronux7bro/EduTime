'use strict';

const express = require('express');
const router  = express.Router();
const {
  getSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  createValidation,
  updateValidation,
} = require('../controllers/scheduleController');
const { authenticate, authorize } = require('../middleware/auth');

// All schedule routes require authentication
router.use(authenticate);

// GET /api/schedules         – all roles
router.get('/', getSchedules);

// GET /api/schedules/:id     – all roles
router.get('/:id', getScheduleById);

// POST /api/schedules        – teacher & admin
router.post('/', authorize('teacher', 'admin'), createValidation, createSchedule);

// PUT /api/schedules/:id     – teacher & admin
router.put('/:id', authorize('teacher', 'admin'), updateValidation, updateSchedule);

// DELETE /api/schedules/:id  – teacher & admin
router.delete('/:id', authorize('teacher', 'admin'), deleteSchedule);

module.exports = router;
