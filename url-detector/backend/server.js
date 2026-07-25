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

const app = express();   // ✅ create app FIRST, before any app.use()

// --- Security & parsing middleware ---
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(mongoSanitize());

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);

app.use(morgan('dev'));
app.use(logger);
app.use(apiLimiter);

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'URL Detector API is running', timestamp: new Date().toISOString() });
});

// --- Routes ---
app.use('/api/urls', urlRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', dashboardRoutes);

// --- 404 + error handling (must be last) ---
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[Server] URL Detector API listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
};

start();

module.exports = app;