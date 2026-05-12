@echo off
cls

REM Start the main Next.js application
start cmd /k "npm run dev"

REM Wait for 5 seconds to allow the main app to start
timeout /t 5 >nul

REM Start the Genkit AI backend
start cmd /k "npm run genkit:dev"