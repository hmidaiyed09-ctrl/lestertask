#!/usr/bin/env pwsh

Write-Host "Starting LesterTask Desktop Application..." -ForegroundColor Cyan
Write-Host ""

# Check if web application is running
Write-Host "Checking if web application is running..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri 'http://localhost:9002' -TimeoutSec 5 -UseBasicParsing
    Write-Host "✓ Web app is running!" -ForegroundColor Green
} catch {
    Write-Host "✗ Web app is not running!" -ForegroundColor Red
    Write-Host "Please start the web application first:" -ForegroundColor Yellow
    Write-Host "  1. Open a new terminal" -ForegroundColor White
    Write-Host "  2. Navigate to the main project directory" -ForegroundColor White
    Write-Host "  3. Run: npm run dev" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install dependencies!" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host "Starting desktop application..." -ForegroundColor Green
npm run dev