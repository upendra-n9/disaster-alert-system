@echo off
echo ===================================================
echo   Disaster Alert System - Starting Backend
echo ===================================================

if not exist "venv" (
    echo [ERROR] Virtual environment not found. Please run setup.bat first.
    pause
    exit /b
)

call venv\Scripts\activate
echo [INFO] Starting Server...
echo [INFO] Access API at: http://localhost:8000
echo [INFO] Press Ctrl+C to stop.

:: Run uvicorn
python -m uvicorn main:app --reload --port 8000
