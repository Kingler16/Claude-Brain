Durchsuche das Claude Brain nach einem bestimmten Thema oder Begriff.

Der Suchbegriff ist: $ARGUMENTS

## Anweisungen

1. Falls kein Suchbegriff angegeben wurde ($ARGUMENTS ist leer), frage den User wonach er suchen möchte.

2. Durchsuche alle `.md` Dateien im Claude Brain (`~/.claude/brain/`):
   - Alle Kategorie-Verzeichnisse und deren Knoten
   - hub.md und _index.md Dateien
   - NICHT raw.md und raw-archive.md (das sind Rohdaten, kein fertiges Wissen)

3. Suche nach dem Begriff in:
   - Dateinamen
   - Überschriften
   - Inhalt der Knoten
   - Links und Querverbindungen

4. Zeige die Treffer kompakt:
   ```
   === Brain-Suche: "[Suchbegriff]" ===

   [Kategorie/datei.md]
   - Relevante Zeile oder Abschnitt
   - Links: → [verwandter/knoten]

   [Kategorie/andere-datei.md]
   - Relevante Zeile
   ```

5. Falls keine Treffer: "Kein Wissen zu '[Suchbegriff]' im Brain gefunden."

6. Falls das Brain noch nicht gebaut ist: "Brain ist noch nicht gebaut. Nutze erst /brain-collect und dann /build-brain."
