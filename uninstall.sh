#!/bin/bash
# Claude Brain - Uninstall Script
# Entfernt Claude Brain Commands, CLAUDE.md-Abschnitt und Hook

BRAIN_DIR="$HOME/.claude/brain"
COMMANDS_DIR="$HOME/.claude/commands"
CLAUDE_MD="$HOME/.claude/CLAUDE.md"
SETTINGS="$HOME/.claude/settings.json"

echo "=== Claude Brain Deinstallation ==="
echo ""

# Commands entfernen
for cmd in brain-collect build-brain brain-status brain-search brain-import; do
    if [ -f "$COMMANDS_DIR/$cmd.md" ]; then
        rm "$COMMANDS_DIR/$cmd.md"
        echo "[-] /$cmd Command entfernt"
    fi
done

# Brain-Abschnitt aus CLAUDE.md entfernen
if [ -f "$CLAUDE_MD" ] && grep -q "## Claude Brain" "$CLAUDE_MD"; then
    # Entferne alles von "## Claude Brain" bis zum nächsten "## " oder Dateiende
    python3 << 'PYEOF'
import re, os

claude_md = os.path.expanduser("~/.claude/CLAUDE.md")
with open(claude_md, "r") as f:
    content = f.read()

# Entferne den Brain-Abschnitt (von ## Claude Brain bis zum nächsten ## oder Dateiende)
content = re.sub(r'\n## Claude Brain\n.*?(?=\n## |\Z)', '', content, flags=re.DOTALL)
content = content.rstrip() + '\n'

with open(claude_md, "w") as f:
    f.write(content)
PYEOF
    echo "[-] Brain-Abschnitt aus CLAUDE.md entfernt"
fi

# Stop-Hook aus settings.json entfernen
if [ -f "$SETTINGS" ]; then
    if python3 -c "import json; d=json.load(open('$SETTINGS')); assert 'Stop' in d.get('hooks',{})" 2>/dev/null; then
        python3 << 'PYEOF'
import json, os

settings_path = os.path.expanduser("~/.claude/settings.json")
with open(settings_path, "r") as f:
    settings = json.load(f)

if "hooks" in settings and "Stop" in settings["hooks"]:
    del settings["hooks"]["Stop"]
    if not settings["hooks"]:
        del settings["hooks"]

with open(settings_path, "w") as f:
    json.dump(settings, f, indent=2, ensure_ascii=False)
PYEOF
        echo "[-] Stop-Hook aus settings.json entfernt"
    fi
fi

echo ""

# Brain-Daten optional löschen
if [ -d "$BRAIN_DIR" ]; then
    echo "Das Brain-Verzeichnis ($BRAIN_DIR) enthält deine gesammelten Daten."
    read -p "Brain-Daten löschen? (j/N): " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Jj]$ ]]; then
        rm -rf "$BRAIN_DIR"
        echo "[-] Brain-Daten gelöscht"
    else
        echo "[=] Brain-Daten beibehalten"
    fi
fi

echo ""
echo "=== Deinstallation abgeschlossen ==="
