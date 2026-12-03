@echo off
echo ========================================================
echo   Starting CyberGuard AI FastAPI Backend on Port 8000
echo ========================================================
set PYTHONPATH=%~dp0backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
pause
