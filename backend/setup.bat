@echo off
echo Setting up DeepSeek Replit Backend...

cd /d "%~dp0"

:: Clean up
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

:: Create directory structure
mkdir src\routes 2>nul
mkdir src\services 2>nul

:: Create .env file if not exists
if not exist .env (
  echo OPENROUTER_API_KEY=your_api_key_here > .env
  echo PORT=3001 >> .env
  echo NODE_ENV=development >> .env
  echo Created .env file
)

:: Install dependencies
echo Installing dependencies...
npm install

echo.
echo ✅ Setup complete!
echo.
echo To start the backend:
echo   1. cd backend
echo   2. npm start
echo.
echo Then start frontend:
echo   1. cd frontend
echo   2. npm run dev
echo.
pause