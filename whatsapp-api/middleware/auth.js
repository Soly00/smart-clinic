const log = require('../utils/logger');

/**
 * Middleware: Validate x-api-key header against API_KEY from .env
 * Returns 401 if the key is missing or incorrect.
 */
function authMiddleware(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  const expectedKey = process.env.API_KEY;

  if (!expectedKey) {
    log.warn('API_KEY is not set in .env — all requests will be rejected');
    return res.status(500).json({ success: false, error: 'Server misconfiguration: API_KEY not set' });
  }

  if (!apiKey || apiKey !== expectedKey) {
    log.warn(`Unauthorized request from ${req.ip} to ${req.originalUrl}`);
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  next();
}

module.exports = authMiddleware;
