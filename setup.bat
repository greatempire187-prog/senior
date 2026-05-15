@echo off
REM Student Management System - Setup Script for Windows
REM This script will check for Node.js and help you set up the development environment

echo.
echo ====================================================
echo   Student Management System - Setup Helper
echo ====================================================
echo.

REM Check for Node.js
echo Checking for Node.js installation...
where node >nul 2>nul

if %ERRORLEVEL% == 0 (
    echo [OK] Node.js is installed
    node --version
    echo.
    echo Proceeding with frontend setup...
    echo.
    
    REM Navigate to frontend
    cd /d "c:\Users\user\Desktop\TEST\senior\skill-test\frontend"
    
    REM Install dependencies
    echo Installing dependencies... (this may take a few minutes)
    call npm install
    
    if %ERRORLEVEL% == 0 (
        echo.
        echo [OK] Dependencies installed successfully!
        echo.
        echo Starting development server...
        echo.
        echo ====================================================
        echo   The app will open at: http://localhost:4173
        echo   Press Ctrl+C to stop the server
        echo ====================================================
        echo.
        call npm run dev
    ) else (
        echo.
        echo [ERROR] Failed to install dependencies
        echo Please try running: npm install
        pause
    )
) else (
    echo.
    echo [ERROR] Node.js is NOT installed or not in PATH
    echo.
    echo Please follow these steps:
    echo.
    echo 1. Download Node.js from: https://nodejs.org/
    echo    (Download the LTS version)
    echo.
    echo 2. Run the installer and follow all prompts
    echo    - Make sure to CHECK "Add to PATH" during installation
    echo.
    echo 3. Restart your computer or restart PowerShell
    echo.
    echo 4. Run this setup script again
    echo.
    pause
)
