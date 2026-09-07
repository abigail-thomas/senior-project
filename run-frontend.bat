@echo off
REM run frontend on windows (AI did this)
cd /d "%~dp0frontend" || exit /b 1

if not exist node_modules call npm install

echo Starting frontend (npm run dev) in %cd%
call npm run dev
pause
