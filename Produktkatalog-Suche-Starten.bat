@echo off
cls
echo ===============================================
echo          Produktkatalog Suche
echo ===============================================
echo.
echo Starte die Anwendung...
echo.

REM Pruefen ob Node.js installiert ist
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo FEHLER: Node.js ist nicht installiert!
    echo.
    echo Bitte installieren Sie Node.js von:
    echo https://nodejs.org
    echo.
    echo Druecken Sie eine beliebige Taste zum Beenden...
    pause >nul
    exit /b 1
)

REM Pruefen ob Dependencies installiert sind
if not exist "node_modules" (
    echo Installiere Abhaengigkeiten...
    echo Bitte warten, das kann einige Minuten dauern...
    echo.
    npm install
    if %errorlevel% neq 0 (
        echo.
        echo FEHLER beim Installieren der Abhaengigkeiten!
        echo Bitte pruefen Sie Ihre Internetverbindung.
        echo.
        pause
        exit /b 1
    )
    echo.
    echo Abhaengigkeiten erfolgreich installiert!
    echo.
)

REM App starten
echo Starte Produktkatalog Suche...
echo.
echo Die Anwendung oeffnet sich automatisch im Browser.
echo.
echo WICHTIG:
echo - Lassen Sie dieses Fenster geoeffnet
echo - Zum Beenden: Strg+C druecken oder Fenster schliessen
echo.
echo Lokale Adresse: http://localhost:5173 (oder 5174)
echo.

REM Development Server starten
npm run dev

echo.
echo Die Anwendung wurde beendet.
echo Druecken Sie eine beliebige Taste...
pause >nul