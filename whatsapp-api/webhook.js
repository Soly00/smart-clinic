const axios = require('axios');
const log = require('./utils/logger');
const { client } = require('./client');

const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 1000; // Exponential backoff: 1s, 2s, 4s

/**
 * Send a payload to the configured WEBHOOK_URL with retry logic.
 * @param {object} payload - The message payload to send.
 */
async function dispatchWebhook(payload) {
  const webhookUrl = process.env.WEBHOOK_URL;

  if (!webhookUrl) {
    log.info('No WEBHOOK_URL configured. Logging incoming message:');
    log.info(JSON.stringify(payload, null, 2));
    return;
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await axios.post(webhookUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000,
      });
      log.info(`Webhook dispatched successfully to ${webhookUrl}`);
      return;
    } catch (err) {
      log.error(`Webhook attempt ${attempt}/${MAX_RETRIES} failed: ${err.message}`);
      if (attempt < MAX_RETRIES) {
        const delay = RETRY_BASE_DELAY_MS * Math.pow(2, attempt - 1);
        log.info(`Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  log.error('All webhook delivery attempts failed. Payload dropped.');
}

/**
 * Register the incoming message listener on the WhatsApp client.
 */
function registerWebhookListener() {
  client.on('message', async (message) => {
    try {
      const payload = {
        from: message.from,
        body: message.body,
        timestamp: message.timestamp,
        type: message.type,
        mediaUrl: null,
      };

      // If the message has media, download it and attach as base64
      if (message.hasMedia) {
        try {
          const media = await message.downloadMedia();
          if (media) {
            payload.mediaUrl = `data:${media.mimetype};base64,${media.data}`;
          }
        } catch (mediaErr) {
          log.error('Failed to download media from incoming message:', mediaErr.message);
        }
      }

      await dispatchWebhook(payload);
    } catch (err) {
      log.error('Error processing incoming message:', err.message);
    }
  });

  log.info('Incoming message webhook listener registered.');
}

module.exports = { registerWebhookListener };
