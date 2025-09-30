# Produktkatalog Suche - Installationsanleitung

## 🚀 Einfache Installation für Endbenutzer

### Option 1: Desktop-App (Empfohlen)
**Für Benutzer ohne technische Kenntnisse**

1. **Download:** Laden Sie die `.exe` Datei herunter
2. **Installation:** Doppelklick auf die Datei, Installation folgen
3. **Starten:** Desktop-Icon doppelklicken oder über Startmenü

**Erstellen der Desktop-App:**
```bash
npm run build
npm run dist
```

Die fertige `.exe` Datei finden Sie in `dist-electron/`

### Option 2: Portable Version
**Für schnelle Nutzung ohne Installation**

1. **Download:** Laden Sie den kompletten Ordner herunter
2. **Starten:** Doppelklick auf `Produktkatalog-Suche-Starten.bat`
3. **Nutzung:** Browser öffnet sich automatisch

**Voraussetzung:** Node.js muss installiert sein

### Option 3: Web-Version
**Für Intranet oder Cloud-Deployment**

1. **Build erstellen:**
   ```bash
   npm run build
   ```

2. **Auf Webserver kopieren:**
   - Inhalt von `dist/` Ordner auf Server laden
   - URL an Benutzer weitergeben

## 📋 Endbenutzer-Anleitung

### So verwenden Sie die App:

1. **Suchbegriffe eingeben**
   - z.B. "LED, Leuchte, Lampe"
   - Mehrere Begriffe mit Komma trennen

2. **Ordner auswählen**
   - Klick auf "📂 Ordner auswählen"
   - Ordner mit XML/ZIP-Dateien wählen

3. **Suche starten**
   - Klick auf "🚀 Suche starten"
   - Warten bis Suche abgeschlossen

4. **Ergebnisse herunterladen**
   - ZIP-Download mit allen gefundenen Dateien
   - Automatisch nach Suche verfügbar

## 🔧 Systemanforderungen

- **Windows:** 10 oder neuer
- **macOS:** 10.15 oder neuer  
- **Linux:** Ubuntu 18.04+ oder equivalent
- **Browser:** Chrome, Firefox, Edge (moderne Version)
- **Speicher:** 4GB RAM empfohlen
- **Festplatte:** 500MB freier Speicher

## 🆘 Support

Bei Problemen:
1. App neu starten
2. Browser-Cache leeren
3. Ordner-Berechtigungen prüfen
4. Kleinere Ordner zuerst testen

## 📄 Unterstützte Dateitypen

- ✅ XML-Dateien (.xml)
- ✅ ZIP-Archive mit XML-Dateien
- ✅ Verschiedene Zeichensätze (UTF-8, Windows-1252, etc.)