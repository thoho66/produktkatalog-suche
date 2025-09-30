@echo off
title Produktkatalog Suche - Quick Start

REM Schnellstart ohne viel Output
node --version >nul 2>&1 || (
    echo Node.js fehlt - Bitte von https://nodejs.org installieren
    pause & exit
)

if not exist "node_modules" npm install --silent

echo Starte App... Browser oeffnet sich automatisch.
echo Zum Beenden: Fenster schliessen
start http://localhost:5173
npm run dev >nul 2>&1