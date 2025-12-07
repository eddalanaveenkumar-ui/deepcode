@echo off
echo Setting up DeepSeek Replit Frontend...

cd /d "C:\Users\Naveen Kumar\PycharmProjects\naveenprojects\deepseek-replit\frontend"

:: Clean up
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

:: Create directory structure
mkdir src\components 2>nul

:: Create package.json
echo {
echo   "name": "deepseek-replit-frontend",
echo   "version": "1.0.0",
echo   "type": "module",
echo   "scripts": {
echo     "dev": "vite",
echo     "build": "vite build",
echo     "preview": "vite preview"
echo   },
echo   "dependencies": {
echo     "react": "^18.2.0",
echo     "react-dom": "^18.2.0",
echo     "axios": "^1.5.0",
echo     "@monaco-editor/react": "^4.5.2"
echo   },
echo   "devDependencies": {
echo     "@vitejs/plugin-react": "^4.0.4",
echo     "vite": "^4.4.9"
echo   }
echo } > package.json

:: Create vite.config.js
echo import { defineConfig } from 'vite'
echo import react from '@vitejs/plugin-react'
echo.
echo export default defineConfig({
echo   plugins: [react()],
echo   server: {
echo     port: 5173,
echo     proxy: {
echo       '/api': {
echo         target: 'http://localhost:3001',
echo         changeOrigin: true
echo       }
echo     }
echo   }
echo }) > vite.config.js

:: Install dependencies
npm install

echo.
echo ✅ Frontend setup complete!
echo.
echo To start the frontend:
echo 1. Make sure backend is running (npm start in backend folder)
echo 2. Run: npm run dev
echo 3. Open: http://localhost:5173
echo.
pause