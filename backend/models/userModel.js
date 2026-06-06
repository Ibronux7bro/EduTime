'use strict';

const { query } = require('../config/db');

/**
 * Find a user by email (used during login).
 */
const findByEmail = async (email) => {
  const result = await query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
};

/**
 * Find a user by primary key.
 */
const findById = async (id) => {
  const result = await query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
};

/**
 * Create a new user.
 * @param {{ name, email, password, role }} data - password must already be hashed
 * @returns the created user row (without password)
 */
const create = async ({ name, email, password, role }) => {
  const result = await query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`,
    [name, email, password, role]
  );
  return result.rows[0];
};

/**
 * Return all users (admin use).
 */
const findAll = async () => {
  const result = await query(
    'SELECT id, name, email, role, created_at FROM users ORDER BY id'
  );
  return result.rows;
};

module.exports = { findByEmail, findById, create, findAll };
