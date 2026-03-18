Baue oder aktualisiere das Claude Brain basierend auf den gesammelten Rohdaten.

## Anweisungen

1. Lies `~/.claude/brain/raw.md` vollständig.

2. Falls das Brain noch nicht existiert (hub.md ist leer/Platzhalter):
   - Analysiere die Rohdaten und erkenne Themen-Cluster
   - Erstelle passende Kategorien – diese sollen sich AUS DEN DATEN ergeben, nicht vordefiniert sein
   - Wähle breite, stabile Überkategorien die sich am Lebensbereich/Aufgabentyp des Users orientieren
   - Erstelle für jede Kategorie ein Verzeichnis unter `~/.claude/brain/`

3. Falls das Brain bereits existiert:
   - Lies den bestehenden `hub.md` und die existierenden Knoten
   - Prüfe ob neue Kategorien nötig sind oder bestehende erweitert werden müssen
   - Prüfe ob Kategorien zusammengelegt werden sollten (zu wenig Inhalt, zu viel Overlap)
   - Erweitere und aktualisiere, statt zu überschreiben

4. Für jede Kategorie erstelle/aktualisiere:

   **_index.md** (Kategorie-Wegweiser):
   ```markdown
   # [Kategoriename]

   ## Knoten
   - dateiname.md: Kurzbeschreibung → [links/zu/verwandten/knoten]

   ## Querverbindungen
   → kategorie/knoten (warum relevant)
   ```

   **Blatt-Knoten** (einzelne Themen-Dateien):
   ```markdown
   ---
   links: [pfad/zu/verwandtem/knoten, ...]
   aktualisiert: YYYY-MM-DD
   ---

   # Thema

   - Erkenntnis 1 (Grund: ...)
   - Erkenntnis 2
   ```

5. Aktualisiere `hub.md`:
   ```markdown
   # Claude Brain Hub

   ## Kategorien
   - kategorie/ (N Knoten): Stichworte der Inhalte

   ## Letzte Änderungen
   - YYYY-MM-DD: Was sich geändert hat
   ```

6. Setze Querverbindungen (links) zwischen verwandten Knoten über Kategorie-Grenzen hinweg. Ein Knoten über Schreibstil kann auf einen Knoten über ein Projekt verweisen und umgekehrt.

7. Widersprüche auflösen: Wenn neuere Session-Daten älteren Knoten-Inhalten widersprechen, gewinnt die neuere Information. Dokumentiere die Änderung kurz.

8. Hub muss KOMPAKT bleiben (<30 Zeilen). Er ist der Einstiegspunkt den Claude in jeder Session liest.

9. Nach erfolgreichem Build:
   - Verschiebe den Inhalt von `raw.md` ans Ende von `raw-archive.md` (erstelle die Datei falls sie nicht existiert)
   - Setze `raw.md` zurück auf nur den Header: `# Brain Raw Data\n\n<!-- Gesammelt via /brain-collect aus verschiedenen Sessions -->`
   - So bleiben verarbeitete Daten als History erhalten, aber raw.md ist sauber für neue Sammlungen

10. Erstelle einen Git-Commit im Brain-Verzeichnis:
    ```bash
    git -C ~/.claude/brain add -A && git -C ~/.claude/brain commit -m "Brain update YYYY-MM-DD"
    ```
    Falls git nicht initialisiert ist, überspringe diesen Schritt.

11. Berichte am Ende was erstellt/geändert/zusammengelegt/archiviert wurde.

## Qualitätskriterien

- Jeder Knoten enthält NUR was Claude nicht selbst herausfinden kann
- Kurze, spezifische Einträge statt langer Erklärungen
- Querverbindungen nur wo sie echten Mehrwert bieten
- Kategorien breit genug dass sie stabil bleiben, spezifisch genug dass sie navigierbar sind
