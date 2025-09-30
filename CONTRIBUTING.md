# Beitragen zur Produktkatalog Suche

Vielen Dank für Ihr Interesse, zur Produktkatalog Suche beizutragen! 🎉

## 🚀 Arten von Beiträgen

Wir freuen uns über verschiedene Arten von Beiträgen:

- 🐛 **Bug Reports** - Fehler melden
- 💡 **Feature Requests** - Neue Funktionen vorschlagen  
- 📝 **Dokumentation** - Verbesserungen der Docs
- 🔧 **Code Beiträge** - Bug Fixes und neue Features
- 🌍 **Übersetzungen** - Mehrsprachige Unterstützung
- 🎨 **UI/UX Verbesserungen** - Design-Optimierungen

## 📋 Entwicklungs-Setup

### Voraussetzungen
- Node.js 16 oder höher
- npm oder yarn
- Git
- Moderner Browser

### Lokales Setup

1. **Repository forken und klonen**
```bash
git clone https://github.com/IHR-USERNAME/produktkatalog-suche.git
cd produktkatalog-suche
```

2. **Dependencies installieren**
```bash
npm install
```

3. **Development Server starten**
```bash
npm run dev
```

4. **App im Browser öffnen**
- Automatisch: http://localhost:5173
- Oder manuell im Browser öffnen

## 🐛 Bug Reports

Verwenden Sie die GitHub Issues mit dem "bug" Label:

**Bitte inkludieren Sie:**
- 📝 Klare Beschreibung des Problems
- 🔄 Schritte zur Reproduktion
- 💻 Ihr Betriebssystem und Browser
- 📸 Screenshots (falls hilfreich)
- 🔧 Debug-Informationen aus `Debug-Start.bat`

**Template:**
```
**Problem:** Kurze Beschreibung

**Schritte zur Reproduktion:**
1. Schritt 1
2. Schritt 2
3. Problem tritt auf

**Erwartetes Verhalten:** Was sollte passieren

**Aktuelles Verhalten:** Was passiert stattdessen

**System:**
- OS: Windows 10/11, macOS, Linux
- Browser: Chrome 118, Firefox 119, etc.
- Node.js Version: (aus `node --version`)

**Zusätzliche Informationen:** Screenshots, Logs, etc.
```

## 💡 Feature Requests

Verwenden Sie GitHub Issues mit dem "enhancement" Label:

**Beschreiben Sie:**
- 🎯 Das gewünschte Feature
- 🤔 Warum es nützlich wäre
- 📋 Mögliche Implementierung
- 🎨 UI/UX Überlegungen

## 🔧 Code Beiträge

### Workflow

1. **Issue erstellen** (für größere Änderungen)
2. **Branch erstellen**
```bash
git checkout -b feature/ihr-feature-name
# oder
git checkout -b fix/bug-beschreibung
```

3. **Änderungen vornehmen**
4. **Tests durchführen**
```bash
npm run build  # Prüft TypeScript & Build
npm run dev    # Funktionstest
```

5. **Commit mit klarer Nachricht**
```bash
git commit -m "feat: Neue Suchfilter-Funktion hinzugefügt"
# oder
git commit -m "fix: Zeichensatz-Erkennung für seltene Encodings"
```

6. **Push und Pull Request**
```bash
git push origin feature/ihr-feature-name
```

### Code Style

- **TypeScript** für Type Safety
- **React Hooks** statt Class Components
- **Funktionale Komponenten**
- **Klare Variablennamen** (deutsch oder englisch konsistent)
- **Kommentare** für komplexe Logik
- **Error Handling** für alle async Operationen

### Commit Nachrichten

