import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFile, writeFile, readdir, mkdir, stat } from "fs/promises";
import { join } from "path";
import { homedir } from "os";

const BRAIN_DIR = join(homedir(), ".claude", "brain");

async function ensureBrainDir() {
  try {
    await mkdir(BRAIN_DIR, { recursive: true });
  } catch {}
}

async function fileExists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function readBrainFile(relativePath) {
  const fullPath = join(BRAIN_DIR, relativePath);
  if (await fileExists(fullPath)) {
    return await readFile(fullPath, "utf-8");
  }
  return null;
}

async function writeBrainFile(relativePath, content) {
  const fullPath = join(BRAIN_DIR, relativePath);
  const dir = fullPath.substring(0, fullPath.lastIndexOf("/"));
  await mkdir(dir, { recursive: true });
  await writeFile(fullPath, content, "utf-8");
}

async function listBrainFiles(dir = "") {
  const fullPath = join(BRAIN_DIR, dir);
  if (!(await fileExists(fullPath))) return [];
  const entries = await readdir(fullPath, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relativePath = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await listBrainFiles(relativePath)));
    } else {
      files.push(relativePath);
    }
  }
  return files;
}

const server = new McpServer({
  name: "claude-brain",
  version: "0.1.0",
});

// Tool: Read the brain hub
server.tool("brain_read_hub", "Read the Claude Brain hub to see available categories and nodes", {}, async () => {
  await ensureBrainDir();
  const hub = await readBrainFile("hub.md");
  if (!hub || hub.includes("Noch kein Brain gebaut")) {
    return {
      content: [
        {
          type: "text",
          text: "Das Brain ist noch nicht gebaut. Nutze brain_collect um Daten zu sammeln, dann brain_build um das Netz zu erstellen.",
        },
      ],
    };
  }
  return { content: [{ type: "text", text: hub }] };
});

// Tool: Read a specific brain node
server.tool(
  "brain_read_node",
  "Read a specific node from the Claude Brain (e.g. 'technik/deep-learning.md' or 'profil/_index.md')",
  { path: z.string().describe("Relative path to the node file within the brain directory") },
  async ({ path }) => {
    const content = await readBrainFile(path);
    if (!content) {
      return { content: [{ type: "text", text: `Node nicht gefunden: ${path}` }] };
    }
    return { content: [{ type: "text", text: content }] };
  }
);

// Tool: Collect knowledge into raw.md
server.tool(
  "brain_collect",
  "Append collected knowledge to the brain's raw data file. Use this to save insights, preferences, corrections and non-obvious decisions from the current conversation.",
  {
    project: z.string().describe("Project name or context for this session"),
    entries: z
      .array(z.string())
      .describe("List of knowledge entries to save. Each should be a concise, specific insight."),
  },
  async ({ project, entries }) => {
    await ensureBrainDir();
    const rawPath = join(BRAIN_DIR, "raw.md");

    let existing = "";
    if (await fileExists(rawPath)) {
      existing = await readFile(rawPath, "utf-8");
    } else {
      existing = "# Brain Raw Data\n\n<!-- Gesammelt via brain_collect -->\n";
    }

    const date = new Date().toISOString().split("T")[0];
    const newSection = `\n## Session ${date} (Projekt: ${project})\n${entries.map((e) => `- ${e}`).join("\n")}\n`;

    await writeFile(rawPath, existing + newSection, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `${entries.length} Einträge gesammelt für Projekt "${project}":\n${entries.map((e) => `- ${e}`).join("\n")}`,
        },
      ],
    };
  }
);

// Tool: Read raw data
server.tool("brain_read_raw", "Read the collected raw data that hasn't been processed into the brain yet", {}, async () => {
  await ensureBrainDir();
  const raw = await readBrainFile("raw.md");
  if (!raw) {
    return { content: [{ type: "text", text: "Noch keine Rohdaten gesammelt. Nutze brain_collect." }] };
  }
  return { content: [{ type: "text", text: raw }] };
});

// Tool: Write/update a brain node
server.tool(
  "brain_write_node",
  "Create or update a node in the Claude Brain. Used by build-brain to create the knowledge network.",
  {
    path: z.string().describe("Relative path for the node (e.g. 'technik/deep-learning.md')"),
    content: z.string().describe("Full markdown content of the node"),
  },
  async ({ path, content }) => {
    await writeBrainFile(path, content);
    return { content: [{ type: "text", text: `Node geschrieben: ${path}` }] };
  }
);

