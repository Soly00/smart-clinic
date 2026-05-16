module.exports = {
  apps: [
    {
      name: 'whatsapp-api',
      script: 'index.js',
      instances: 1, // Must be 1 — WhatsApp session cannot be shared across instances
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
