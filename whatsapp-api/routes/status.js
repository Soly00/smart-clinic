const express = require('express');
const { client } = require('../client');
const log = require('../utils/logger');

const router = express.Router();

// ─── GET /status ─────────────────────────────────────────────────

router.get('/status', async (req, res) => {
  try {
    const state = await client.getState();
    const info = client.info;

    return res.json({
      success: true,
      connected: state === 'CONNECTED',
      state: state,
      phone: info ? info.wid.user : null,
      platform: info ? info.platform : null,
      pushname: info ? info.pushname : null,
    });
  } catch (err) {
    log.error('Error fetching status:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─── GET /chats ──────────────────────────────────────────────────

router.get('/chats', async (req, res) => {
  try {
    const allChats = await client.getChats();
    const chats = allChats.slice(0, 20).map((chat) => ({
      id: chat.id._serialized,
      name: chat.name,
      lastMessage: chat.lastMessage ? chat.lastMessage.body : null,
      timestamp: chat.lastMessage ? chat.lastMessage.timestamp : null,
    }));

    return res.json({ success: true, chats });
  } catch (err) {
    log.error('Error fetching chats:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
