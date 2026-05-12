@echo off
echo Starting LesterTask Desktop Application...
echo.

echo Checking if web application is running...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:9002' -TimeoutSec 5 -UseBasicParsing; Write-Host 'Web app is running!' -ForegroundColor Green } catch { Write-Host 'Web app is not running. Please start it first with: npm run dev' -ForegroundColor Red; pause; exit 1 }"

echo.
echo Starting desktop application...
npm run dev

pause