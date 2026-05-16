const log = {
  _format(level, ...args) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${level}]`, ...args);
  },

  info(...args) {
    this._format('INFO', ...args);
  },

  warn(...args) {
    this._format('WARN', ...args);
  },

  error(...args) {
    this._format('ERROR', ...args);
  },
};

module.exports = log;
