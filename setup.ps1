# Produktkatalog Suche - Windows Setup Script
# Dieses Script automatisiert die Installation für Windows-Benutzer

param(
    [string]$Action = "menu"
)

function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

function Test-Command($cmdname) {
    return [bool](Get-Command -Name $cmdname -ErrorAction SilentlyContinue)
}

function Show-Header {
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host "  Produktkatalog Suche - Windows Setup" -ForegroundColor Cyan
    Write-Host "============================================" -ForegroundColor Cyan
    Write-Host ""
}

function Test-Prerequisites {
    Write-Host "🔍 Prüfe Systemvoraussetzungen..." -ForegroundColor Yellow
    
    $allGood = $true
    
    if (Test-Command "node") {
        Write-Host "✅ Node.js ist verfügbar" -ForegroundColor Green
        $nodeVersion = node --version
        Write-Host "   Version: $nodeVersion" -ForegroundColor Gray
    } else {
        Write-Host "❌ Node.js ist nicht installiert" -ForegroundColor Red
        Write-Host "   Bitte installieren Sie Node.js von https://nodejs.org" -ForegroundColor Yellow
        $allGood = $false
    }
    
    if (Test-Command "npm") {
        Write-Host "✅ npm ist verfügbar" -ForegroundColor Green
        $npmVersion = npm --version
        Write-Host "   Version: $npmVersion" -ForegroundColor Gray
    } else {
        Write-Host "❌ npm ist nicht verfügbar" -ForegroundColor Red
        $allGood = $false
    }
    
    return $allGood
}

function Install-Dependencies {
    Write-Host "📦 Installiere Dependencies..." -ForegroundColor Yellow
    
    try {
        npm install
        Write-Host "✅ Dependencies erfolgreich installiert" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "❌ Fehler beim Installieren der Dependencies" -ForegroundColor Red
        return $false
    }
}

function Build-WebApp {
    Write-Host "🔨 Baue Web-Anwendung..." -ForegroundColor Yellow
    
    try {
        npm run build
        Write-Host "✅ Web-Anwendung erfolgreich gebaut" -ForegroundColor Green
        Write-Host "📁 Dateien verfügbar in: dist/" -ForegroundColor Cyan
        return $true
    } catch {
        Write-Host "❌ Fehler beim Bauen der Web-Anwendung" -ForegroundColor Red
        return $false
    }
}

function Build-DesktopApp {
    Write-Host "💻 Erstelle Desktop-Anwendung..." -ForegroundColor Yellow
    
    try {
        # Zuerst Web-App bauen
        if (!(Build-WebApp)) {
            return $false
        }
        
        # Dann Desktop-App erstellen
        npm run dist
        Write-Host "✅ Desktop-Anwendung erfolgreich erstellt" -ForegroundColor Green
        Write-Host "📁 Installationsdatei verfügbar in: dist-electron/" -ForegroundColor Cyan
        
        # Installationsdatei suchen und anzeigen
        $installerFiles = Get-ChildItem -Path "dist-electron" -Filter "*.exe" | Select-Object -First 1
        if ($installerFiles) {
            Write-Host "🎉 Installer erstellt: $($installerFiles.Name)" -ForegroundColor Green
        }
        
        return $true
    } catch {
        Write-Host "❌ Fehler beim Erstellen der Desktop-Anwendung" -ForegroundColor Red
        return $false
    }
}

function Start-DevMode {
    Write-Host "🔧 Starte Entwicklungsmodus..." -ForegroundColor Yellow
    Write-Host "Die Anwendung öffnet sich automatisch im Browser." -ForegroundColor Cyan
    Write-Host "Zum Beenden: Strg+C drücken" -ForegroundColor Gray
    Write-Host ""
    
    npm run dev
}

function Show-Menu {
    Write-Host ""
    Write-Host "Wählen Sie eine Option:" -ForegroundColor Yellow
    Write-Host "1) 🌐 Web-Version erstellen (für Intranet/Server)" -ForegroundColor White
    Write-Host "2) 💻 Desktop-App erstellen (empfohlen für Endbenutzer)" -ForegroundColor White
    Write-Host "3) 🔧 Entwicklungsmodus starten" -ForegroundColor White
    Write-Host "4) ❌ Beenden" -ForegroundColor White
    Write-Host ""
    
    $choice = Read-Host "Ihre Wahl (1-4)"
    return $choice
}

# Hauptprogramm
Show-Header

if (!(Test-Prerequisites)) {
    Write-Host ""
    Write-Host "❌ Voraussetzungen nicht erfüllt. Setup abgebrochen." -ForegroundColor Red
    Read-Host "Drücken Sie Enter zum Beenden"
    exit 1
}

Write-Host ""
Write-Host "🚀 Starte Setup..." -ForegroundColor Green

# Dependencies installieren
if (!(Test-Path "node_modules")) {
    if (!(Install-Dependencies)) {
        Read-Host "Drücken Sie Enter zum Beenden"
        exit 1
    }
}

if ($Action -eq "menu") {
    do {
        $choice = Show-Menu
        
        switch ($choice) {
            "1" {
                if (Build-WebApp) {
                    Write-Host ""
                    Write-Host "🎉 Web-Version ist bereit!" -ForegroundColor Green
                    Write-Host "💡 Kopieren Sie den 'dist/' Ordner auf Ihren Webserver" -ForegroundColor Cyan
                }
            }
            "2" {
                if (Build-DesktopApp) {
                    Write-Host ""
                    Write-Host "🎉 Desktop-App ist bereit!" -ForegroundColor Green
                    Write-Host "💡 Verteilen Sie die .exe Datei an Ihre Benutzer" -ForegroundColor Cyan
                }
            }
            "3" {
                Start-DevMode
            }
            "4" {
                Write-Host "Auf Wiedersehen!" -ForegroundColor Green
                break
            }
            default {
                Write-Host "❌ Ungültige Auswahl. Bitte wählen Sie 1-4." -ForegroundColor Red
            }
        }
        
        if ($choice -ne "4" -and $choice -ne "3") {
            Write-Host ""
            Read-Host "Drücken Sie Enter um fortzufahren"
        }
        
    } while ($choice -ne "4")
} else {
    # Direkter Aufruf mit Parameter
    switch ($Action) {
        "web" { Build-WebApp }
        "desktop" { Build-DesktopApp }
        "dev" { Start-DevMode }
        default { Show-Menu }
    }
}

Write-Host ""
Write-Host "✅ Setup abgeschlossen!" -ForegroundColor Green