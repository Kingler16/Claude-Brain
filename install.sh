#!/bin/bash
# Claude Brain - Installation Script
# Installiert die Claude Brain Commands und erstellt die Brain-Struktur

set -e

BRAIN_DIR="$HOME/.claude/brain"
COMMANDS_DIR="$HOME/.claude/commands"
CLAUDE_MD="$HOME/.claude/CLAUDE.md"
SETTINGS="$HOME/.claude/settings.json"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== Claude Brain Installation ==="
echo ""

# Brain-Verzeichnis erstellen
if [ ! -d "$BRAIN_DIR" ]; then
    mkdir -p "$BRAIN_DIR"
    echo "[+] Brain-Verzeichnis erstellt: $BRAIN_DIR"
else
    echo "[=] Brain-Verzeichnis existiert bereits: $BRAIN_DIR"
fi

# Git init im Brain-Verzeichnis
if [ ! -d "$BRAIN_DIR/.git" ]; then
    git -C "$BRAIN_DIR" init -q
    echo "[+] Git-Repository im Brain initialisiert"
else
    echo "[=] Git-Repository existiert bereits"
fi

# raw.md erstellen
if [ ! -f "$BRAIN_DIR/raw.md" ]; then
    cat > "$BRAIN_DIR/raw.md" << 'EOF'
# Brain Raw Data

<!-- Gesammelt via /brain-collect aus verschiedenen Sessions -->
EOF
    echo "[+] raw.md erstellt"
else
    echo "[=] raw.md existiert bereits"
fi

# hub.md erstellen
if [ ! -f "$BRAIN_DIR/hub.md" ]; then
    cat > "$BRAIN_DIR/hub.md" << 'EOF'
# Claude Brain Hub

<!-- Wird automatisch von /build-brain generiert und aktualisiert -->
<!-- Noch kein Brain gebaut. Nutze /brain-collect um Daten zu sammeln, dann /build-brain -->
EOF
    echo "[+] hub.md erstellt"
else
    echo "[=] hub.md existiert bereits"
fi

# Initial git commit
cd "$BRAIN_DIR"
git add -A 2>/dev/null
git diff --cached --quiet 2>/dev/null || git commit -q -m "Initial brain setup"
cd - > /dev/null
echo "[+] Initialer Git-Commit erstellt"

# Commands-Verzeichnis erstellen
mkdir -p "$COMMANDS_DIR"

# Commands kopieren
cp "$SCRIPT_DIR/commands/brain-collect.md" "$COMMANDS_DIR/brain-collect.md"
echo "[+] /brain-collect Command installiert"

cp "$SCRIPT_DIR/commands/build-brain.md" "$COMMANDS_DIR/build-brain.md"
echo "[+] /build-brain Command installiert"

cp "$SCRIPT_DIR/commands/brain-status.md" "$COMMANDS_DIR/brain-status.md"
echo "[+] /brain-status Command installiert"

cp "$SCRIPT_DIR/commands/brain-search.md" "$COMMANDS_DIR/brain-search.md"
echo "[+] /brain-search Command installiert"

cp "$SCRIPT_DIR/commands/brain-import.md" "$COMMANDS_DIR/brain-import.md"
echo "[+] /brain-import Command installiert"

# CLAUDE.md erstellen falls nicht vorhanden
if [ ! -f "$CLAUDE_MD" ]; then
    echo "# Globale Claude Code Einstellungen" > "$CLAUDE_MD"
    echo "" >> "$CLAUDE_MD"
fi

# CLAUDE.md Brain-Abschnitt hinzufügen
BRAIN_MARKER="## Claude Brain"
if grep -q "$BRAIN_MARKER" "$CLAUDE_MD" 2>/dev/null; then
    echo "[=] CLAUDE.md enthält bereits Brain-Abschnitt"
else
    cat >> "$CLAUDE_MD" << 'BRAINEOF'

## Claude Brain

Das Brain liegt unter `~/.claude/brain/`. Es ist ein vernetztes Wissenssystem mit Hub und Knoten.

