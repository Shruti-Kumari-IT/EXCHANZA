const http = require('http');
const socketio = require('socket.io');
const app = require('./src/app');
const connectDB = require('./src/config/database');
const { initSocket } = require('./src/services/socketService');
const logger = require('./src/utils/logger');

require('dotenv').config();

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

const server = http.createServer(app);

// Initialize Socket.io
const io = socketio(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
});

initSocket(io);

// Attach io to app for use in controllers
app.set('io', io);

server.listen(PORT, () => {
  logger.info(`🚀 EXCHANZA Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});

// Handle unhandled promise rejections — log but do NOT kill the server
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection (non-fatal): ${err?.message || err}`);
  // Note: we intentionally do NOT exit here — email / third-party failures
  // should never bring down the whole server.
});

process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  // Only exit for truly fatal errors (syntax errors, etc.)
  if (err.code !== 'ECONNREFUSED' && !err.message?.includes('EAUTH')) {
    process.exit(1);
  }
});
