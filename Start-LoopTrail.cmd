@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 22.13 or newer first. & pause & exit /b 1)
if not exist node_modules (
  call npm run install:ci
  if errorlevel 1 goto error
)
call npm run build
if errorlevel 1 goto error
call npm run db:setup
if errorlevel 1 goto error
echo Open http://localhost:8787 after the server starts.
call npm start -- --port 8787
exit /b %errorlevel%
:error
echo Setup failed. Read the error above and try again.
pause
exit /b 1
