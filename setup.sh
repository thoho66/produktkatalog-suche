#!/bin/bash

echo "============================================"
echo "  Produktkatalog Suche - Automatisches Setup"
echo "============================================"
echo

# Funktionen definieren
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 ist nicht installiert"
        return 1
    else
        echo "✅ $1 ist verfügbar"
        return 0
    fi
}

install_dependencies() {
    echo "📦 Installiere Dependencies..."
    npm install
    if [ $? -eq 0 ]; then
        echo "✅ Dependencies erfolgreich installiert"
    else
        echo "❌ Fehler beim Installieren der Dependencies"
        exit 1
    fi
}

build_app() {
    echo "🔨 Baue Anwendung..."
    npm run build
    if [ $? -eq 0 ]; then
        echo "✅ Anwendung erfolgreich gebaut"
    else
        echo "❌ Fehler beim Bauen der Anwendung"
        exit 1
    fi
}

create_desktop_app() {
    echo "💻 Erstelle Desktop-App..."
    npm run dist
    if [ $? -eq 0 ]; then
        echo "✅ Desktop-App erfolgreich erstellt"
        echo "📁 Installationsdatei: dist-electron/"
    else
        echo "❌ Fehler beim Erstellen der Desktop-App"
    fi
}

# Hauptprogramm
echo "🔍 Prüfe Systemvoraussetzungen..."

# Node.js prüfen
if ! check_command "node"; then
    echo
    echo "Bitte installieren Sie Node.js:"
    echo "Windows/Mac: https://nodejs.org"
    echo "Ubuntu: sudo apt install nodejs npm"
    echo "CentOS: sudo yum install nodejs npm"
    exit 1
fi

# npm prüfen
if ! check_command "npm"; then
    echo
    echo "npm ist nicht verfügbar. Bitte Node.js neu installieren."
    exit 1
fi

echo
echo "🚀 Starte Setup..."

# Dependencies installieren
install_dependencies

echo
echo "Wählen Sie eine Option:"
echo "1) Web-Version bauen (für Browser)"
echo "2) Desktop-App erstellen (empfohlen für Endbenutzer)"
echo "3) Entwicklungsmodus starten"
echo

read -p "Ihre Wahl (1-3): " choice

case $choice in
    1)
        build_app
        echo
        echo "🌐 Web-Version ist bereit!"
        echo "📁 Dateien in: dist/"
        echo "💡 Kopieren Sie den dist/ Ordner auf einen Webserver"
        ;;
    2)
        build_app
        create_desktop_app
        echo
        echo "🎉 Desktop-App ist bereit!"
        echo "📁 Installationsdateien in: dist-electron/"
        ;;
    3)
        echo "🔧 Starte Entwicklungsmodus..."
        npm run dev
        ;;
    *)
        echo "❌ Ungültige Auswahl"
        exit 1
        ;;
esac

echo
echo "✅ Setup abgeschlossen!"