// Tool: Brain status
server.tool("brain_status", "Get status overview of the Claude Brain: raw entries, build state, node count", {}, async () => {
  await ensureBrainDir();

  // Count raw sessions
  const raw = await readBrainFile("raw.md");
  let rawSessions = 0;
  let rawEntries = 0;
  let lastCollect = "nie";
  if (raw) {
    const sessionMatches = raw.match(/^## Session .+/gm);
    rawSessions = sessionMatches ? sessionMatches.length : 0;
    const entryMatches = raw.match(/^- .+/gm);
    rawEntries = entryMatches ? entryMatches.length : 0;
    if (sessionMatches && sessionMatches.length > 0) {
      const dateMatch = sessionMatches[sessionMatches.length - 1].match(/\d{4}-\d{2}-\d{2}/);
      if (dateMatch) lastCollect = dateMatch[0];
    }
  }

  // Check if brain is built
  const hub = await readBrainFile("hub.md");
  const brainBuilt = hub && !hub.includes("Noch kein Brain gebaut");

  // Count nodes
  const allFiles = await listBrainFiles();
  const nodeFiles = allFiles.filter(
    (f) => f !== "raw.md" && f !== "raw-archive.md" && f !== "hub.md" && !f.startsWith(".")
  );
  const categories = new Set(nodeFiles.filter((f) => f.includes("/")).map((f) => f.split("/")[0]));

  // Check archive
  const archive = await readBrainFile("raw-archive.md");
  let archivedSessions = 0;
  if (archive) {
    const archiveMatches = archive.match(/^## Session .+/gm);
    archivedSessions = archiveMatches ? archiveMatches.length : 0;
  }

  // Build recommendation
  let recommendation = "";
  if (rawSessions === 0 && !brainBuilt) {
    recommendation = "Starte mit brain_collect in einer beliebigen Session.";
  } else if (rawSessions >= 3 && !brainBuilt) {
    recommendation = "Genug Daten fuer brain_build!";
  } else if (rawSessions >= 5 && brainBuilt) {
    recommendation = "Zeit fuer ein Brain-Update mit brain_build.";
  } else if (rawSessions > 0) {
    recommendation = `Noch ${3 - rawSessions} Sessions bis brain_build empfohlen wird.`;
  } else {
    recommendation = "Brain ist aktuell. Weiter sammeln mit brain_collect.";
  }

  const status = `=== Brain Status ===

Raw-Daten: ${rawSessions} Sessions gesammelt, ${rawEntries} Eintraege
Letzter Collect: ${lastCollect}
Brain: ${brainBuilt ? `Gebaut mit ${categories.size} Kategorien, ${nodeFiles.length} Knoten` : "Nicht gebaut"}
Archiv: ${archivedSessions} verarbeitete Sessions

${recommendation}`;

  return { content: [{ type: "text", text: status }] };
});

// Tool: Search the brain
server.tool(
  "brain_search",
  "Search all brain nodes for a specific topic or keyword",
  { query: z.string().describe("Search term or topic to find in the brain") },
  async ({ query }) => {
    await ensureBrainDir();
    const allFiles = await listBrainFiles();
    const searchFiles = allFiles.filter(
      (f) => f !== "raw.md" && f !== "raw-archive.md" && f.endsWith(".md")
    );

    if (searchFiles.length === 0) {
      return {
        content: [{ type: "text", text: "Brain ist noch nicht gebaut. Nutze brain_collect und brain_build." }],
      };
    }

    const queryLower = query.toLowerCase();
    const results = [];

    for (const file of searchFiles) {
      const content = await readBrainFile(file);
      if (!content) continue;

      const lines = content.split("\n");
      const matchingLines = [];

      for (let i = 0; i < lines.length; i++) {
        if (lines[i].toLowerCase().includes(queryLower)) {
          matchingLines.push(lines[i].trim());
        }
      }

      // Also check filename
      const filenameMatch = file.toLowerCase().includes(queryLower);

      if (matchingLines.length > 0 || filenameMatch) {
        results.push({
          file,
          matches: matchingLines.slice(0, 5), // Max 5 matches per file
          filenameMatch,
        });
      }
    }

    if (results.length === 0) {
      return {
        content: [{ type: "text", text: `Kein Wissen zu "${query}" im Brain gefunden.` }],
      };
    }

    let output = `=== Brain-Suche: "${query}" ===\n\n`;
    for (const r of results) {
      output += `[${r.file}]${r.filenameMatch ? " (Dateiname-Treffer)" : ""}\n`;
      for (const m of r.matches) {
        output += `  ${m}\n`;
      }
      output += "\n";
    }

    return { content: [{ type: "text", text: output }] };
  }
);

// Tool: Archive raw data
server.tool(
  "brain_archive_raw",
  "Move processed raw data to archive after a brain build. Resets raw.md for new collections.",
  {},
  async () => {
    await ensureBrainDir();
    const rawPath = join(BRAIN_DIR, "raw.md");
    const archivePath = join(BRAIN_DIR, "raw-archive.md");

    const raw = await readBrainFile("raw.md");
    if (!raw || !raw.match(/^## Session/m)) {
      return { content: [{ type: "text", text: "Keine Raw-Daten zum Archivieren." }] };
    }

    // Append to archive
    let archive = "";
    if (await fileExists(archivePath)) {
      archive = await readFile(archivePath, "utf-8");
    } else {
      archive = "# Brain Raw Archive\n\n<!-- Verarbeitete Session-Daten -->\n";
    }
    archive += "\n" + raw.replace(/^# Brain Raw Data\n+<!-- .+ -->\n*/m, "");
    await writeFile(archivePath, archive, "utf-8");

    // Reset raw.md
    await writeFile(rawPath, "# Brain Raw Data\n\n<!-- Gesammelt via brain_collect -->\n", "utf-8");

    const sessionCount = (raw.match(/^## Session/gm) || []).length;
    return {
      content: [{ type: "text", text: `${sessionCount} Sessions archiviert. raw.md ist jetzt leer fuer neue Sammlungen.` }],
    };
  }
);

// Tool: List all brain files
server.tool("brain_list", "List all files in the Claude Brain", {}, async () => {
  await ensureBrainDir();
  const files = await listBrainFiles();
  if (files.length === 0) {
    return { content: [{ type: "text", text: "Brain ist leer." }] };
  }
  return { content: [{ type: "text", text: `Brain-Dateien:\n${files.map((f) => `- ${f}`).join("\n")}` }] };
});

// Start server
const transport = new StdioServerTransport();
await server.connect(transport);
