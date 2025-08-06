@echo off
echo ========================================
echo    Stakeholder Scraper Starter
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is niet geïnstalleerd!
    echo.
    echo Ga naar https://nodejs.org/ om Node.js te installeren
    echo Of bekijk INSTALLATION.md voor gedetailleerde instructies
    echo.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm is niet geïnstalleerd!
    echo.
    echo Herstart je computer na Node.js installatie
    echo.
    pause
    exit /b 1
)

echo Node.js versie:
node --version
echo npm versie:
npm --version
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Dependencies installeren...
    npm install
    if %errorlevel% neq 0 (
        echo ERROR: Dependencies installeren mislukt!
        echo.
        echo Probeer het volgende:
        echo 1. Controleer je internetverbinding
        echo 2. Voer PowerShell uit als Administrator
        echo 3. Controleer je antivirus instellingen
        echo.
        pause
        exit /b 1
    )
    echo Dependencies succesvol geïnstalleerd!
    echo.
)

echo Applicatie starten...
echo.
echo De applicatie zal beschikbaar zijn op: http://localhost:3000
echo.
echo Druk Ctrl+C om de applicatie te stoppen
echo.

REM Start the application
npm start

pause 