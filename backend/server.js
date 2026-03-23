require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const errorHandler = require('./middleware/errorHandler');

// Initialize App
const app = express();

// Very early logging to see what's hitting the server
app.use((req, res, next) => {
  if (req.method === 'OPTIONS' || req.path.includes('login')) {
    console.log(`[DEBUG_REQ] ${req.method} ${req.path} | Origin: ${req.headers.origin}`);
  }
  next();
});

app.set('trust proxy', 1); // Enable proxy trust for rate limiter
const PORT = process.env.PORT || 5001;

// CORS — must be applied BEFORE helmet to avoid header stripping
const allowedOrigins = [
  ... (process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()) : []),
  process.env.FRONTEND_URL || 'https://realnext.in',
  'https://realnext.in',
  'https://www.realnext.in',
  'https://testbd.realnext.in',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

// Deduplicate
const uniqueAllowedOrigins = [...new Set(allowedOrigins.filter(Boolean))];
console.log('[DEBUG_CORS] Initialized with Allowed Origins:', uniqueAllowedOrigins);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    const isAllowed = uniqueAllowedOrigins.includes(origin) ||
      uniqueAllowedOrigins.includes(origin.replace(/\/$/, '')) ||
      origin.endsWith('realnext.in') ||
      origin.includes('localhost') ||
      origin.includes('127.0.0.1');

    if (isAllowed) {
      return callback(null, true);
    }

    console.error(`[DEBUG_CORS] REJECTED Origin: '${origin}'`);
    console.error(`[DEBUG_CORS] Expected one of:`, allowedOrigins);
    callback(new Error(`CORS: Origin '${origin}' not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['*'], // Be extremely permissive with headers for now to debug
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// Standard CORS middleware handling both preflight and actual requests
app.use(cors(corsOptions));
// Handle preflight for all routes
app.options('*', cors(corsOptions));

// Helmet — disable crossOriginResourcePolicy to allow cross-origin API access
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Logger Mock (since we don't know where logger is defined, simple console wrapper)
const logger = {
  info: (msg) => console.log(`[INFO] ${msg}`),
  error: (msg, err) => console.error(`[ERROR] ${msg}`, err)
};
global.logger = logger; // Make it global if other modules expect it

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000 // limit each IP to 10000 requests per windowMs
});
app.use(limiter);

// Global Unhandled Exceptions Logging
process.on('uncaughtException', (err) => {
  console.error('[CRITICAL] Uncaught Exception:', err);
  // Optional: process.exit(1); depending on pm2/docker restart policy
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[CRITICAL] Unhandled Rejection at:', promise, 'reason:', reason);
});

// Database Connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      maxPoolSize: 50,
      serverSelectionTimeoutMS: 15000, // Stop trying to connect/buffer after 15 seconds
      socketTimeoutMS: 45000,          // Close sockets after 45 seconds of inactivity
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    mongoose.connection.on('error', err => {
      console.error('[MongoDB Error]', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB Disconnected] Attempting to reconnect or waiting for auto-reconnect...');
    });
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Routes
app.use('/api', require('./routes/index'));

// Global Error Handler
app.use(errorHandler);

// Access Public folder
app.use(express.static(path.join(__dirname, 'public')));

// Basic Route
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Start Server
const startServer = async () => {
  console.log('************************************************');
  console.log('*   REALNEXT BACKEND STARTING - VERSION 2.0.1  *');
  console.log('*   (Defensive CORS & WFB Logs Active)         *');
  console.log('************************************************');

  await connectDB();

  // Cron Jobs
  try {
    const { startSubscriptionCrons } = require('./jobs/subscriptionCrons');
    startSubscriptionCrons();
    console.log('[SUCCESS] Subscription Crons Started');

    // Temporarily disabled auto-fetch cron to clear logs
  } catch (e) {
    console.log('Cron setup failed or node-cron not found');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SUCCESS] Server running on port ${PORT}`);
    console.log(`[CORS] Effective Allowed Origins:`, allowedOrigins);
  });
};

startServer();
