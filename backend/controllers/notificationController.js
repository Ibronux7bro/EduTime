'use strict';

const { param } = require('express-validator');
const notificationModel = require('../models/notificationModel');
const { handleValidationErrors } = require('../middleware/validate');

// ──────────────────────────────────────────────────────────────
// Controllers
// ──────────────────────────────────────────────────────────────

/**
 * GET /api/notifications
 * Return the logged-in user's notifications.
 */
const getNotifications = async (req, res) => {
  try {
    const notifications = await notificationModel.findByUser(req.user.id);
    const unreadCount   = await notificationModel.countUnread(req.user.id);
    return res.status(200).json({
      success: true,
      data: { notifications, unreadCount },
    });
  } catch (err) {
    console.error('GetNotifications error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/**
 * PATCH /api/notifications/:id/read
 * Mark a single notification as read.
 */
const markRead = [
  param('id').isInt({ min: 1 }).withMessage('Invalid notification ID.'),
  handleValidationErrors,
  async (req, res) => {
    try {
      const notification = await notificationModel.markRead(req.params.id, req.user.id);
      if (!notification) {
        return res.status(404).json({ success: false, message: 'Notification not found.' });
      }
      return res.status(200).json({ success: true, data: { notification } });
    } catch (err) {
      console.error('MarkRead error:', err);
      return res.status(500).json({ success: false, message: 'Server error.' });
    }
  },
];

/**
 * PATCH /api/notifications/read-all
 * Mark all of the user's notifications as read.
 */
const markAllRead = async (req, res) => {
  try {
    await notificationModel.markAllRead(req.user.id);
    return res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    console.error('MarkAllRead error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getNotifications, markRead, markAllRead };
