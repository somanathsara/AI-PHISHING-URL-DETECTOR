/**
 * Lightweight request logger (in addition to morgan) that records
 * method, path, status, and response time. Useful as a single place to
 * later swap in a structured logger like winston/pino.
 */
const logger = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const line = `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`;
    console.log(line);
  });
  next();
};

module.exports = logger;
