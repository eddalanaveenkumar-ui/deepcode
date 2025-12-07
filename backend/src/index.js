import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { WebSocketServer } from 'ws';
import codeRoutes from './routes/codeRoutes.js';
import errorRoutes from './routes/errorRoutes.js';
import testRoutes from './routes/testRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/code', codeRoutes);
app.use('/api/error', errorRoutes);
app.use('/api/test', testRoutes);  // Add test routes

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'DeepSeek Replit Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: [
      'GET /health',
      'POST /api/code/generate',
      'POST /api/code/run',
      'POST /api/code/fix',
      'POST /api/code/models',
      'POST /api/code/test-api',
      'POST /api/error/analyze'
    ]
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to DeepSeek Replit API',
    version: '1.0.0',
    documentation: {
      health: 'GET /health',
      code_generation: 'POST /api/code/generate',
      code_execution: 'POST /api/code/run',
      error_analysis: 'POST /api/error/analyze',
      api_test: 'POST /api/test/test-api'
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    available_endpoints: [
      'GET /',
      'GET /health',
      'POST /api/code/*',
      'POST /api/error/*',
      'POST /api/test/*'
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// WebSocket for real-time updates (optional)
const wss = new WebSocketServer({ port: 8080 });
wss.on('connection', (ws) => {
  console.log('WebSocket client connected');
  ws.send(JSON.stringify({ type: 'connected', message: 'Connected to DeepSeek Replit' }));

  ws.on('message', (message) => {
    console.log('WebSocket message:', message.toString());
  });

  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ DeepSeek Replit Backend running:`);
  console.log(`   🌐 HTTP: http://localhost:${PORT}`);
  console.log(`   🔌 WebSocket: ws://localhost:8080`);
  console.log(`\n📋 Available endpoints:`);
  console.log(`   GET  http://localhost:${PORT}/health`);
  console.log(`   POST http://localhost:${PORT}/api/code/generate`);
  console.log(`   POST http://localhost:${PORT}/api/code/run`);
  console.log(`   POST http://localhost:${PORT}/api/test/test-api`);
  console.log(`\n⚡ Ready to connect with frontend!`);
});