require('dotenv').config();

const express = require('express');
const log = require('./utils/logger');
const authMiddleware = require('./middleware/auth');
const readyGuard = require('./middleware/readyGuard');
const { initializeClient } = require('./client');
const { registerWebhookListener } = require('./webhook');
const messagesRouter = require('./routes/messages');
const statusRouter = require('./routes/status');

const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Global Middleware ───────────────────────────────────────────

app.use(cors());
app.use(express.json());

// ─── Health check (no auth required) ────────────────────────────

app.get('/health', (req, res) => {
  res.json({ success: true, uptime: process.uptime() });
});

// ─── Protected API Routes ────────────────────────────────────────
// All routes below require a valid x-api-key and a ready WA client

app.use(authMiddleware);
app.use(readyGuard);

app.use(messagesRouter);
app.use(statusRouter);

// ─── 404 Handler ─────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// ─── Global Error Handler ────────────────────────────────────────

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  log.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// ─── Bootstrap ───────────────────────────────────────────────────

async function start() {
  try {
    log.info('Starting WhatsApp API server...');

    // Initialize WhatsApp client (displays QR code on first run)
    await initializeClient();

    // Register webhook listener for all incoming messages
    registerWebhookListener();

    // Start HTTP server
    app.listen(PORT, () => {
      log.info(`WhatsApp API server is running on port ${PORT}`);
      log.info(`Health check: http://localhost:${PORT}/health`);
    });
  } catch (err) {
    log.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
