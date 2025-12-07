import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CodeEditor from './CodeEditor';
import FileExplorer from './FileExplorer';
import Terminal from './Terminal';
import ErrorPanel from './ErrorPanel';
import '../styles.css';

const API_BASE_URL = 'http://localhost:3001';

function App() {
  const [files, setFiles] = useState({
    'main.js': `// Welcome to DeepSeek Replit!
// Try running this code to see the magic

console.log("Hello from DeepSeek Replit!");

// Example: Fibonacci function
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Test the function
console.log("Fibonacci sequence:");
for (let i = 0; i <= 10; i++) {
  console.log(fibonacci(i));
}

// Example with error handling
function divide(a, b) {
  try {
    if (b === 0) throw new Error("Division by zero");
    return a / b;
  } catch (error) {
    console.error("Error:", error.message);
    return null;
  }
}

console.log("10 / 2 =", divide(10, 2));
console.log("10 / 0 =", divide(10, 0));`,

    'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DeepSeek Replit</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div id="app">
        <header>
            <h1>Welcome to DeepSeek Replit</h1>
            <p class="subtitle">Edit and run your code in real-time with AI assistance!</p>
        </header>

        <main>
            <section id="output">
                <h2>Output</h2>
                <div id="console"></div>
            </section>

            <section id="features">
                <h2>Features</h2>
                <ul>
                    <li>🔄 Real-time code execution</li>
                    <li>🤖 AI-powered code suggestions</li>
                    <li>🔍 Error analysis with DeepSeek</li>
                    <li>📁 Multi-file project support</li>
                    <li>🎨 Syntax highlighting</li>
                </ul>
            </section>
        </main>

        <footer>
            <p>Powered by DeepSeek AI & OpenRouter</p>
        </footer>
    </div>
    <script src="main.js"></script>
</body>
</html>`,

    'style.css': `/* DeepSeek Replit Styles */

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    color: #ffffff;
    min-height: 100vh;
    padding: 20px;
    line-height: 1.6;
}

header {
    text-align: center;
    margin-bottom: 40px;
    padding: 20px;
}

h1 {
    font-size: 2.8rem;
    margin-bottom: 10px;
    background: linear-gradient(90deg, #00dbde 0%, #fc00ff 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.subtitle {
    font-size: 1.2rem;
    opacity: 0.8;
    color: #a0a0c0;
}

main {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 30px;
    max-width: 1200px;
    margin: 0 auto;
}

section {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 15px;
    padding: 25px;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
}

h2 {
    font-size: 1.8rem;
    margin-bottom: 20px;
    color: #00dbde;
}

#console {
    background: #000;
    border-radius: 8px;
    padding: 15px;
    font-family: 'Courier New', monospace;
    min-height: 200px;
    color: #00ff00;
    overflow-y: auto;
    max-height: 300px;
}

ul {
    list-style: none;
    padding-left: 0;
}

li {
    padding: 10px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    gap: 10px;
}

li:before {
    content: "✓";
    color: #00ff00;
    font-weight: bold;
}

footer {
    text-align: center;
    margin-top: 40px;
    padding: 20px;
    color: #a0a0c0;
    font-size: 0.9rem;
}

@media (max-width: 768px) {
    main {
        grid-template-columns: 1fr;
    }

    h1 {
        font-size: 2rem;
    }
}`
  });

  const [activeFile, setActiveFile] = useState('main.js');
  const [output, setOutput] = useState('');
  const [errors, setErrors] = useState([]);
  const [apiKey, setApiKey] = useState(localStorage.getItem('deepseek_api_key') || '');
  const [loading, setLoading] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [terminalCommand, setTerminalCommand] = useState('');
  const [selectedModel, setSelectedModel] = useState('deepseek/deepseek-coder');
  const [availableModels, setAvailableModels] = useState([
    { id: 'deepseek/deepseek-coder', name: 'DeepSeek Coder' },
    { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat' },
    { id: 'meta-llama/llama-3.1-8b-instruct', name: 'Llama 3.1 8B' },
    { id: 'google/gemini-pro', name: 'Gemini Pro' }
  ]);
  const [apiStatus, setApiStatus] = useState({ connected: false, message: '' });

  useEffect(() => {
    // Check if backend is running
    checkBackendHealth();

    // Check API status if key exists
    if (apiKey && apiKey.length > 20) {
      checkApiStatus();
    }
  }, []);

  useEffect(() => {
    // Re-check API when key changes
    if (apiKey && apiKey.length > 20) {
      checkApiStatus();
    } else {
      setApiStatus({ connected: false, message: 'Enter API key' });
    }
  }, [apiKey]);

  const checkBackendHealth = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`);
      console.log('Backend health:', response.data);
    } catch (error) {
      console.warn('Backend not reachable. Make sure it\'s running on port 3001');
      setOutput('⚠️ Backend server not running. Please start the backend server first.\nRun: cd backend && npm start');
    }
  };

  const checkApiStatus = async () => {
    if (!apiKey || apiKey.length < 20) return;

    try {
      const response = await axios.post(`${API_BASE_URL}/api/test/test-api`, {
        apiKey
      });

      if (response.data.success) {
        setApiStatus({
          connected: true,
          message: '✅ API Connected',
          model: 'deepseek/deepseek-coder'
        });
        setOutput('✅ API connected successfully!\nReady to generate and analyze code.');
      } else {
        setApiStatus({
          connected: false,
          message: '❌ API Failed: ' + response.data.message
        });
        setOutput('❌ API connection failed: ' + response.data.message);
      }
    } catch (error) {
      setApiStatus({
        connected: false,
        message: '❌ Connection error'
      });
      console.warn('API status check failed:', error.message);
    }
  };

  const handleFileChange = (fileName, content) => {
    setFiles(prev => ({
      ...prev,
      [fileName]: content
    }));
  };

  const handleNewFile = (fileName) => {
    if (!fileName) return;

    const name = fileName.includes('.') ? fileName : `${fileName}.js`;

    if (!files[name]) {
      setFiles(prev => ({
        ...prev,
        [name]: `// New ${name}
// Created at ${new Date().toLocaleTimeString()}
// Powered by DeepSeek Replit

console.log("Welcome to ${name}");

// Your code here
function main() {
    console.log("Starting ${name}...");
    return "Hello from ${name}";
}

main();`
      }));
      setActiveFile(name);
    } else {
      alert(`File "${name}" already exists`);
    }
  };

  const handleDeleteFile = (fileName) => {
    if (Object.keys(files).length > 1) {
      if (window.confirm(`Delete "${fileName}"?`)) {
        const newFiles = { ...files };
        delete newFiles[fileName];
        setFiles(newFiles);

        // Switch to another file if deleting active file
        if (activeFile === fileName) {
          const otherFiles = Object.keys(newFiles);
          setActiveFile(otherFiles[0]);
        }
      }
    } else {
      alert('Cannot delete the last file');
    }
  };

  const handleRenameFile = (oldName, newName) => {
    if (!newName || newName.trim() === '') return;

    const name = newName.includes('.') ? newName : `${newName}.${oldName.split('.').pop()}`;

    if (files[name]) {
      alert(`File "${name}" already exists`);
      return;
    }

    const newFiles = { ...files };
    newFiles[name] = newFiles[oldName];
    delete newFiles[oldName];
    setFiles(newFiles);

    if (activeFile === oldName) {
      setActiveFile(name);
    }
  };

  const handleRunCode = async () => {
    if (!apiKey) {
      setOutput('❌ Please enter your OpenRouter API key first');
      return;
    }

    setLoading(true);
    const code = files[activeFile];
    const language = getLanguage(activeFile);

    try {
      setOutput('🔄 Running code...');

      const response = await axios.post(`${API_BASE_URL}/api/code/run`, {
        code,
        language,
        apiKey,
        model: selectedModel
      });

      if (response.data.error) {
        setOutput(`❌ Error:\n${response.data.error}\n\n${response.data.output || ''}`);

        if (response.data.errorAnalysis) {
          const newError = {
            file: activeFile,
            error: response.data.error,
            analysis: response.data.errorAnalysis,
            code,
            timestamp: new Date().toISOString()
          };
          setErrors(prev => [newError, ...prev.slice(0, 4)]);
        }
      } else {
        setOutput(`✅ Success!\n\nOutput:\n${response.data.output}`);
        // Clear any previous errors for this file
        setErrors(prev => prev.filter(e => e.file !== activeFile));
      }
    } catch (error) {
      console.error('Error running code:', error);
      const errorMsg = error.response?.data?.error || error.message;
      setOutput(`❌ API Error:\n${errorMsg}\n\nPlease check:\n1. Your API key is valid\n2. You have sufficient credits\n3. Try using "deepseek/deepseek-coder" model`);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCode = async () => {
    if (!apiKey) {
      alert('Please enter your OpenRouter API key first');
      return;
    }

    const code = files[activeFile];
    const language = getLanguage(activeFile);

    setLoading(true);
    setOutput('🤖 Generating improved code with AI...');

    try {
      const response = await axios.post(`${API_BASE_URL}/api/code/generate`, {
        prompt: `Improve, optimize, and add error handling to this ${language} code`,
        context: code,
        apiKey,
        language,
        model: selectedModel
      });

      handleFileChange(activeFile, response.data.code);
      setOutput('✅ Code improved successfully!\n\nAI has enhanced your code with:\n• Better error handling\n• Optimized performance\n• Cleaner structure\n• Added comments');
    } catch (error) {
      console.error('Error generating code:', error);
      const errorMsg = error.response?.data?.error || error.message;
      setOutput(`❌ Generation failed:\n${errorMsg}\n\nTry:\n1. Using "deepseek/deepseek-coder" model\n2. Checking API key validity\n3. Reducing code length`);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeError = async (error) => {
    if (!apiKey) {
      alert('Please enter your OpenRouter API key first');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/error/analyze`, {
        code: files[activeFile],
        error: error.error || error,
        apiKey,
        model: selectedModel
      });

      const analyzedError = {
        ...error,
        analysis: response.data.analysis,
        timestamp: new Date().toISOString()
      };

      setErrors(prev => [analyzedError, ...prev.slice(0, 4)]);
      setOutput('🔍 Error analyzed with DeepSeek AI');
    } catch (error) {
      console.error('Error analyzing:', error);
      setOutput('❌ Error analysis failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFix = async () => {
    if (errors.length === 0) {
      setOutput('ℹ️ No errors to fix');
      return;
    }

    if (!apiKey) {
      alert('Please enter your OpenRouter API key first');
      return;
    }

    setLoading(true);
    setOutput('🔧 Auto-fixing errors with AI...');

    try {
      const errorDescriptions = errors.map(e => `• ${e.error}`).join('\n');
      const response = await axios.post(`${API_BASE_URL}/api/code/fix`, {
        code: files[activeFile],
        errors: errorDescriptions,
        apiKey,
        model: selectedModel
      });

      handleFileChange(activeFile, response.data.fixedCode);
      setErrors([]);
      setOutput('✅ All errors fixed successfully!\n\nAI has automatically fixed all detected issues.');
    } catch (error) {
      console.error('Error fixing code:', error);
      setOutput(`❌ Auto-fix failed:\n${error.message}\n\nTry fixing errors manually or check API key.`);
    } finally {
      setLoading(false);
    }
  };

  const handleTerminalCommand = async (command) => {
    if (!command.trim()) return;

    setTerminalCommand(command);

    // Handle special commands
    if (command === 'clear' || command === 'cls') {
      setOutput('');
      return;
    }

    if (command === 'help') {
      setOutput(prev => prev + '\n$ help\nAvailable commands:\n• clear - Clear terminal\n• run - Run current code\n• generate - Improve code with AI\n• fix - Auto-fix errors\n• list - List files\n• api-status - Check API connection');
      return;
    }

    if (command === 'run') {
      handleRunCode();
      return;
    }

    if (command === 'generate') {
      handleGenerateCode();
      return;
    }

    if (command === 'fix') {
      handleAutoFix();
      return;
    }

    if (command === 'list') {
      const fileList = Object.keys(files).map(f => `• ${f} (${files[f].length} chars)`).join('\n');
      setOutput(prev => prev + `\n$ list\nFiles:\n${fileList}\nActive: ${activeFile}`);
      return;
    }

    if (command === 'api-status') {
      const status = apiStatus.connected ? '✅ Connected' : '❌ Not connected';
      setOutput(prev => prev + `\n$ api-status\nAPI Status: ${status}\nModel: ${selectedModel}`);
      return;
    }

    // Simulate other commands
    const simulatedOutput = `$ ${command}\n> Executing: ${command}\n> Command completed at ${new Date().toLocaleTimeString()}\n> Type 'help' for available commands`;
    setOutput(prev => prev + '\n' + simulatedOutput);
  };

  const getLanguage = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    switch(ext) {
      case 'js': return 'javascript';
      case 'jsx': return 'javascript';
      case 'ts': case 'tsx': return 'typescript';
      case 'py': return 'python';
      case 'html': return 'html';
      case 'css': return 'css';
      case 'json': return 'json';
      case 'md': return 'markdown';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      case 'c': return 'c';
      default: return 'javascript';
    }
  };

  const testApiConnection = async () => {
    if (!apiKey || apiKey.length < 20) {
      setOutput('❌ Please enter a valid API key (min 20 characters)');
      return;
    }

    setLoading(true);
    setOutput('🔌 Testing API connection...');

    try {
      const response = await axios.post(`${API_BASE_URL}/api/test/test-api`, {
        apiKey
      });

      if (response.data.success) {
        setApiStatus({
          connected: true,
          message: '✅ API Connected',
          model: response.data.model || selectedModel
        });
        setOutput(`✅ API Connection Successful!\n\nModel: ${response.data.model || 'deepseek/deepseek-coder'}\nResponse: "${response.data.response}"\n\nReady to use AI features!`);
      } else {
        setApiStatus({
          connected: false,
          message: '❌ ' + response.data.message
        });
        setOutput(`❌ API Test Failed:\n${response.data.message}\n\nSuggestion: ${response.data.suggestion || 'Check your API key'}`);
      }
    } catch (error) {
      setApiStatus({
        connected: false,
        message: '❌ Connection error'
      });
      setOutput(`❌ Connection Error:\n${error.message}\n\nMake sure:\n1. Backend is running (npm start in backend folder)\n2. API key is valid\n3. You have internet connection`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header p-4 border-b border flex items-center justify-between bg-card">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="text-xl hover:bg-gray-800 p-2 rounded transition-all"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? '▶️' : '◀️'}
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold flex items-center gap-2">
              <span className="text-green">🤖 DeepSeek</span>
              <span className="text-blue-400">Replit</span>
            </h1>
            <span className="text-xs bg-gray-800 rounded px-2 py-1">
              v1.1.0
            </span>
            <div className={`text-xs px-2 py-1 rounded ${apiStatus.connected ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
              {apiStatus.connected ? '✅ API Ready' : '❌ API Needed'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="api-key-input relative">
              <input
                type={apiKey.length > 0 && apiKey !== 'your_openrouter_api_key_here' ? "password" : "text"}
                placeholder="OpenRouter API Key"
                value={apiKey}
                onChange={(e) => {
                  const key = e.target.value;
                  setApiKey(key);
                  localStorage.setItem('deepseek_api_key', key);
                }}
                className="bg-input border rounded p-2 text-sm w-64"
                title="Get API key from https://openrouter.ai"
              />
              {apiKey && apiKey.length > 0 && (
                <button
                  onClick={() => {
                    setApiKey('');
                    localStorage.removeItem('deepseek_api_key');
                    setApiStatus({ connected: false, message: '' });
                  }}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-red hover:bg-red-900 p-1 rounded"
                  title="Clear API key"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={testApiConnection}
              disabled={!apiKey || apiKey.length < 20 || loading}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded p-2 px-3 text-sm disabled:opacity-50 flex items-center gap-2"
              title="Test API connection"
            >
              🔌 Test
            </button>
          </div>

          <div className="model-selector">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-input border rounded p-2 text-sm"
              disabled={loading}
            >
              {availableModels.map(model => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerateCode}
              disabled={!apiStatus.connected || loading}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded p-2 px-4 text-sm disabled:opacity-50 flex items-center gap-2"
              title="Improve code with AI"
            >
              {loading ? '⚡' : '🤖'}
              {loading ? 'Generating...' : 'Improve'}
            </button>

            <button
              onClick={handleRunCode}
              disabled={loading}
              className="bg-green hover:bg-green-600 text-white rounded p-2 px-4 text-sm font-semibold flex items-center gap-2 shadow-lg shadow-green-900/30"
              title="Run current code"
            >
              {loading ? (
                <>
                  <span className="loading"></span>
                  Running...
                </>
              ) : (
                <>
                  🚀 Run
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="main-content">
        {/* Sidebar */}
        {!sidebarCollapsed && (
          <div className="sidebar border-r border bg-card flex flex-col">
            <div className="flex-1 min-h-0">
              <FileExplorer
                files={files}
                activeFile={activeFile}
                onFileSelect={setActiveFile}
                onNewFile={handleNewFile}
                onDeleteFile={handleDeleteFile}
                onRenameFile={handleRenameFile}
              />
            </div>

            <div className="ai-tools p-4 border-t border flex-shrink-0">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <span>✨</span>
                AI Tools
              </h4>
              <div className="space-y-2">
                <button
                  onClick={handleGenerateCode}
                  disabled={!apiStatus.connected || loading}
                  className="w-full text-left p-2 rounded hover:bg-gray-800 flex items-center gap-2 disabled:opacity-50 transition-colors"
                >
                  <span>🔮</span>
                  <span>Improve Code</span>
                  {!apiStatus.connected && <span className="text-xs text-red ml-auto">API</span>}
                </button>
                <button
                  onClick={() => {
                    const commentPrompt = `Add comprehensive comments and documentation to this ${getLanguage(activeFile)} code`;
                    if (apiKey) {
                      setLoading(true);
                      axios.post(`${API_BASE_URL}/api/code/generate`, {
                        prompt: commentPrompt,
                        context: files[activeFile],
                        apiKey,
                        language: getLanguage(activeFile),
                        model: selectedModel
                      })
                      .then(response => {
                        handleFileChange(activeFile, response.data.code);
                        setOutput('✅ Added comments and documentation');
                      })
                      .catch(error => {
                        setOutput('❌ Failed to add comments: ' + error.message);
                      })
                      .finally(() => setLoading(false));
                    }
                  }}
                  disabled={!apiStatus.connected || loading}
                  className="w-full text-left p-2 rounded hover:bg-gray-800 flex items-center gap-2 disabled:opacity-50 transition-colors"
                >
                  <span>📝</span>
                  <span>Add Comments</span>
                </button>
                <button
                  onClick={handleAutoFix}
                  disabled={!apiStatus.connected || loading || errors.length === 0}
                  className="w-full text-left p-2 rounded hover:bg-gray-800 flex items-center gap-2 disabled:opacity-50 transition-colors"
                >
                  <span>🔧</span>
                  <span>Auto Fix Errors</span>
                  {errors.length > 0 && <span className="text-xs bg-red rounded-full w-5 h-5 flex items-center justify-center ml-auto">{errors.length}</span>}
                </button>
                <button
                  onClick={() => {
                    const prompt = window.prompt('What code would you like to generate?', 'Create a function that calculates factorial');
                    if (prompt && apiKey) {
                      setLoading(true);
                      axios.post(`${API_BASE_URL}/api/code/generate`, {
                        prompt,
                        context: '',
                        apiKey,
                        language: getLanguage(activeFile),
                        model: selectedModel
                      })
                      .then(response => {
                        handleFileChange(activeFile, response.data.code);
                        setOutput(`✅ Generated: ${prompt}`);
                      })
                      .catch(error => {
                        setOutput('❌ Generation failed: ' + error.message);
                      })
                      .finally(() => setLoading(false));
                    }
                  }}
                  disabled={!apiStatus.connected || loading}
                  className="w-full text-left p-2 rounded hover:bg-gray-800 flex items-center gap-2 disabled:opacity-50 transition-colors"
                >
                  <span>🚀</span>
                  <span>Generate New</span>
                </button>
              </div>

              {!apiStatus.connected && (
                <div className="mt-4 p-2 bg-red-900/20 border border-red-800 rounded text-sm">
                  <p className="text-red-300 mb-1">API Required</p>
                  <p className="text-xs text-gray-400">
                    Get API key from <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">OpenRouter.ai</a>
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Editor Area */}
        <div className="editor-area">
          {/* Editor Tabs */}
          <div className="editor-tabs flex items-center border-b border bg-card">
            {Object.keys(files).map(fileName => (
              <div
                key={fileName}
                className={`tab-item flex items-center gap-2 p-3 border-r border cursor-pointer flex-shrink-0 transition-colors ${
                  activeFile === fileName
                    ? 'bg-dark border-b-2 border-b-green text-white'
                    : 'hover:bg-gray-800 text-gray-300'
                }`}
                onClick={() => setActiveFile(fileName)}
                title={`${fileName} (${getLanguage(fileName)})`}
              >
                <span className="text-sm">
                  {fileName.endsWith('.js') ? '🟨' :
                   fileName.endsWith('.html') ? '🌐' :
                   fileName.endsWith('.css') ? '🎨' :
                   fileName.endsWith('.py') ? '🐍' : '📄'}
                </span>
                <span className="text-sm truncate max-w-[120px]">{fileName}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFile(fileName);
                  }}
                  className="text-xs opacity-0 hover:opacity-100 hover:text-red ml-1 transition-opacity"
                  title="Delete file"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const fileName = window.prompt('Enter file name (e.g., script.js):', `file${Object.keys(files).length + 1}.js`);
                if (fileName) handleNewFile(fileName);
              }}
              className="p-3 hover:bg-gray-800 text-lg flex-shrink-0 transition-colors"
              title="Add new file"
            >
              +
            </button>
          </div>

          {/* Code Editor */}
          <div className="editor-container">
            <CodeEditor
              language={getLanguage(activeFile)}
              value={files[activeFile] || ''}
              onChange={(value) => handleFileChange(activeFile, value)}
            />
          </div>
        </div>

        {/* Right Panel */}
        <div className="right-panel border-l border bg-card flex flex-col">
          <div className="panel-tabs flex border-b border flex-shrink-0">
            <button className={`tab-button flex-1 p-3 transition-colors ${output ? 'border-b-2 border-b-green text-green' : 'hover:bg-gray-800'}`}>
              📟 Terminal
            </button>
            <button className={`tab-button flex-1 p-3 transition-colors ${errors.length > 0 ? 'border-b-2 border-b-red text-red' : 'hover:bg-gray-800'}`}>
              ⚠️ Errors ({errors.length})
            </button>
          </div>

          <div className="panel-content">
            {/* Terminal */}
            <div className="h-1/2 border-b border">
              <Terminal
                output={output}
                onCommand={handleTerminalCommand}
                title="Output Console"
              />
            </div>

            {/* Error Panel */}
            <div className="h-1/2">
              <ErrorPanel
                errors={errors}
                onFixError={handleAutoFix}
                onClearErrors={() => setErrors([])}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="app-footer p-2 border-t border text-xs text-text-secondary flex justify-between bg-card">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow animate-pulse' : 'bg-green'}`}></span>
            {loading ? 'AI Processing...' : 'Ready'}
          </span>
          <span className="truncate max-w-[200px]" title={activeFile}>
            📄 {activeFile}
          </span>
          <span>🔤 {getLanguage(activeFile)}</span>
          <span>📊 {files[activeFile]?.length || 0} chars</span>
        </div>

        <div className="flex items-center gap-4">
          <span>🤖 DeepSeek Coder</span>
          <span>⚡ Powered by OpenRouter</span>
          <a
            href="https://openrouter.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline"
            title="Get API key"
          >
            Get API Key
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;