### Navigation (bei relevanten Aufgaben)
1. Lies `~/.claude/brain/hub.md` um die Kategorien zu sehen
2. Wähle den passenden Ast basierend auf der Aufgabe
3. Lies den `_index.md` der Kategorie, dann die relevanten Knoten
4. Folge Links in Knoten nur wenn nötig. Max 3 Hops.

### Back-Check (nach abgeschlossenen Aufgaben)
Prüfe ob dem Brain etwas fehlt:
- Hast du eine User-Korrektur erhalten?
- Wurde eine Präferenz geäußert?
- Fehlte dir Wissen das die Aufgabe einfacher gemacht hätte?
Wenn ja: Aktualisiere den passenden Knoten direkt und passe hub.md an.

### Was ins Brain gehört / was NICHT
NUR speichern: User-Korrekturen, Präferenzen, nicht-offensichtliche Entscheidungen, fehlendes Wissen.
NICHT speichern: Code-Doku, Standard-Konventionen, temporäre Task-Infos, Selbstverständlichkeiten.
BRAINEOF
    echo "[+] Brain-Abschnitt zu CLAUDE.md hinzugefügt"
fi

# Stop-Hook für Back-Check-Reminder in settings.json einfügen
# Erstelle settings.json falls nicht vorhanden
if [ ! -f "$SETTINGS" ]; then
    echo '{}' > "$SETTINGS"
    echo "[+] settings.json erstellt"
fi

if python3 -c "import json; d=json.load(open('$SETTINGS')); assert 'Stop' in d.get('hooks',{})" 2>/dev/null; then
    echo "[=] Stop-Hook existiert bereits in settings.json"
else
    python3 << 'PYEOF'
import json, os

settings_path = os.path.expanduser("~/.claude/settings.json")
with open(settings_path, "r") as f:
    settings = json.load(f)

if "hooks" not in settings:
    settings["hooks"] = {}

settings["hooks"]["Stop"] = [
    {
        "hooks": [
            {
                "type": "prompt",
                "prompt": "Kurzer Back-Check: Hat der User in dieser Interaktion eine Korrektur, Praeferenz oder nicht-offensichtliche Entscheidung geaeussert die im Brain (~/.claude/brain/) fehlt? Falls ja, antworte 'ja' und nenne kurz was fehlt. Falls nein oder unsicher, antworte 'nein'.",
                "timeout": 10
            }
        ]
    }
]

with open(settings_path, "w") as f:
    json.dump(settings, f, indent=2, ensure_ascii=False)
PYEOF
    echo "[+] Stop-Hook für Back-Check installiert"
fi

# MCP Server Dependencies installieren
if [ -d "$SCRIPT_DIR/mcp-server" ]; then
    echo ""
    echo "MCP Server (für Claude Desktop):"
    if [ ! -d "$SCRIPT_DIR/mcp-server/node_modules" ]; then
        cd "$SCRIPT_DIR/mcp-server" && npm install --silent 2>/dev/null
        cd - > /dev/null
        echo "[+] MCP Server Dependencies installiert"
    else
        echo "[=] MCP Server Dependencies bereits vorhanden"
    fi
    echo "    Pfad: $SCRIPT_DIR/mcp-server/index.js"
    echo "    Für Claude Desktop: MCP Server in claude_desktop_config.json eintragen"
fi

echo ""
echo "=== Installation abgeschlossen ==="
echo ""
echo "Commands:"
echo "  /brain-collect  - Wissen aus der aktuellen Session sammeln"
echo "  /build-brain    - Brain-Netz aus gesammelten Daten bauen"
echo "  /brain-status   - Aktuellen Brain-Status anzeigen"
echo "  /brain-search   - Im Brain nach Themen suchen"
echo ""
echo "Workflow:"
echo "  1. Arbeite normal in beliebigen Sessions"
echo "  2. Nutze /brain-collect am Ende einer Session"
echo "  3. Wiederhole in verschiedenen Sessions"
echo "  4. Nutze /build-brain wenn genug Daten gesammelt sind"
echo "  5. Nutze /brain-status um den Fortschritt zu sehen"
