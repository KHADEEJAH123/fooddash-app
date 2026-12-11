@echo off
echo Starting FoodDash...
start "FoodDash Backend" cmd /k "cd /d %~dp0.. && cd backend && npm start"
timeout /t 3 /nobreak >nul
start "FoodDash Frontend" cmd /k "cd /d %~dp0.. && cd frontend && npm run dev"
echo.
echo ===================================
echo   FoodDash is starting up!
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:3000
echo ===================================
pause
