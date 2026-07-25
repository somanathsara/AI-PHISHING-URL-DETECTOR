require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');

const connectDB = require('./config/db');
const logger = require('./middleware/logger');
const { apiLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const urlRoutes = require('./routes/urlRoutes');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express(); // ✅ create app FIRST, before any app.use()

// --- Security & parsing middleware ---
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(mongoSanitize());

// ----------------------------------------------------------------
// ✅ FIX #1: CORS origin config
// This falls back to localhost if CLIENT_ORIGIN isn't set as an
// ENVIRONMENT VARIABLE ON RENDER (not just in your local .env file,
// which never gets uploaded). Go to:
//   Render Dashboard -> your backend service -> Environment
// and add:
//   CLIENT_ORIGIN = https://ai-phishing-url-detector-frontend.onrender.com
// You can add multiple comma-separated origins if needed, e.g.
//   CLIENT_ORIGIN = https://ai-phishing-url-detector-frontend.onrender.com,http://localhost:5173
// ----------------------------------------------------------------
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

console.log('[CORS] Allowed origins:', allowedOrigins); // helpful for debugging in Render logs

app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like curl, mobile apps, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      console.warn(`[CORS] Blocked request from origin: ${origin}`);
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);

app.use(morgan('dev'));
app.use(logger);
app.use(apiLimiter);

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'URL Detector API is running',
    timestamp: new Date().toISOString(),
  });
});

// ----------------------------------------------------------------
// ✅ FIX #2 (frontend-side, noted here for reference):
// Routes below live under /api/urls, /api/auth, /api/admin.
// Make sure your FRONTEND calls include the /api prefix, e.g.:
//   https://ai-phishing-url-detector-backend.onrender.com/api/urls/stats
// NOT:
//   https://ai-phishing-url-detector-backend.onrender.com/urls/stats
// (missing /api will 404 regardless of CORS config)
// ----------------------------------------------------------------
app.use('/api/urls', urlRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', dashboardRoutes);
app.get('/favicon.ico', (req, res) => res.status(204).end());

// --- 404 + error handling (must be last) ---
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(
      `[Server] URL Detector API listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`
    );
  });
};

start();

module.exports = app;