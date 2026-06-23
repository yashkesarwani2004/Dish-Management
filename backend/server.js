import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import dishRoutes from './routes/dishRoutes.js';
import { initSocket } from './utils/socket.js';

// Load environment variables
dotenv.config();

// Create Express instance
const app = express();
const server = http.createServer(app);

// CORS configuration - allowing local Vite client and wildcard fallback
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: [clientUrl, 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    credentials: true,
  })
);

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB Database
connectDB();

// Initialize WebSockets (Socket.IO)
const io = initSocket(server, clientUrl);

// Make socket.io instance accessible in Express request context if needed
app.set('socketio', io);

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'Dish Management System API is fully operational.',
    timestamp: new Date(),
  });
});

// API Routes
app.use('/api', dishRoutes);

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(`Unhandled Error: ${err.message}`);
  res.status(500).json({
    success: false,
    message: 'An internal server error occurred.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start Server listening
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`   DISH DASHBOARD BACKEND RUNNING ON PORT ${PORT} `);
  console.log(`   Client URL authorized: ${clientUrl}`);
  console.log(`   Health Check: http://localhost:${PORT}/api/health`);
  console.log(`===================================================`);
});
