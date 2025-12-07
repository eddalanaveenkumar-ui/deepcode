import express from 'express';
import {
  generateCode,
  executeCode,
  autoFix,
  testApiConnection,
  getAvailableModels
} from '../services/deepseekService.js';

const router = express.Router();

// Test route
router.get('/test', (req, res) => {
  res.json({
    message: 'Code routes are working!',
    timestamp: new Date().toISOString()
  });
});

// Get available models
router.post('/models', async (req, res) => {
  try {
    const { apiKey } = req.body;

    const models = await getAvailableModels(apiKey);

    res.json({
      success: true,
      models,
      count: models.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Models error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Test API connection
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
    console.error('API test error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
      available: false
    });
  }
});

// Generate code with DeepSeek
router.post('/generate', async (req, res) => {
  try {
    const { prompt, context = '', apiKey, language = 'javascript' } = req.body;

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: 'OpenRouter API key is required'
      });
    }

    const generatedCode = await generateCode(prompt, context, apiKey, language);

    res.json({
      success: true,
      code: generatedCode,
      language,
      length: generatedCode.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Generate error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Execute code
router.post('/run', async (req, res) => {
  try {
    const { code, language = 'javascript', apiKey } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        error: 'Code is required'
      });
    }

    const result = await executeCode(code, language, apiKey);

    res.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Run error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Auto-fix code
router.post('/fix', async (req, res) => {
  try {
    const { code, errors, apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: 'OpenRouter API key is required'
      });
    }

    if (!errors) {
      return res.status(400).json({
        success: false,
        error: 'Errors description is required'
      });
    }

    const fixedCode = await autoFix(code, errors, apiKey);

    res.json({
      success: true,
      fixedCode,
      originalLength: code.length,
      fixedLength: fixedCode.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Fix error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;