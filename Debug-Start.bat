@echo off
cls
title Produktkatalog Suche - Debug Modus

echo ===============================================
echo      PRODUKTKATALOG SUCHE - DEBUG MODUS
echo ===============================================
echo.
echo Dieser Modus zeigt detaillierte Informationen
echo fuer die Fehlersuche an.
echo.

REM System-Informationen sammeln
echo === SYSTEM-INFORMATIONEN ===
echo Datum/Zeit: %date% %time%
echo Benutzer: %username%
echo Pfad: %cd%
echo.

REM Node.js Details
echo === NODE.JS INFORMATION ===
node --version 2>nul && (
    echo Node.js Version: 
    node --version
    echo npm Version:
    npm --version
    echo Node.js Pfad:
    where node
) || (
    echo ❌ Node.js ist NICHT installiert!
    echo.
    echo Zum Installieren von Node.js:
    echo 1. Besuchen Sie https://nodejs.org
    echo 2. Laden Sie die LTS Version herunter
    echo 3. Installieren Sie Node.js
    echo 4. Starten Sie den Computer neu
    echo 5. Fuehren Sie diese Datei erneut aus
    echo.
    pause
    exit /b 1
)
echo.

REM Package.json pruefen
echo === PROJEKT-INFORMATIONEN ===
if exist "package.json" (
    echo ✅ package.json gefunden
) else (
    echo ❌ package.json NICHT gefunden!
    echo Sie befinden sich moeglicherweise im falschen Ordner.
    pause
    exit /b 1
)

REM Dependencies pruefen
echo === DEPENDENCIES ===
if exist "node_modules" (
    echo ✅ node_modules Ordner vorhanden
    echo Groesse des node_modules Ordners:
    dir node_modules /s 2>nul | find "Datei(en)"
) else (
    echo ⏳ node_modules nicht vorhanden - installiere Dependencies...
    echo.
    echo Dies kann 2-5 Minuten dauern...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ NPM Installation fehlgeschlagen!
        echo.
        echo Moegliche Loesungen:
        echo 1. Internetverbindung pruefen
        echo 2. Antivirus-Software temporaer deaktivieren
        echo 3. Als Administrator ausfuehren
        echo 4. npm cache clean --force ausfuehren
        echo.
        pause
        exit /b 1
    )
    echo ✅ Dependencies erfolgreich installiert
)
echo.

REM Port-Verfuegbarkeit pruefen
echo === NETZWERK ===
netstat -an | find ":5173" >nul && (
    echo ⚠️  Port 5173 ist bereits belegt
    echo App wird alternativen Port verwenden
) || (
    echo ✅ Port 5173 ist verfuegbar
)
echo.

REM App starten
echo === APP START ===
echo Starte Entwicklungsserver...
echo.
echo Browser sollte sich automatisch oeffnen mit:
echo http://localhost:5173 (oder alternativer Port)
echo.
echo Zum Beenden: Strg+C druecken
echo.
echo ===============================================
echo                APP GESTARTET
echo ===============================================
echo.

npm run dev

echo.
echo === APP BEENDET ===
echo Entwicklungsserver wurde gestoppt.
echo.
pause