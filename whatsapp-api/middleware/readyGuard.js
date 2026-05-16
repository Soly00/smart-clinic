const { getReadyState } = require('../client');

/**
 * Middleware: Return 503 Service Unavailable if the WhatsApp client
 * is not yet connected and ready to accept API calls.
 */
function readyGuard(req, res, next) {
  if (!getReadyState()) {
    return res.status(503).json({
      success: false,
      error: 'WhatsApp client is not ready. Please wait for the client to connect.',
    });
  }
  next();
}

module.exports = readyGuard;
