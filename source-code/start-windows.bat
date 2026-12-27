@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Install version 24 LTS from https://nodejs.org and run this again. & pause & exit /b 1)
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)" || (echo Node.js 22.13 or newer is needed. Your version: & node -v & echo Install the current LTS from https://nodejs.org & pause & exit /b 1)
start "" /b cmd /c "timeout /t 4 >nul & start http://localhost:4100"
set LOG=off
node --disable-warning=ExperimentalWarning dist\server.mjs --demo
pause
