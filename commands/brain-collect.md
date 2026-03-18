Analysiere die aktuelle Session und extrahiere relevantes Wissen für das Claude Brain.

## Anweisungen

1. Gehe die bisherige Konversation dieser Session durch.

2. Extrahiere NUR Informationen die folgende Kriterien erfüllen:
   - User-Korrekturen oder Feedback ("nicht so, sondern so...")
   - Explizit geäußerte Präferenzen ("ich bevorzuge...", "verwende lieber...")
   - Nicht-offensichtliche Entscheidungen und deren Gründe
   - Wissen das dir fehlte und die Aufgabe einfacher gemacht hätte (Back-Check)
   - Informationen über den User (Rolle, Expertise, Arbeitsweise)

3. Sammle NICHT:
   - Code-Dokumentation oder Standard-Konventionen (Claude kennt die)
   - Temporäre, nur für diese Session relevante Infos
   - Alles was aus Code, Docs oder Dateien ableitbar ist
   - Selbstverständlichkeiten oder allgemeine Best Practices

4. Schreibe die extrahierten Informationen an das Ende von `~/.claude/brain/raw.md` im folgenden Format:

```
## Session YYYY-MM-DD (Projekt: [Projektname oder Kontext])
- [Erkenntnis 1]
- [Erkenntnis 2]
- ...
```

5. Falls nichts Relevantes in dieser Session passiert ist, sage das ehrlich statt Füll-Informationen zu sammeln.

6. Bestätige kurz was gesammelt wurde (oder dass nichts gesammelt wurde).
