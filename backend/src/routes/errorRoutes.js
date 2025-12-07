import express from 'express';
import { analyzeError } from '../services/deepseekService.js';

const router = express.Router();

// Analyze errors with DeepSeek
router.post('/analyze', async (req, res) => {
  try {
    const { code, error, apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: 'OpenRouter API key is required'
      });
    }

    const analysis = await analyzeError(code, error, apiKey);

    res.json({
      success: true,
      analysis,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;