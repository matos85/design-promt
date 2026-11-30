@echo off
chcp 65001 >nul
title ORBITA+ - local preview
cd /d "%~dp0site"

echo.
echo   ==============================================
echo     ORBITA+  -  local preview
echo   ==============================================
echo.

rem --- find a free port starting from 8899 ---
set PORT=8899
set TRIES=0
:portloop
netstat -ano | find ":%PORT%" | find "LISTENING" >nul
if errorlevel 1 goto :run
set /a PORT+=1
set /a TRIES+=1
if %TRIES% lss 5 goto :portloop

:run
set PY=
where py >nul 2>nul && set PY=py -3
if not defined PY ( where python >nul 2>nul && set PY=python )
if not defined PY ( where python3 >nul 2>nul && set PY=python3 )

if defined PY (
  echo   Site address:  http://127.0.0.1:%PORT%/
  echo   Close this window when you are done.
  echo.
  start "" "http://127.0.0.1:%PORT%/index.html"
  %PY% -m http.server %PORT%
  goto :eof
)

echo   Python not found - opening the site directly in your browser.
echo   ^(Fonts and images are local, everything works^)
echo.
start "" "index.html"
echo   You can close this window.
timeout /t 6 >nul
