import express from 'express';
import { testApiConnection } from '../services/deepseekService.js';

const router = express.Router();

// Test API connection (alternative endpoint)
router.post('/test-api', async (req, res) => {
  try {
    const { apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        message: 'API key is required',
        available: false
      });
    }

    const result = await testApiConnection(apiKey);

    res.json(result);
  } catch (error) {
    console.error('Test API error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
      available: false
    });
  }
});

export default router;