@echo off
echo ========================================
echo Pushing to GitHub Repository
echo ========================================
echo.

cd /d "%~dp0"

echo Step 1: Committing changes...
git commit -m "Initial commit - Intelligent LRT Management System"
echo.

echo Step 2: Pushing to GitHub...
git push -u origin master
echo.

echo ========================================
echo Done! Check: https://github.com/codecraftsolutions6-del/Intelligent-LRT
echo ========================================
pause
