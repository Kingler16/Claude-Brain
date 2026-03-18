Analysiere das aktuelle Projekt und extrahiere relevantes Wissen für das Claude Brain.

## Anweisungen

1. Verschaffe dir einen Überblick über das Projekt:
   - Lies README.md, CLAUDE.md, AGENTS.md falls vorhanden
   - Lies package.json, pyproject.toml, Cargo.toml o.ä. für den Tech-Stack
   - Schau dir die Verzeichnisstruktur an (oberste 2-3 Ebenen)
   - Lies die letzten 30 Git-Commits für Entscheidungshistorie (`git log --oneline -30`)
   - Schau in docs/ oder .context/ falls vorhanden

2. Extrahiere NUR Wissen das folgende Kriterien erfüllt:
   - **Nicht-offensichtliche Entscheidungen**: Warum wurde Technologie X gewählt? Warum diese Architektur?
   - **Projekt-spezifische Eigenheiten**: Workarounds, bekannte Probleme, ungewöhnliche Patterns
   - **Workflow-Wissen**: Build-Befehle die nicht standard sind, Deployment-Besonderheiten
   - **User-Präferenzen**: Code-Style-Entscheidungen die vom Standard abweichen
   - **Domänenwissen**: Fachbegriffe, Business-Logik die nicht aus dem Code ersichtlich ist

3. Extrahiere NICHT:
   - Was aus dem Code direkt ersichtlich ist ("Projekt nutzt React" wenn package.json da ist)
   - Standard-Konventionen der verwendeten Sprache/Frameworks
   - Datei-für-Datei-Beschreibungen
   - API-Dokumentation (gehört in Docs, nicht ins Brain)
   - Triviale Git-Commits ("fix typo", "update deps")

4. Schreibe die extrahierten Informationen an das Ende von `~/.claude/brain/raw.md`:

```
## Projekt-Import YYYY-MM-DD (Projekt: [Projektname])
- [Erkenntnis 1]
- [Erkenntnis 2]
- ...
```

5. Falls das Projekt wenig Brain-relevantes Wissen enthält, sage das ehrlich. Ein Standardprojekt ohne besondere Entscheidungen muss nicht erzwungen ins Brain.

6. Berichte was extrahiert wurde und aus welchen Quellen (README, Git-History, Code-Analyse, etc.).
