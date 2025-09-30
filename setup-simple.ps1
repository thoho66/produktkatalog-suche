# Produktkatalog Suche - Windows Setup
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Produktkatalog Suche - Windows Setup" -ForegroundColor Cyan  
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Systemvoraussetzungen pruefen
Write-Host "Pruefe Systemvoraussetzungen..." -ForegroundColor Yellow

$nodeInstalled = $false
$npmInstalled = $false

try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "Node.js ist verfuegbar: $nodeVersion" -ForegroundColor Green
        $nodeInstalled = $true
    }
} catch {
    Write-Host "Node.js ist nicht installiert" -ForegroundColor Red
}

try {
    $npmVersion = npm --version 2>$null
    if ($npmVersion) {
        Write-Host "npm ist verfuegbar: $npmVersion" -ForegroundColor Green
        $npmInstalled = $true
    }
} catch {
    Write-Host "npm ist nicht verfuegbar" -ForegroundColor Red
}

if (-not $nodeInstalled -or -not $npmInstalled) {
    Write-Host ""
    Write-Host "Bitte installieren Sie Node.js von https://nodejs.org" -ForegroundColor Red
    Read-Host "Druecken Sie Enter zum Beenden"
    exit 1
}

# Dependencies pruefen und installieren
if (-not (Test-Path "node_modules")) {
    Write-Host ""
    Write-Host "Installiere Dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Fehler beim Installieren der Dependencies" -ForegroundColor Red
        Read-Host "Druecken Sie Enter zum Beenden"
        exit 1
    }
    Write-Host "Dependencies erfolgreich installiert" -ForegroundColor Green
}

# Menu anzeigen
do {
    Write-Host ""
    Write-Host "Waehlen Sie eine Option:" -ForegroundColor Yellow
    Write-Host "1) Web-Version erstellen (fuer Intranet/Server)" -ForegroundColor White
    Write-Host "2) Desktop-App erstellen (empfohlen fuer Endbenutzer)" -ForegroundColor White  
    Write-Host "3) Entwicklungsmodus starten" -ForegroundColor White
    Write-Host "4) Beenden" -ForegroundColor White
    Write-Host ""
    
    $choice = Read-Host "Ihre Wahl (1-4)"
    
    switch ($choice) {
        "1" {
            Write-Host ""
            Write-Host "Baue Web-Anwendung..." -ForegroundColor Yellow
            npm run build
            if ($LASTEXITCODE -eq 0) {
                Write-Host "Web-Anwendung erfolgreich erstellt!" -ForegroundColor Green
                Write-Host "Dateien verfuegbar in: dist/" -ForegroundColor Cyan
            } else {
                Write-Host "Fehler beim Erstellen der Web-Anwendung" -ForegroundColor Red
            }
        }
        "2" {
            Write-Host ""
            Write-Host "Erstelle Desktop-Anwendung..." -ForegroundColor Yellow
            Write-Host "Schritt 1: Baue Web-Anwendung..." -ForegroundColor Gray
            npm run build
            if ($LASTEXITCODE -eq 0) {
                Write-Host "Schritt 2: Erstelle Desktop-App..." -ForegroundColor Gray
                npm run dist
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "Desktop-Anwendung erfolgreich erstellt!" -ForegroundColor Green
                    Write-Host "Installationsdatei verfuegbar in: dist-electron/" -ForegroundColor Cyan
                } else {
                    Write-Host "Fehler beim Erstellen der Desktop-App" -ForegroundColor Red
                }
            } else {
                Write-Host "Fehler beim Bauen der Web-Anwendung" -ForegroundColor Red
            }
        }
        "3" {
            Write-Host ""
            Write-Host "Starte Entwicklungsmodus..." -ForegroundColor Yellow
            Write-Host "Die Anwendung oeffnet sich automatisch im Browser." -ForegroundColor Cyan
            Write-Host "Zum Beenden: Strg+C druecken" -ForegroundColor Gray
            Write-Host ""
            npm run dev
        }
        "4" {
            Write-Host "Auf Wiedersehen!" -ForegroundColor Green
            break
        }
        default {
            Write-Host "Ungueltige Auswahl. Bitte waehlen Sie 1-4." -ForegroundColor Red
        }
    }
    
    if ($choice -ne "4" -and $choice -ne "3") {
        Write-Host ""
        Read-Host "Druecken Sie Enter um fortzufahren"
    }
    
} while ($choice -ne "4")

Write-Host ""
Write-Host "Setup abgeschlossen!" -ForegroundColor Green