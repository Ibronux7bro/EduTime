'use strict';

const { query } = require('../config/db');

/**
 * Create a notification for a user.
 */
const create = async (userId, message) => {
  const result = await query(
    `INSERT INTO notifications (user_id, message)
     VALUES ($1, $2)
     RETURNING *`,
    [userId, message]
  );
  return result.rows[0];
};

/**
 * Get all notifications for a user, newest first.
 */
const findByUser = async (userId) => {
  const result = await query(
    `SELECT * FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );
  return result.rows;
};

/**
 * Count unread notifications.
 */
const countUnread = async (userId) => {
  const result = await query(
    'SELECT COUNT(*) AS count FROM notifications WHERE user_id = $1 AND is_read = FALSE',
    [userId]
  );
  return parseInt(result.rows[0].count, 10);
};

/**
 * Mark a specific notification as read.
 */
const markRead = async (notificationId, userId) => {
  const result = await query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [notificationId, userId]
  );
  return result.rows[0] || null;
};

/**
 * Mark all of a user's notifications as read.
 */
const markAllRead = async (userId) => {
  await query(
    'UPDATE notifications SET is_read = TRUE WHERE user_id = $1',
    [userId]
  );
};

module.exports = { create, findByUser, countUnread, markRead, markAllRead };
