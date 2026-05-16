# WhatsApp Unofficial API Server

A self-hosted WhatsApp API server built with **Node.js**, **whatsapp-web.js**, and **Express.js**. Uses your personal WhatsApp account via QR code login with a persistent session.

> ⚠️ **Warning**: This project uses an unofficial WhatsApp library and may violate WhatsApp's Terms of Service. Your account may be banned. Do **not** use your primary phone number. Use at your own risk.

---

## Project Structure

```
whatsapp-api/
├── index.js                  # Entry point
├── client.js                 # WhatsApp client setup (LocalAuth + auto-reconnect)
├── webhook.js                # Incoming message handler + retry logic
├── routes/
│   ├── messages.js           # POST /send-message, POST /send-media, GET /messages/:chatId
│   └── status.js             # GET /status, GET /chats
├── middleware/
│   ├── auth.js               # x-api-key validation
│   └── readyGuard.js         # 503 if client not ready
├── utils/
│   └── logger.js             # Timestamped logging
├── .env.example              # Environment variable template
├── ecosystem.config.js       # PM2 configuration
└── package.json
```

---

## Installation

### 1. Clone the repository and enter the directory

```bash
cd whatsapp-api
```

### 2. Install dependencies

```bash
npm install
```

> **Linux VPS Note**: Puppeteer (used internally by whatsapp-web.js) requires Chromium system dependencies. Install them first:
> ```bash
> sudo apt-get update && sudo apt-get install -y \
>   libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 \
>   libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 \
>   libxrandr2 libgbm1 libasound2
> ```

### 3. Configure environment variables

```bash
cp .env.example .env
nano .env
```

Set your values:

```env
PORT=3000
WEBHOOK_URL=https://your-endpoint.com/webhook
API_KEY=your-secret-key
```

### 4. Run the server

```bash
npm run dev     # Development (auto-restart on file changes)
npm start       # Production
```

---

## First Run: Scanning the QR Code

On the **first run**, the server will display a QR code in your terminal:

```
[2026-05-15T12:00:00.000Z] [INFO] QR code received. Scan it with your WhatsApp app:

▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄
█ ▄▄▄▄▄ █▀▄▀ █
█ █   █ █ ...
...
```

1. Open WhatsApp on your phone
2. Tap **Linked Devices** → **Link a Device**
3. Scan the QR code in the terminal
4. Wait for: `[INFO] WhatsApp client is ready and connected!`

The session is saved in `.wwebjs_auth/` and will be reused on subsequent starts.

---

## API Endpoints

All endpoints (except `/health`) require the header:
```
x-api-key: your-secret-key
```

### `GET /health`
No authentication required. Returns server uptime.
```bash
curl http://localhost:3000/health
```
```json
{ "success": true, "uptime": 42.5 }
```

---

### `GET /status`
Returns WhatsApp client connection status.
```bash
curl http://localhost:3000/status \
  -H "x-api-key: your-secret-key"
```
```json
{
  "success": true,
  "connected": true,
  "state": "CONNECTED",
  "phone": "201012345678",
  "platform": "android",
  "pushname": "John Doe"
}
```

---

### `GET /chats`
Returns the last 20 chats.
```bash
curl http://localhost:3000/chats \
  -H "x-api-key: your-secret-key"
```
```json
{
  "success": true,
  "chats": [
    {
      "id": "201012345678@c.us",
      "name": "John",
      "lastMessage": "Hello!",
      "timestamp": 1715000000
    }
  ]
}
```

---

### `POST /send-message`
Send a text message.

```bash
curl -X POST http://localhost:3000/send-message \
  -H "x-api-key: your-secret-key" \
  -H "Content-Type: application/json" \
  -d '{"number": "201012345678", "message": "Hello from the API!"}'
```
```json
{ "success": true, "messageId": "XXXXXXXXXXXXXXXXXX" }
```

**Validation rules:**
- `number`: digits only, no `+` or spaces (e.g., `201012345678`)
- `message`: required, non-empty string

---

### `POST /notify-clinic`
Send a text message directly to the clinic's own WhatsApp number (the number that scanned the QR code). Useful for alerts or new registration notifications.

```bash
curl -X POST http://localhost:3000/notify-clinic \
  -H "x-api-key: your-secret-key" \
  -H "Content-Type: application/json" \
  -d '{"message": "A new patient has registered!"}'
```
```json
{ "success": true, "messageId": "XXXXXXXXXXXXXXXXXX" }
```

---

### `POST /send-media`
Send an image, PDF, or video from a URL.

```bash
curl -X POST http://localhost:3000/send-media \
  -H "x-api-key: your-secret-key" \
  -H "Content-Type: application/json" \
  -d '{
    "number": "201012345678",
    "mediaUrl": "https://www.w3.org/WAI/WCAG21/Techniques/pdf/img/table-word.jpg",
    "caption": "Check this out!"
  }'
```
```json
{ "success": true, "messageId": "XXXXXXXXXXXXXXXXXX" }
```

---

### `GET /messages/:chatId`
Fetch messages for a specific chat. Use the chat ID from `/chats`.

```bash
curl "http://localhost:3000/messages/201012345678@c.us?limit=10" \
  -H "x-api-key: your-secret-key"
```
```json
{
  "success": true,
  "messages": [
    {
      "id": "XXXXXXXX",
      "from": "201012345678@c.us",
      "to": "me",
      "body": "Hello!",
      "timestamp": 1715000000,
      "type": "chat",
      "fromMe": false
    }
  ]
}
```

---

## Incoming Message Webhook

When a message is received, the server POSTs to `WEBHOOK_URL`:

```json
{
  "from": "201012345678@c.us",
  "body": "Hello!",
  "timestamp": 1715000000,
  "type": "chat",
  "mediaUrl": null
}
```

- If `WEBHOOK_URL` is not set, messages are logged to the console instead
- Retry logic: **3 attempts** with exponential backoff (1s → 2s → 4s)

---

## Deploying on Linux VPS with PM2

### 1. Install PM2 globally

```bash
npm install -g pm2
```

### 2. Start the app with PM2

```bash
pm2 start ecosystem.config.js
```

### 3. Save and enable auto-start on reboot

```bash
pm2 save
pm2 startup
# Run the command that pm2 startup outputs
```

### 4. Useful PM2 commands

```bash
pm2 status                    # View app status
pm2 logs whatsapp-api         # View live logs
pm2 restart whatsapp-api      # Restart the app
pm2 stop whatsapp-api         # Stop the app
pm2 delete whatsapp-api       # Remove from PM2
```

### 5. View QR code when running under PM2

```bash
pm2 logs whatsapp-api --lines 50
```

The QR code will appear in the logs. Scan it once — the session persists.

---

## Error Responses

All errors follow this format:

```json
{ "success": false, "error": "Description of the error" }
```

| HTTP Status | Meaning |
|---|---|
| `400` | Bad request (missing/invalid fields) |
| `401` | Missing or invalid `x-api-key` |
| `503` | WhatsApp client not ready yet |
| `500` | Internal server error |

---

## License

MIT
