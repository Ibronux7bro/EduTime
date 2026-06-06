'use strict';

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

// Initialise DB connection
require('./config/db');

// Routes
const authRoutes         = require('./routes/authRoutes');
const scheduleRoutes     = require('./routes/scheduleRoutes');
const bookingRoutes      = require('./routes/bookingRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ──────────────────────────────────────────────────────────────
// Security & Request Middleware
// ──────────────────────────────────────────────────────────────
app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',');
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, Postman)
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS: Origin ${origin} not allowed.`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ──────────────────────────────────────────────────────────────
// Health-check
// ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.status(200).json({ success: true, message: 'EduTime API is running.' })
);

// ──────────────────────────────────────────────────────────────
// API Routes
// ──────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/schedules',     scheduleRoutes);
app.use('/api',               bookingRoutes);        // /api/bookings, /api/book, /api/cancel/:id
app.use('/api/notifications', notificationRoutes);

// ──────────────────────────────────────────────────────────────
// 404 handler
// ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ──────────────────────────────────────────────────────────────
// Global error handler
// ──────────────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

// ──────────────────────────────────────────────────────────────
// Start server
// ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  EduTime backend running on http://localhost:${PORT}`);
});

module.exports = app;
