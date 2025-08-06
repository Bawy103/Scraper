# Stakeholder Scraper Starter Script
# PowerShell versie

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Stakeholder Scraper Starter" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "Node.js not found"
    }
    Write-Host "✅ Node.js gevonden: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: Node.js is niet geïnstalleerd!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Ga naar https://nodejs.org/ om Node.js te installeren" -ForegroundColor Yellow
    Write-Host "Of bekijk INSTALLATION.md voor gedetailleerde instructies" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Druk Enter om af te sluiten"
    exit 1
}

# Check if npm is installed
try {
    $npmVersion = npm --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "npm not found"
    }
    Write-Host "✅ npm gevonden: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: npm is niet geïnstalleerd!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Herstart je computer na Node.js installatie" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Druk Enter om af te sluiten"
    exit 1
}

Write-Host ""

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Dependencies installeren..." -ForegroundColor Yellow
    try {
        npm install
        if ($LASTEXITCODE -ne 0) {
            throw "npm install failed"
        }
        Write-Host "✅ Dependencies succesvol geïnstalleerd!" -ForegroundColor Green
    } catch {
        Write-Host "❌ ERROR: Dependencies installeren mislukt!" -ForegroundColor Red
        Write-Host ""
        Write-Host "Probeer het volgende:" -ForegroundColor Yellow
        Write-Host "1. Controleer je internetverbinding" -ForegroundColor White
        Write-Host "2. Voer PowerShell uit als Administrator" -ForegroundColor White
        Write-Host "3. Controleer je antivirus instellingen" -ForegroundColor White
        Write-Host ""
        Read-Host "Druk Enter om af te sluiten"
        exit 1
    }
    Write-Host ""
}

Write-Host "🚀 Applicatie starten..." -ForegroundColor Green
Write-Host ""
Write-Host "De applicatie zal beschikbaar zijn op: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Druk Ctrl+C om de applicatie te stoppen" -ForegroundColor Yellow
Write-Host ""

# Start the application
try {
    npm start
} catch {
    Write-Host "❌ ERROR: Applicatie starten mislukt!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Controleer of poort 3000 beschikbaar is" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Druk Enter om af te sluiten"
    exit 1
} 