@echo off
REM Double-click in Explorer to start the Vite dev server.
cd /d "%~dp0frontend" || exit /b 1

if not exist node_modules call npm install

echo Starting frontend (npm run dev) in %cd%
call npm run dev
pause