Verwenden Sie [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - Neue Features
- `fix:` - Bug Fixes  
- `docs:` - Dokumentation
- `style:` - Code Formatting
- `refactor:` - Code Umstrukturierung
- `test:` - Tests hinzufügen
- `chore:` - Build/Config Änderungen

Beispiele:
```
feat: ZIP-Archive Verschachtelung unterstützen
fix: Zeichensatz-Erkennung für XML-Header
docs: Endbenutzer-Anleitung erweitern
style: TypeScript Warnings beheben
```

## 📝 Dokumentation

### Arten der Dokumentation

- **README.md** - Hauptdokumentation für Entwickler
- **README-ENDBENUTZER.md** - Einfache Anleitung
- **Code-Kommentare** - Inline Erklärungen
- **CHANGELOG.md** - Versionshistorie

### Dokumentations-Prinzipien

- 🎯 **Benutzer-zentriert** - Was braucht der Benutzer?
- 📝 **Klar und einfach** - Keine Fachbegriffe ohne Erklärung
- 🔄 **Aktuell halten** - Bei Code-Änderungen mitpflegen
- 🌍 **Deutsch UND Englisch** - Internationale Zugänglichkeit

## 🎨 UI/UX Verbesserungen

### Design-Prinzipien

- 🎯 **Benutzerfreundlichkeit** - Einfach für Nicht-Techniker
- 📱 **Responsive** - Funktioniert auf allen Bildschirmgrößen
- 🎨 **Konsistent** - Einheitliches Design
- ♿ **Accessibility** - Für alle Benutzer zugänglich
- ⚡ **Performance** - Schnell und reaktionsschnell

### Vorschläge willkommen für:

- 🖼️ Icons und Grafiken
- 🎨 Farbschemas und Themes
- 📱 Mobile Optimierungen
- ♿ Barrierefreiheit
- 🌍 Internationalisierung

## 🧪 Testing

### Manuelle Tests

Bitte testen Sie vor dem Pull Request:

1. **Verschiedene Browser** (Chrome, Firefox, Edge)
2. **Verschiedene Dateitypen** (XML, ZIP)
3. **Verschiedene Encodings** (UTF-8, Windows-1252)
4. **Große Dateien** (Performance Test)
5. **Fehlerbehandlung** (Ungültige Dateien, Netzwerkfehler)

### Test-Checkliste

- [ ] App startet korrekt
- [ ] Suchfunktion arbeitet
- [ ] Zip-Download funktioniert
- [ ] Fehlerbehandlung greift
- [ ] UI ist responsive
- [ ] Keine JavaScript-Fehler in Console

## 🤝 Pull Request Prozess

1. **Beschreibung** - Was ändert der PR?
2. **Testing** - Wie wurde getestet?
3. **Screenshots** - Bei UI-Änderungen
4. **Breaking Changes** - Wenn vorhanden
5. **Verlinkung** - Zu verwandten Issues

**PR Template:**
```
## Änderungen
- Kurze Liste der Änderungen

## Art der Änderung
- [ ] Bug Fix
- [ ] Neues Feature  
- [ ] Breaking Change
- [ ] Dokumentation

## Testing
- [ ] Lokale Tests bestanden
- [ ] Manuelle Tests durchgeführt
- [ ] Verschiedene Browser getestet

## Screenshots
(Falls UI-Änderungen)

## Weitere Informationen
Zusätzliche Kontext-Informationen
```

## 📞 Kontakt

Bei Fragen können Sie:

- 💬 **GitHub Issues** für öffentliche Diskussionen
- 📧 **Email** für private Anfragen
- 💡 **Discussions** für Ideen und Feedback

## 🙏 Danke!

Jeder Beitrag, egal wie klein, hilft das Projekt zu verbessern! 

**Besonders hilfreich:**
- 🐛 Bug Reports von echten Benutzern
- 💡 Verbesserungsvorschläge
- 📝 Dokumentations-Updates
- 🌍 Übersetzungen
- ⭐ GitHub Stars (hilft anderen das Projekt zu finden)

Vielen Dank, dass Sie zur Produktkatalog Suche beitragen! 🚀