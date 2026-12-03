@echo off
echo ===================================================================
echo   Launching Full-Stack CyberGuard AI Fraud Detection Platform
echo ===================================================================
start "CyberGuard Backend (FastAPI)" cmd /k "%~dp0start_backend.bat"
start "CyberGuard Frontend (Vite + React)" cmd /k "%~dp0start_frontend.bat"
echo.
echo Both servers are launching!
echo Backend API:  http://localhost:8000
echo Frontend Web: http://localhost:5173
echo.
pause

