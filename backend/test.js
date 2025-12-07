// Simple test to verify the backend is working
import express from 'express';

const app = express();
const PORT = 3001;

app.get('/', (req, res) => {
  res.json({
    message: 'DeepSeek Replit Backend',
    status: 'running',
    endpoints: [
      'GET /health',
      'POST /api/code/generate',
      'POST /api/code/run',
      'POST /api/code/fix',
      'POST /api/error/analyze'
    ]
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`✅ Test server running on http://localhost:${PORT}`);
  console.log('✅ Open http://localhost:3001 in your browser to check');
});