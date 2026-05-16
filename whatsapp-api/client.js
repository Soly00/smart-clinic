const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const log = require('./utils/logger');

let isReady = false;

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    // Use system Chrome or a custom path via CHROME_PATH env variable
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  },
});

// ─── Event Handlers ──────────────────────────────────────────────

client.on('qr', (qr) => {
  log.info('QR code received. Scan it with your WhatsApp app:');
  qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => {
  log.info('WhatsApp client authenticated successfully.');
});

client.on('auth_failure', (message) => {
  log.error('Authentication failure:', message);
});

client.on('ready', () => {
  isReady = true;
  log.info('WhatsApp client is ready and connected!');
});

client.on('disconnected', (reason) => {
  isReady = false;
  log.warn('WhatsApp client disconnected. Reason:', reason);
  log.info('Attempting to reconnect in 5 seconds...');
  setTimeout(() => {
    log.info('Reconnecting WhatsApp client...');
    client.initialize().catch((err) => {
      log.error('Failed to reconnect:', err.message);
    });
  }, 5000);
});

// ─── Exports ─────────────────────────────────────────────────────

function getReadyState() {
  return isReady;
}

function initializeClient() {
  log.info('Initializing WhatsApp client...');
  return client.initialize();
}

module.exports = { client, getReadyState, initializeClient };
