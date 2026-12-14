@echo off
cd /d "%~dp0"
where node >nul 2>&1 || goto offline
node local-server.mjs --open
if not errorlevel 1 exit /b 0
:offline
start "" "%~dp0AC.html"
