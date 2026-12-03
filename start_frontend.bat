@echo off
echo ========================================================
echo   Starting CyberGuard AI React Frontend on Port 5173
echo ========================================================
cd %~dp0frontend
npm run dev -- --host 0.0.0.0 --port 5173
pause
