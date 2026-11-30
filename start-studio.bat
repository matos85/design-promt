@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0studio"
set PORT=5173

echo === Design Method Studio ===
echo Folder: %CD%
echo.

where node >nul 2>&1
if errorlevel 1 goto NEED_NODE
where npm >nul 2>&1
if errorlevel 1 goto NEED_NODE

for /f "tokens=1 delims=v." %%A in ('node -v') do set NODE_MAJOR=%%A
if %NODE_MAJOR% LSS 18 (
  echo Need Node.js 18+. Current: 
  node -v
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo First run: installing dependencies ^(1-3 min^)...
  call npm install
  if errorlevel 1 (
    echo npm install failed
    pause
    exit /b 1
  )
) else (
  echo Dependencies already installed.
)

echo.
echo Starting studio: http://127.0.0.1:%PORT%/
echo Stop with Ctrl+C in this window.
echo.

start "" "http://127.0.0.1:%PORT%/"
call npm run dev -- --host 127.0.0.1 --port %PORT%
pause
exit /b 0

:NEED_NODE
echo Node.js not found.
echo Install LTS from https://nodejs.org/ then run this file again.
pause
exit /b 1
