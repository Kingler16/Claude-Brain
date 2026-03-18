# Claude Brain

A networked knowledge system for Claude Code and Claude Desktop. Instead of a flat memory list, Claude Brain builds a navigable web of knowledge nodes with a central hub — tailored to you, based on your actual sessions.

## How It Works

```
Collect → Build → Grow

1. Work normally in any session/project
2. Run /brain-collect to extract useful knowledge
3. Repeat across different sessions
4. Run /build-brain to create your personal knowledge network
5. Claude automatically navigates your brain in future sessions
```

The brain structure is **not predefined** — it emerges organically from your collected session data. Everyone gets a unique brain that matches their workflow.

## Installation

### Claude Code

```bash
git clone https://github.com/your-username/Claude-Brain.git
cd Claude-Brain
./install.sh
```

This will:
- Create `~/.claude/brain/` directory
- Install `/brain-collect` and `/build-brain` commands globally
- Add brain navigation instructions to your `~/.claude/CLAUDE.md`

### Claude Desktop

Add the MCP server to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "claude-brain": {
      "command": "node",
      "args": ["/path/to/Claude-Brain/mcp-server/index.js"]
    }
  }
}
```

## Usage

### `/brain-collect` — Collect knowledge from a session

Run this at the end of (or during) any session. Claude analyzes the conversation and extracts:

- Your corrections and feedback
- Preferences you expressed
- Non-obvious decisions and their reasons
- Knowledge that was missing and would have helped

Everything is appended to `~/.claude/brain/raw.md`.

### `/build-brain` — Build your knowledge network

When enough data is collected, run this to create or update your brain:

- Analyzes raw data for topic clusters
- Creates categories that fit YOUR data (not predefined)
- Builds hub + category indexes + knowledge nodes
- Sets cross-links between related nodes
- Resolves contradictions (newer info wins)

### Automatic navigation

Once built, Claude reads your brain's hub at the start of relevant tasks and navigates to the right nodes. Max 3 hops: Hub → Category Index → Node.

### Back-checks

After completing tasks, Claude checks if something was missing from the brain and updates it directly.

## Brain Structure

```
~/.claude/brain/
├── hub.md              # Central entry point (<30 lines, always loaded)
├── raw.md              # Collection document (append-only)
├── category-a/
│   ├── _index.md       # Category overview + links
│   ├── topic-1.md      # Knowledge node
│   └── topic-2.md
└── category-b/
    ├── _index.md
    └── topic-3.md
```

Categories and nodes are created by `/build-brain` based on your data. They can merge, split, or evolve over time.

## Design Principles

- **Minimal context usage** — Only load what's needed, never the whole brain
- **Golden rule** — Only store what Claude can't figure out on its own
- **Organic growth** — Structure emerges from data, not predefined
- **Cross-links** — Nodes connect across categories for associative retrieval
- **Contradiction resolution** — Newer info wins over older
- **Portability** — Works with any Claude Code setup, no dependencies

## License

MIT
