'use strict';

const express = require('express');
const router  = express.Router();
const { getNotifications, markRead, markAllRead } = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

// All notification routes require authentication
router.use(authenticate);

// GET  /api/notifications
router.get('/', getNotifications);

// PATCH /api/notifications/read-all  (must be before /:id route)
router.patch('/read-all', markAllRead);

// PATCH /api/notifications/:id/read
router.patch('/:id/read', markRead);

module.exports = router;
