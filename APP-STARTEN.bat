@echo off
cls
title Produktkatalog Suche

echo.
echo  ====================================================
echo           PRODUKTKATALOG SUCHE
echo  ====================================================
echo.
echo  Willkommen! Diese App hilft Ihnen dabei,
echo  Ihre Produktkataloge zu durchsuchen.
echo.
echo  ====================================================
echo.

REM Node.js pruefen
echo  [1/3] Pruefe System...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo  X FEHLER: Node.js ist nicht installiert!
    echo.
    echo  Bitte installieren Sie Node.js:
    echo  1. Gehen Sie zu: https://nodejs.org
    echo  2. Laden Sie die LTS-Version herunter
    echo  3. Fuehren Sie die Installation aus
    echo  4. Starten Sie dieses Programm erneut
    echo.
    echo  Druecken Sie eine beliebige Taste...
    pause >nul
    exit
)
echo     OK Node.js ist installiert

REM Dependencies pruefen
echo  [2/3] Pruefe Programmdateien...
if not exist "node_modules" (
    echo     Lade Programmbibliotheken...
    echo        (Das kann 2-5 Minuten dauern)
    echo.
    npm install --silent
    if %errorlevel% neq 0 (
        echo     X Fehler beim Laden der Bibliotheken
        echo        Bitte pruefen Sie Ihre Internetverbindung
        pause
        exit
    )
    echo     OK Programmbibliotheken geladen
) else (
    echo     OK Programmdateien sind bereit
)

REM App starten
echo  [3/3] Starte Anwendung...
echo.
echo  ====================================================
echo           APP WIRD GESTARTET
echo  ====================================================
echo.
echo  ^> Die App oeffnet sich automatisch im Browser
echo  ^> Falls nicht: http://localhost:5173
echo.
echo  WICHTIGE HINWEISE:
echo     * Lassen Sie dieses Fenster offen!
echo     * Zum Beenden: Fenster schliessen
echo     * Bei Problemen: App neu starten
echo.
echo  ====================================================
echo.

npm run dev

echo.
echo  ====================================================
echo  App wurde beendet. Danke fuer die Nutzung!
echo  ====================================================
pause