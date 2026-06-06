require('dotenv').config();
const { pool } = require('./config/db');

async function updatePasswords() {
  try {
    const hash = '$2b$12$4zL2Jy85HU423gY.b1hxZO7CQlxhTgQdIGCmleBh5IpclaqJhxmgq';
    const res = await pool.query('UPDATE users SET password = $1', [hash]);
    console.log(`✅ Updated ${res.rowCount} users with the correct password hash!`);
  } catch (err) {
    console.error('❌ Error updating passwords:', err);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

updatePasswords();
