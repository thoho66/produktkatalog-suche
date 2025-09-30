# 📁 Produktkatalog Suche

Eine einfache Anwendung zum Durchsuchen von Produktkatalogen nach bestimmten Begriffen.

## 🚀 Schnellstart für Endbenutzer

### ✨ Einfachste Methode (Windows):

1. **Doppelklick auf:** `Produktkatalog-Suche-Starten.bat`
2. **Warten** bis sich Browser öffnet
3. **Fertig!** - App ist bereit zur Nutzung

### 🖥️ Desktop-App installieren:

1. **Ausführen:** `setup.ps1` (Rechtsklick → "Mit PowerShell ausführen")
2. **Option 2 wählen:** Desktop-App erstellen
3. **Installationsdatei** aus `dist-electron/` Ordner verwenden
4. **Installieren** und Desktop-Icon verwenden

## 📖 So verwenden Sie die App:

### Schritt 1: Suchbegriffe eingeben
- Geben Sie Begriffe ein, nach denen gesucht werden soll
- Beispiel: `LED, Leuchte, Lampe, Schalter`
- Mehrere Begriffe mit Komma trennen

### Schritt 2: Ordner auswählen
- Klicken Sie auf **"📂 Ordner auswählen"**
- Wählen Sie den Ordner mit Ihren Katalogdateien
- Die App erkennt automatisch XML und ZIP-Dateien

### Schritt 3: Suche starten
- Klicken Sie auf **"🚀 Suche starten"**
- Warten Sie, bis die Suche abgeschlossen ist
- Die Fortschrittsanzeige zeigt den Status

### Schritt 4: Ergebnisse herunterladen
- Nach der Suche erscheint automatisch ein Download-Button
- Klicken Sie auf **"⬇️ ZIP herunterladen"**
- Alle gefundenen Dateien werden als ZIP-Archiv heruntergeladen

## ❓ Häufige Fragen

**Q: Die App startet nicht**
- Stellen Sie sicher, dass Node.js installiert ist: https://nodejs.org
- Versuchen Sie `Produktkatalog-Suche-Starten.bat` zu verwenden

**Q: Keine Ergebnisse gefunden**
- Prüfen Sie die Suchbegriffe (Groß-/Kleinschreibung wird ignoriert)
- Testen Sie mit einem kleineren Ordner
- Stellen Sie sicher, dass XML-Dateien im Ordner sind

**Q: Suche ist sehr langsam**
- Bei großen Ordnern kann die Suche einige Minuten dauern
- ZIP-Archive brauchen länger zum Verarbeiten
- Sie können die Suche jederzeit mit "⏹️ Stoppen" abbrechen

**Q: ZIP-Download funktioniert nicht**
- Prüfen Sie Browser-Einstellungen für Downloads
- Stellen Sie sicher, dass genügend Speicherplatz vorhanden ist
- Versuchen Sie es mit weniger Ergebnissen

## 💻 Systemanforderungen

- **Windows 10** oder neuer (empfohlen)
- **4 GB RAM** (für große Dateien mehr)
- **Moderner Browser** (Chrome, Firefox, Edge)
- **Node.js** (wird automatisch geprüft)

## 📞 Support

Bei Problemen:
1. App neu starten
2. Kleineren Testordner verwenden
3. Browser-Cache leeren (Strg+Shift+Del)
4. Antivirus-Software temporär deaktivieren

## 🔒 Datenschutz

- ✅ Alle Daten bleiben auf Ihrem Computer
- ✅ Keine Internetverbindung erforderlich
- ✅ Keine Daten werden übertragen oder gespeichert
- ✅ Quellcode ist vollständig einsehbar

## 📄 Unterstützte Dateien

- ✅ **XML-Dateien** (.xml) - Produktkataloge
- ✅ **ZIP-Archive** - mit XML-Dateien darin  
- ✅ **Verschiedene Zeichensätze** - automatische Erkennung
- ✅ **Große Dateien** - effiziente Verarbeitung

---

💡 **Tipp:** Erstellen Sie eine Verknüpfung zur `Produktkatalog-Suche-Starten.bat` auf Ihrem Desktop für schnellen Zugriff!