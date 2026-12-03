const rateLimit = require('express-rate-limit');
const limitFromEnv = require('./limitFromEnv');

// Cap requests per IP to protect the API
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: limitFromEnv('RATE_LIMIT_GENERAL_MAX', 100), // requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = limiter;