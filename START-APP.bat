@echo off
chcp 65001 >nul
cls
title Produktkatalog Suche - Startvorgang

echo.
echo ====================================================
echo         PRODUKTKATALOG SUCHE
echo ====================================================
echo.
echo Willkommen! Diese App durchsucht Produktkataloge.
echo.

:: Node.js pruefen
echo [1/3] System pruefen...
call node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ❌ FEHLER: Node.js fehlt!
    echo.
    echo So installieren Sie Node.js:
    echo 1. Besuchen Sie: https://nodejs.org
    echo 2. Laden Sie die LTS-Version herunter
    echo 3. Installieren Sie Node.js
    echo 4. Starten Sie diese Datei erneut
    echo.
    pause
    goto :end
)
echo ✅ Node.js gefunden

:: Dependencies pruefen
echo [2/3] Programme pruefen...
if not exist "node_modules\" (
    echo ⏳ Lade Bibliotheken... (2-5 Minuten)
    call npm install
    if errorlevel 1 (
        echo ❌ Fehler beim Laden
        pause
        goto :end
    )
    echo ✅ Bibliotheken geladen
) else (
    echo ✅ Programme bereit
)

:: App starten
echo [3/3] App starten...
echo.
echo ====================================================
echo            🚀 APP GESTARTET
echo ====================================================
echo.
echo ➤ Browser öffnet sich automatisch
echo ➤ Adresse: http://localhost:5173
echo.
echo 💡 WICHTIG:
echo   • Dieses Fenster offen lassen
echo   • Zum Beenden: Fenster schließen
echo.

start http://localhost:5173
call npm run dev

:end
echo.
echo ====================================================
echo App beendet. Vielen Dank!
echo ====================================================
timeout /t 3 >nul