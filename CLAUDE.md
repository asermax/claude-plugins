# CLAUDE.md

This file guides Claude Code when it works in this repository.

## Repository overview

A personal marketplace of Claude Code plugins. Each top-level folder is one plugin.

- `.claude-plugin/marketplace.json`: the marketplace manifest, its version and the plugin list. It also lists `annai`, installed from GitHub (`asermax/annai`), and `openspec`, which has no folder in this repo.
- `.claude/skills/`: skills for maintaining the marketplace, available inside this repo and shipped with no plugin.
- `<plugin>/`: one plugin, with `.claude-plugin/plugin.json` and any of `skills/`, `commands/`, `agents/`, `hooks/`, `.mcp.json` and `README.md`.
- `README.md`: the user-facing overview of the marketplace.

## Repo-level skills

- **sync-upstream** (`.claude/skills/sync-upstream/SKILL.md`): pulls the upstream clones under `~/workspace/random/` and merges their changes into the plugins that track them, keeping the local customizations, once the user approves.
- **sync-with-filadd** (`.claude/skills/sync-with-filadd/SKILL.md`): syncs mahou with the Filadd marketplace's `experimental-dev` plugin in both directions, rewriting each item for the side it lands on. It commits nothing on either side.
- **commit** (`.claude/skills/commit/SKILL.md`): creates conventional commits and bumps the version of the marketplace and of each affected plugin's `plugin.json`.

## Plugin architecture

- `.claude-plugin/plugin.json`: `name`, `version` (semver, bumped per plugin), `description`, `author`.
- `skills/<name>/SKILL.md`: a skill. Frontmatter carries `name` and `description`, plus `allowed-tools`, `disable-model-invocation` or `user-invocable` where needed; `references/` and `scripts/` sit beside it. A reference to another skill uses its plugin's prefix, such as `superpowers:mermaid`.
- `commands/<name>.md`: a slash command, with frontmatter `description` and optional `argument-hint` or `args`, then the full prompt.
- `agents/<name>.md`: a subagent, with frontmatter `name`, `description`, `tools` and `model`.
- `hooks/hooks.json`: hook configuration, with the hook scripts beside it. superpowers and lesserpowers each ship `hooks/auto-approve.sh`, which approves their own skill invocations and bash commands under their own paths.
- `.mcp.json`: MCP servers the plugin starts.

A **discovery stub** is a skill whose plugin file only points at the guide an installed CLI ships, so its content always matches the installed version: `agent-browser` (`agent-browser skills get <name>`), `baku` (the skill inside the `baku-bin` package) and `tear` (`tear skill`) in superpowers, and `hunk-review` (`hunk skill path`) in lesserpowers. Only agent-browser's stub has an upstream to sync.

## Plugins

### aur

Skills that bump an AUR package's version and scaffold new AUR packages. See `aur/README.md` and `aur/skills/`. No upstream.

### superpowers

The most-used skills: browser automation, documentation lookup, diagrams, writing, terminal orchestration, Blender and tear tests, plus the situation-state and code-directive commands. See `superpowers/README.md`, `superpowers/skills/`, `superpowers/commands/` and `superpowers/agents/`.

- sync-upstream syncs `agent-browser` from `~/workspace/random/agent-browser`, `bro` and `herdr` from `~/workspace/random/dmmulroy-skills`, and `unslop` from `~/workspace/random/cursor-plugins`. The other skills have no upstream.
- The local customizations (namespace prefixes, the verbatim copies, unslop's local rules, method and frontmatter) are listed in `.claude/skills/sync-upstream/SKILL.md`, under "Plugin-side customizations" and Types 5 to 7.
- On sync, drop the `hidden: true` line from upstream agent-browser's frontmatter: neither Claude Code nor pi reads it.
- unslop's rules also live in the Filadd marketplace's `plugins/docs/skills/unslop/SKILL.md` and its method in `plugins/docs/skills/unslop-pass/SKILL.md`; change both sides together.
- `mermaid`, `show-markdown`, mahou's `telepathy` and the canvas `mermaid` shape all render with pele, so a change to how mermaid renders touches all four.

### lesserpowers

Secondary skills and the evolve commands, split out of superpowers. The two plugins never reference each other. See `lesserpowers/README.md`, `lesserpowers/skills/` and `lesserpowers/commands/`. sync-upstream syncs `systematic-debugging` from `~/workspace/random/superpowers` and the evolve commands from `~/workspace/random/agentic-evolve`.

### haft

FPF (First Principles Framework) decision-engineering skills plus haft's MCP server, which a SessionStart hook builds into `haft/bin/haft` on first use. See `haft/README.md` and `haft/skills/`. sync-upstream mirrors the skill catalog and `haft/context/PRINCIPLES.md` from `~/workspace/random/quint-code`.

### beads

A SessionStart hook injects the `bd` issue-tracker guide, `beads/hooks/BEADS.md`, into every session; the plugin has no skills. See `beads/README.md`. No upstream.

### memu

Long-term memory through the memU cloud API: a SessionEnd hook memorizes each session and the `recall-memory` skill retrieves from it. It needs `MEMU_API_KEY`. See `memu/README.md` and `memu/skills/`. No upstream.

### zenku

Working through poorly understood problems from an Obsidian vault the project owns: journeys settle what to build, raids build it. The plugin owns the process and the project owns the structure, so only `zenku/skills/init/seeds/` carries template bodies. See `zenku/README.md` and `zenku/skills/`. No upstream.

### mahou

Single-job software engineering skills where the human makes every decision and the agent executes, from exploration through design, implementation, review and landing. See `mahou/README.md` and `mahou/skills/`. Its subagents are skills named `<name>-agent` that a general-purpose subagent loads; the plugin defines no agents. It depends on `superpowers:unslop` and `superpowers:mermaid`. No upstream: it started from Filadd's `experimental-dev` plugin, and sync-with-filadd moves changes between the two.

### kanshi

A live dashboard of the agent's tool calls: HTTP hooks post each event to a local server on port 3838 and a browser page shows the feed. `/kanshi:start-dashboard` starts it. See `kanshi/README.md` and `kanshi/skills/`. No upstream.

### katachi

A spec-driven development framework: a project vision split into deltas, each taken through spec, design, plan, implementation, reconciliation and landing, with retrofit skills for existing code and reviewer agents. See `katachi/README.md`, `katachi/skills/` and `katachi/agents/`. No upstream.

## Development patterns

- Add a skill as `<plugin>/skills/<name>/SKILL.md` and a command as `<plugin>/commands/<name>.md`. Write each one self-contained: the steps, the error cases and examples.
- Read the whole context (all commits, all files) before acting.
- Propose and wait for approval before a destructive or outward-facing action, such as a merge, a release or a push.
- Call `gh` directly for GitHub operations.
- Test a plugin locally with `/plugin marketplace add local ~/workspace/asermax/claude-plugins` and `/plugin install <plugin-name>`, or `/plugin install ~/workspace/asermax/claude-plugins/<plugin-name>`.

## Repository conventions

- Commit through the `commit` skill: conventional commits, each plugin versioned on its own in its `plugin.json`, the marketplace versioned in `marketplace.json`.
- The repo has no root `package.json` and no build, test or lint commands. A few skills bundle their own scripts, such as mahou's canvas app and kanshi's server.
