# Security Policy

## Supported Versions

Wir unterstützen die folgenden Versionen der Produktkatalog Suche mit Sicherheitsupdates:

| Version | Unterstützt          |
| ------- | -------------------- |
| 1.0.x   | :white_check_mark: |

## Reporting a Vulnerability

Wenn Sie eine Sicherheitslücke in der Produktkatalog Suche finden, nehmen Sie bitte Kontakt mit uns auf:

### Bevorzugter Kontaktweg:
- **Email**: [security@ihre-domain.com](mailto:security@ihre-domain.com)
- **Subject**: "SECURITY: Produktkatalog Suche - [Kurze Beschreibung]"

### Was Sie includieren sollten:
- Beschreibung der Sicherheitslücke
- Schritte zur Reproduktion
- Mögliche Auswirkungen
- Vorgeschlagene Lösungen (falls vorhanden)

### Was Sie erwarten können:
- **Bestätigung** innerhalb von 24 Stunden
- **Erste Einschätzung** innerhalb von 72 Stunden  
- **Zeitplan für Fix** innerhalb von 1 Woche
- **Koordinierte Veröffentlichung** nach dem Fix

## Sicherheitsbest Practices

### Für Benutzer:
- ✅ Verwenden Sie immer die neueste Version
- ✅ Laden Sie nur von offiziellen Quellen herunter
- ✅ Prüfen Sie Dateihashes bei Downloads
- ✅ Scannen Sie heruntergeladene Dateien mit Antivirus

### Für Entwickler:
- ✅ Regelmäßige Dependency-Updates
- ✅ Verwendung von `npm audit` für Vulnerabilities
- ✅ Code Reviews für alle Änderungen
- ✅ Sichere Coding Practices

## Known Security Considerations

### App-spezifische Sicherheit:
- ✅ **Offline-First**: Keine Netzwerkverbindungen erforderlich
- ✅ **Lokale Datenverarbeitung**: Keine Daten verlassen das System
- ✅ **Sandboxed**: Electron Sandbox für Desktop App
- ✅ **No Eval**: Kein dynamischer Code-Ausführung

### Potentielle Risiken:
- ⚠️ **Large File Processing**: Speicherverbrauch bei großen Dateien
- ⚠️ **Zip Bombs**: Schutz vor bösartigen ZIP-Archiven
- ⚠️ **File System Access**: Berechtigt zum Lesen von Benutzerdateien

## Verantwortungsvolle Offenlegung

Wir bitten um:
- 🤝 **Koordinierte Offenlegung** - Geben Sie uns Zeit für einen Fix
- 🔒 **Vertraulichkeit** - Keine öffentliche Diskussion vor dem Fix
- ✅ **Zusammenarbeit** - Helfen Sie uns beim Testen der Lösung

Als Dankeschön bieten wir:
- 🏆 **Anerkennung** in den Release Notes (auf Wunsch)
- 📋 **CVE-Zuweisung** bei kritischen Lücken
- 🎁 **Kleine Aufmerksamkeit** (nach Ermessen)

## Security Updates

Sicherheitsupdates werden priorisiert veröffentlicht:
- **Kritisch**: Innerhalb von 24-48 Stunden
- **Hoch**: Innerhalb von 1 Woche
- **Mittel**: Mit dem nächsten regulären Update
- **Niedrig**: Nach Bedarf

Updates werden über folgende Kanäle kommuniziert:
- GitHub Releases
- Security Advisories
- README Updates

Vielen Dank, dass Sie zur Sicherheit der Produktkatalog Suche beitragen!