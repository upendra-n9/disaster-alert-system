@echo off
echo ===================================================
echo   Disaster Alert System - Backend Setup Script
echo ===================================================

:: 1. Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Please install Python 3.8+ from python.org and try again.
    pause
    exit /b
)
echo [OK] Python found.

:: 2. Create Virtual Environment
if not exist "venv" (
    echo [INFO] Creating virtual environment...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to create venv.
        pause
        exit /b
    )
    echo [OK] venv created.
) else (
    echo [INFO] venv already exists.
)

:: 3. Install Dependencies
echo [INFO] Installing dependencies...
call venv\Scripts\activate
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies.
    pause
    exit /b
)
echo [OK] Dependencies installed.

:: 4. Setup .env
if not exist ".env" (
    echo [INFO] Creating .env file from .env.example...
    copy .env.example .env
    echo [WARNING] Please edit .env file to add your API keys!
) else (
    echo [INFO] .env file found.
)

echo.
echo ===================================================
echo   Setup Complete! 
echo   Run 'run.bat' to start the server.
echo ===================================================
pause
