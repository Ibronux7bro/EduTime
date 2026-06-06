'use strict';

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME     || 'edutime',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 20,                 // maximum pool size
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Verify connection on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌  Database connection error:', err.message);
    process.exit(1);
  }
  client.query('SELECT NOW()', (err2, result) => {
    release();
    if (err2) {
      console.error('❌  Database query error:', err2.message);
      process.exit(1);
    }
    console.log(`✅  PostgreSQL connected at ${result.rows[0].now}`);
  });
});

pool.on('error', (err) => {
  console.error('Unexpected database error:', err.message);
  process.exit(1);
});

/**
 * Execute a parameterised query.
 * @param {string} text  - SQL string with $1, $2 placeholders
 * @param {Array}  params - parameter values
 * @returns {Promise<import('pg').QueryResult>}
 */
const query = (text, params) => pool.query(text, params);

/**
 * Obtain a dedicated client from the pool (for transactions).
 * The caller MUST call client.release() when done.
 */
const getClient = () => pool.connect();

module.exports = { query, getClient, pool };
