@echo off
echo Starting DeepSeek Replit Backend...

cd /d "%~dp0"

:: Check if node_modules exists
if not exist node_modules (
  echo Installing dependencies...
  npm install
)

:: Check if .env exists
if not exist .env (
  echo Creating .env file...
  echo OPENROUTER_API_KEY=your_api_key_here > .env
  echo PORT=3001 >> .env
  echo NODE_ENV=development >> .env
)

:: Start the server
echo Starting server on http://localhost:3001...
npm start