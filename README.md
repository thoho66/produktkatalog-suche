# 📁 Produktkatalog Suche

Eine benutzerfreundliche Desktop-Anwendung zum Durchsuchen von BMEcat-Produktkatalogen nach spezifischen Begriffen.

![Produktkatalog Suche](https://img.shields.io/badge/Version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)

## 🚀 Features

- **Intelligente Suche** in XML-Dateien und ZIP-Archiven
- **Automatische Zeichensatz-Erkennung** (UTF-8, Windows-1252, etc.)
- **Benutzerfreundliche Oberfläche** mit Schritt-für-Schritt Anleitung
- **ZIP-Export** aller gefundenen Dateien
- **Offline-Betrieb** - keine Internetverbindung erforderlich
- **Mehrsprachige Suchbegriffe** mit Komma-Trennung

## 📸 Screenshots

### Hauptoberfläche
Die intuitive Benutzeroberfläche führt Sie durch drei einfache Schritte:

1. **Suchbegriffe eingeben** (z.B. "LED, Leuchte, Lampe")
2. **Ordner mit Katalogdateien auswählen**
3. **Suche starten und Ergebnisse herunterladen**

## 🛠️ Installation

### Option 1: Einfacher Start (Empfohlen für Endbenutzer)

1. **Repository herunterladen** oder ZIP-Datei extrahieren
2. **Node.js installieren** von [nodejs.org](https://nodejs.org) (falls nicht vorhanden)
3. **Doppelklick** auf `START-APP.bat` (Windows)
4. **Fertig!** - Browser öffnet sich automatisch

### Option 2: Manuelle Installation

```bash
# Repository klonen
git clone https://github.com/[IHR-USERNAME]/produktkatalog-suche.git
cd produktkatalog-suche

# Dependencies installieren
npm install

# Entwicklungsserver starten
npm run dev
```

### Option 3: Desktop-App erstellen

```bash
# Web-Version bauen
npm run build

# Desktop-App erstellen (mit Electron)
npm run dist
```

## 🎯 Verwendung

### Für Endbenutzer:

1. **Starten**: Doppelklick auf `START-APP.bat`
2. **Suchbegriffe**: Eingabe von Produktbegriffen (z.B. "LED, Schalter, Sensor")
3. **Ordner wählen**: Auswahl des Ordners mit XML/ZIP-Dateien
4. **Suchen**: Klick auf "🚀 Suche starten"
5. **Download**: Automatischer ZIP-Download aller Treffer

### Unterstützte Dateiformate:
- ✅ **XML-Dateien** (.xml) - BMEcat Produktkataloge
- ✅ **ZIP-Archive** - mit XML-Dateien
- ✅ **Verschiedene Encodings** - automatische Erkennung

## 🔧 Entwicklung

### Voraussetzungen
- Node.js 16+ 
- npm oder yarn
- Moderner Browser (Chrome, Firefox, Edge)

### Lokale Entwicklung

```bash
# Dependencies installieren
npm install

# Development Server starten
npm run dev

# Build für Produktion
npm run build

# Electron App testen
npm run electron-dev

# Desktop App bauen
npm run dist
```

### Projekt-Struktur

```
produktkatalog-suche/
├── src/
│   ├── App.tsx              # Hauptkomponente
│   ├── main.tsx            # React Entry Point  
│   └── index.css           # Styles
├── public/                  # Statische Dateien
├── dist/                   # Build Output
├── electron.js             # Electron Main Process
├── START-APP.bat           # Windows Starter
└── package.json            # Dependencies & Scripts
```

## 📋 Scripts

| Command | Beschreibung |
|---------|--------------|
| `npm run dev` | Entwicklungsserver starten |
| `npm run build` | Production Build erstellen |
| `npm run preview` | Build lokal testen |
| `npm run electron` | Electron App starten |
| `npm run electron-dev` | Electron mit Hot Reload |
| `npm run dist` | Desktop-App bauen |

## 🔒 Datenschutz & Sicherheit

- ✅ **Vollständig offline** - keine Datenübertragung
- ✅ **Lokale Verarbeitung** - alle Daten bleiben auf Ihrem Computer
- ✅ **Open Source** - kompletter Quellcode einsehbar
- ✅ **Keine Tracking** - keine Telemetrie oder Analytics

## 🐛 Problembehebung

### Häufige Probleme:

**"Node.js ist nicht installiert"**
- Installieren Sie Node.js von [nodejs.org](https://nodejs.org)
- Wählen Sie die LTS-Version
- Computer neu starten

**"Dependencies Installation fehlgeschlagen"**
- Internetverbindung prüfen
- `npm cache clean --force` ausführen
- Als Administrator ausführen

**"App startet nicht"**
- `Debug-Start.bat` für detaillierte Informationen verwenden
- Browser manuell öffnen: `http://localhost:5173`
- Antivirus-Software temporär deaktivieren

## 🤝 Beitragen

Beiträge sind willkommen! 

1. Fork das Repository
2. Feature Branch erstellen (`git checkout -b feature/AmazingFeature`)
3. Änderungen committen (`git commit -m 'Add AmazingFeature'`)
4. Branch pushen (`git push origin feature/AmazingFeature`)
5. Pull Request erstellen

## 📄 Lizenz

Dieses Projekt steht unter der MIT-Lizenz - siehe [LICENSE](LICENSE) Datei für Details.

## 👨‍💻 Autor

**Ihr Name**
- GitHub: [@IhrUsername](https://github.com/IhrUsername)
- Email: ihre.email@domain.com

## 🙏 Danksagungen

- React Team für das Framework
- Vite für das Build-Tool
- JSZip für ZIP-Handling
- Electron für Desktop-Apps

## 📊 Statistiken

![GitHub stars](https://img.shields.io/github/stars/IhrUsername/produktkatalog-suche.svg?style=social)
![GitHub forks](https://img.shields.io/github/forks/IhrUsername/produktkatalog-suche.svg?style=social)
![GitHub issues](https://img.shields.io/github/issues/IhrUsername/produktkatalog-suche.svg)

---

**💡 Hinweis**: Diese App wurde speziell für die Arbeit mit BMEcat-Produktkatalogen entwickelt und bietet eine einfache, benutzerfreundliche Lösung für die Katalogsuche.