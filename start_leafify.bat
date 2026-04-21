@echo off
echo ==========================================
echo       Starting Leafify Application
echo ==========================================

echo Starting Python Backend Server...
start "Leafify Backend" cmd /k "cd backend && python main.py"

echo Starting React Frontend Server...
start "Leafify Frontend" cmd /k "cd ""leafify frontend"" && npm run dev"

echo.
echo Waiting 5 seconds for servers to initialize...
timeout /t 5 >nul

echo Opening Leafify in your default web browser...
start http://localhost:5173

echo.
echo Keep the new black command prompt windows open while using the app!
echo You can close this window now.
pause
