'use strict';

const { query } = require('../config/db');

/**
 * Get all schedules with teacher info.
 * Optionally filter by availability and/or teacher_id.
 */
const findAll = async ({ available, teacherId } = {}) => {
  const conditions = [];
  const params     = [];
  let paramIdx     = 1;

  if (available !== undefined) {
    conditions.push(`s.is_available = $${paramIdx++}`);
    params.push(available);
  }
  if (teacherId) {
    conditions.push(`s.teacher_id = $${paramIdx++}`);
    params.push(teacherId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT
      s.id,
      s.teacher_id,
      u.name  AS teacher_name,
      u.email AS teacher_email,
      s.title,
      s.date,
      s.time_slot,
      s.location,
      s.is_available,
      s.created_at
    FROM schedules s
    JOIN users u ON u.id = s.teacher_id
    ${where}
    ORDER BY s.date ASC, s.time_slot ASC
  `;

  const result = await query(sql, params);
  return result.rows;
};

/**
 * Get a single schedule by id.
 */
const findById = async (id) => {
  const result = await query(
    `SELECT s.*, u.name AS teacher_name
     FROM schedules s
     JOIN users u ON u.id = s.teacher_id
     WHERE s.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

/**
 * Create a new schedule slot (teacher only).
 */
const create = async ({ teacherId, title, date, timeSlot, location }) => {
  const result = await query(
    `INSERT INTO schedules (teacher_id, title, date, time_slot, location, is_available)
     VALUES ($1, $2, $3, $4, $5, TRUE)
     RETURNING *`,
    [teacherId, title, date, timeSlot, location || null]
  );
  return result.rows[0];
};

/**
 * Update availability flag.
 */
const setAvailability = async (id, isAvailable) => {
  const result = await query(
    'UPDATE schedules SET is_available = $1 WHERE id = $2 RETURNING *',
    [isAvailable, id]
  );
  return result.rows[0] || null;
};

/**
 * Update schedule details (teacher only).
 */
const update = async (id, { title, date, timeSlot, location }) => {
  const result = await query(
    `UPDATE schedules
     SET title = $1, date = $2, time_slot = $3, location = $4
     WHERE id = $5
     RETURNING *`,
    [title, date, timeSlot, location || null, id]
  );
  return result.rows[0] || null;
};

/**
 * Delete a schedule (only if no active bookings exist – enforced in controller).
 */
const remove = async (id) => {
  await query('DELETE FROM schedules WHERE id = $1', [id]);
};

module.exports = { findAll, findById, create, setAvailability, update, remove };
