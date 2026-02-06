@echo off
echo ==========================================
echo      MANUAL GITHUB PUSH - CLEAN SLATE
echo ==========================================
echo.
echo This script will re-initialize git to clear any history of secrets.
echo.

:: Ensure we are in the right git repo
cd /d "c:\Users\Jayanth\Downloads\FED-EX PROJ"

echo Cleaning old git records...
rd /s /q .git
rd /s /q "dca-management-system\.git"

echo.
echo Initializing new git repository...
git init
git checkout -b main

echo.
echo Adding files (this may take a moment)...
git add .
git commit -m "Fresh commit - MVP Release"

echo.
echo Pushing to GitHub...
git remote add origin https://github.com/jayanarayanmenonnettath2024aids/NOVACORE_FEDEX_SMART_HACKATHON.git
git push -u origin main --force

echo.
if %errorlevel% neq 0 (
    echo [ERROR] Push Failed! 
    echo Please verify your credentials or permissions.
) else (
    echo [SUCCESS] Code pushed successfully!
)

pause
