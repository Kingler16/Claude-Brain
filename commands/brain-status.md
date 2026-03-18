Zeige den aktuellen Status des Claude Brain.

## Anweisungen

1. Prüfe ob `~/.claude/brain/` existiert. Falls nicht: "Brain ist nicht installiert. Nutze install.sh."

2. Lies `~/.claude/brain/raw.md` und zähle:
   - Anzahl gesammelter Sessions (Abschnitte die mit `## Session` beginnen)
   - Datum der letzten Session (letzter `## Session YYYY-MM-DD` Eintrag)
   - Gesamtzahl der Einträge (Zeilen die mit `- ` beginnen)

3. Prüfe `~/.claude/brain/hub.md`:
   - Enthält es echten Inhalt oder nur den Platzhalter?
   - Falls gebaut: Wie viele Kategorien sind gelistet?

4. Zähle die Brain-Knoten:
   - Alle `.md` Dateien in Unterverzeichnissen von `~/.claude/brain/` (ohne raw.md, raw-archive.md, hub.md)
   - Gruppiert nach Kategorie (Verzeichnis)

5. Prüfe ob `~/.claude/brain/raw-archive.md` existiert und wie viele archivierte Sessions es gibt.

6. Gib eine kompakte Übersicht aus:

```
=== Brain Status ===

Raw-Daten: X Sessions gesammelt, Y Einträge
Letzter Collect: YYYY-MM-DD
Brain: [Nicht gebaut / Gebaut mit N Kategorien, M Knoten]
Archiv: Z verarbeitete Sessions

[Empfehlung: Genug Daten für /build-brain! / Sammle noch ein paar Sessions.]
```

7. Empfehlung:
   - Wenn >3 Sessions in raw.md und Brain nicht gebaut: "Genug Daten für /build-brain!"
   - Wenn >5 neue Sessions seit letztem Build: "Zeit für ein Brain-Update mit /build-brain"
   - Wenn 0 Sessions: "Starte mit /brain-collect in einer beliebigen Session"
