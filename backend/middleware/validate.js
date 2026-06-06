'use strict';

const { validationResult } = require('express-validator');

/**
 * Express middleware that reads express-validator results and
 * returns a 422 response listing all validation errors when present.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
};

module.exports = { handleValidationErrors };
