@echo off
setlocal
cd /d "%~dp0"
where npm.cmd >nul 2>&1 || (echo Install Node.js 24 LTS with npm first. & pause & exit /b 1)
call npm.cmd ci --include=dev --no-audit --no-fund
if errorlevel 1 (pause & exit /b 1)
call npm.cmd start
if errorlevel 1 (pause & exit /b 1)
