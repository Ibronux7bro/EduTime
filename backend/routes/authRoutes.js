'use strict';

const express = require('express');
const router  = express.Router();
const { register, login, getMe, registerValidation, loginValidation } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', registerValidation, register);

// POST /api/auth/login
router.post('/login', loginValidation, login);

// GET /api/auth/me  – protected
router.get('/me', authenticate, getMe);

module.exports = router;
