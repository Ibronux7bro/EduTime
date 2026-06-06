'use strict';

const { query, getClient } = require('../config/db');

/**
 * Get all bookings for a student with schedule + teacher details.
 */
const findByStudent = async (studentId) => {
  const result = await query(
    `SELECT
       b.id,
       b.status,
       b.note,
       b.created_at,
       s.id           AS schedule_id,
       s.title,
       s.date,
       s.time_slot,
       s.location,
       u.name         AS teacher_name,
       u.email        AS teacher_email
     FROM bookings b
     JOIN schedules s ON s.id = b.schedule_id
     JOIN users     u ON u.id = s.teacher_id
     WHERE b.student_id = $1
     ORDER BY s.date ASC, s.time_slot ASC`,
    [studentId]
  );
  return result.rows;
};

/**
 * Get all bookings for a teacher's schedules.
 */
const findByTeacher = async (teacherId) => {
  const result = await query(
    `SELECT
       b.id,
       b.status,
       b.note,
       b.created_at,
       s.id           AS schedule_id,
       s.title,
       s.date,
       s.time_slot,
       s.location,
       u.name         AS student_name,
       u.email        AS student_email
     FROM bookings b
     JOIN schedules s ON s.id = b.schedule_id
     JOIN users     u ON u.id = b.student_id
     WHERE s.teacher_id = $1
     ORDER BY s.date ASC, s.time_slot ASC`,
    [teacherId]
  );
  return result.rows;
};

/**
 * Get all bookings (admin).
 */
const findAll = async () => {
  const result = await query(
    `SELECT
       b.id,
       b.status,
       b.note,
       b.created_at,
       s.title,
       s.date,
       s.time_slot,
       s.location,
       st.name  AS student_name,
       st.email AS student_email,
       te.name  AS teacher_name,
       te.email AS teacher_email
     FROM bookings b
     JOIN schedules s  ON s.id  = b.schedule_id
     JOIN users     st ON st.id = b.student_id
     JOIN users     te ON te.id = s.teacher_id
     ORDER BY b.created_at DESC`
  );
  return result.rows;
};

/**
 * Find a single booking by id.
 */
const findById = async (id) => {
  const result = await query('SELECT * FROM bookings WHERE id = $1', [id]);
  return result.rows[0] || null;
};

/**
 * Create a booking and mark schedule unavailable – wrapped in a transaction.
 * @returns {{ booking: object }} the newly created booking row
 */
const createWithTransaction = async ({ studentId, scheduleId, note }) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    // 1. Lock the schedule row for update
    const schedRes = await client.query(
      'SELECT * FROM schedules WHERE id = $1 FOR UPDATE',
      [scheduleId]
    );
    if (schedRes.rows.length === 0) {
      throw Object.assign(new Error('Schedule not found.'), { statusCode: 404 });
    }
    const schedule = schedRes.rows[0];

    // 2. Check availability
    if (!schedule.is_available) {
      throw Object.assign(new Error('This time slot is no longer available.'), { statusCode: 409 });
    }

    // 3. Check student does not already have an active booking for this slot
    const dupRes = await client.query(
      `SELECT id FROM bookings
       WHERE student_id = $1 AND schedule_id = $2 AND status != 'cancelled'`,
      [studentId, scheduleId]
    );
    if (dupRes.rows.length > 0) {
      throw Object.assign(new Error('You have already booked this slot.'), { statusCode: 409 });
    }

    // 4. Insert booking
    const bookingRes = await client.query(
      `INSERT INTO bookings (student_id, schedule_id, status, note)
       VALUES ($1, $2, 'confirmed', $3)
       RETURNING *`,
      [studentId, scheduleId, note || null]
    );
    const booking = bookingRes.rows[0];

    // 5. Mark schedule as unavailable
    await client.query(
      'UPDATE schedules SET is_available = FALSE WHERE id = $1',
      [scheduleId]
    );

    await client.query('COMMIT');
    return { booking, schedule };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

/**
 * Cancel a booking and restore schedule availability – wrapped in a transaction.
 */
const cancelWithTransaction = async (bookingId, requestingUserId, requestingRole) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const bookingRes = await client.query(
      'SELECT * FROM bookings WHERE id = $1 FOR UPDATE',
      [bookingId]
    );
    if (bookingRes.rows.length === 0) {
      throw Object.assign(new Error('Booking not found.'), { statusCode: 404 });
    }
    const booking = bookingRes.rows[0];

    // Only the student who booked, the teacher of the slot, or admin may cancel
    if (requestingRole === 'student' && booking.student_id !== requestingUserId) {
      throw Object.assign(new Error('You are not authorised to cancel this booking.'), { statusCode: 403 });
    }
    if (booking.status === 'cancelled') {
      throw Object.assign(new Error('Booking is already cancelled.'), { statusCode: 409 });
    }

    // Update booking status
    await client.query(
      "UPDATE bookings SET status = 'cancelled' WHERE id = $1",
      [bookingId]
    );

    // Restore schedule availability
    await client.query(
      'UPDATE schedules SET is_available = TRUE WHERE id = $1',
      [booking.schedule_id]
    );

    await client.query('COMMIT');
    return booking;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  findByStudent,
  findByTeacher,
  findAll,
  findById,
  createWithTransaction,
  cancelWithTransaction,
};
