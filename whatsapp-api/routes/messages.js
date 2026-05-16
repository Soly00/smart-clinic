const express = require('express');
const { MessageMedia } = require('whatsapp-web.js');
const { client } = require('../client');
const log = require('../utils/logger');

const router = express.Router();

// ─── POST /send-message ──────────────────────────────────────────

router.post('/send-message', async (req, res) => {
  try {
    const { number, message } = req.body;

    // Validate required fields
    if (!number || !message) {
      return res.status(400).json({ success: false, error: 'Fields "number" and "message" are required.' });
    }

    // Validate number format: digits only, no + or spaces
    if (!/^\d+$/.test(number)) {
      return res.status(400).json({ success: false, error: 'Invalid number format. Use digits only (e.g., 201012345678).' });
    }

    const chatId = `${number}@c.us`;
    const result = await client.sendMessage(chatId, message);

    log.info(`Message sent to ${chatId}. ID: ${result.id.id}`);
    return res.json({ success: true, messageId: result.id.id });
  } catch (err) {
    log.error('Error sending message:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─── POST /notify-clinic ─────────────────────────────────────────

router.post('/notify-clinic', async (req, res) => {
  try {
    const { message } = req.body;

    // Validate required fields
    if (!message) {
      return res.status(400).json({ success: false, error: 'Field "message" is required.' });
    }

    // Use CLINIC_NUMBER from .env if available, otherwise fallback to the registered number
    let chatId = client.info.wid._serialized;
    if (process.env.CLINIC_NUMBER) {
      chatId = `${process.env.CLINIC_NUMBER}@c.us`;
    }
    
    const result = await client.sendMessage(chatId, message);

    log.info(`Notification sent to clinic (${chatId}). ID: ${result.id.id}`);
    return res.json({ success: true, messageId: result.id.id });
  } catch (err) {
    log.error('Error sending notification to clinic:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─── POST /send-media ────────────────────────────────────────────

router.post('/send-media', async (req, res) => {
  try {
    const { number, mediaUrl, caption } = req.body;

    // Validate required fields
    if (!number || !mediaUrl) {
      return res.status(400).json({ success: false, error: 'Fields "number" and "mediaUrl" are required.' });
    }

    // Validate number format
    if (!/^\d+$/.test(number)) {
      return res.status(400).json({ success: false, error: 'Invalid number format. Use digits only (e.g., 201012345678).' });
    }

    const chatId = `${number}@c.us`;

    log.info(`Downloading media from: ${mediaUrl}`);
    const media = await MessageMedia.fromUrl(mediaUrl, { unsafeMime: true });

    const options = {};
    if (caption) {
      options.caption = caption;
    }

    const result = await client.sendMessage(chatId, media, options);

    log.info(`Media sent to ${chatId}. ID: ${result.id.id}`);
    return res.json({ success: true, messageId: result.id.id });
  } catch (err) {
    log.error('Error sending media:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─── GET /messages/:chatId ───────────────────────────────────────

router.get('/messages/:chatId', async (req, res) => {
  try {
    const { chatId } = req.params;
    const limit = parseInt(req.query.limit, 10) || 20;

    const chat = await client.getChatById(chatId);
    const messages = await chat.fetchMessages({ limit });

    const formatted = messages.map((msg) => ({
      id: msg.id.id,
      from: msg.from,
      to: msg.to,
      body: msg.body,
      timestamp: msg.timestamp,
      type: msg.type,
      fromMe: msg.fromMe,
    }));

    return res.json({ success: true, messages: formatted });
  } catch (err) {
    log.error('Error fetching messages:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
