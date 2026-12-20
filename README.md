# Claude Code Plugins

Personal collection of Claude Code plugins for development workflows. Each plugin's README lists what it ships.

## Plugins

- [`aur`](./aur/README.md): Bump AUR package versions and scaffold new AUR packages.
- [`superpowers`](./superpowers/README.md): Curated skills: browser automation, documentation lookup, diagrams, writing, terminal orchestration, Blender and tear tests.
- [`lesserpowers`](./lesserpowers/README.md): Secondary skills split out of superpowers: systematic debugging, CLAUDE.md upkeep, hunk diff review, multi-agent chat, and the evolve commands.
- [`haft`](./haft/README.md): FPF (First Principles Framework) decision-engineering skills with their MCP server.
- [`beads`](./beads/README.md): Injects the `bd` dependency-aware issue tracker guide into every session.
- [`memu`](./memu/README.md): Long-term memory across sessions through the memU cloud API.
- [`zenku`](./zenku/README.md): A way of working through poorly understood problems from an Obsidian vault the project owns.
- [`mahou`](./mahou/README.md): Single-job software engineering skills where the human makes every decision and the agent executes.
- [`kanshi`](./kanshi/README.md): A live dashboard of the agent's tool calls.
- [`katachi`](./katachi/README.md): A spec-driven development framework, from vision to landed deltas.

## Marketplace-level skills

These live in `.claude/skills/` and are available when working inside this repo; no plugin ships them.

- [`sync-upstream`](.claude/skills/sync-upstream/SKILL.md): sync the plugins that track an upstream repository, keeping the local customizations
- [`sync-with-filadd`](.claude/skills/sync-with-filadd/SKILL.md): sync mahou with the Filadd marketplace's `experimental-dev` plugin in both directions
- [`commit`](.claude/skills/commit/SKILL.md): conventional commits with semantic version bumps for the marketplace and each affected plugin

## Installation

```bash
/plugin marketplace add local ~/workspace/asermax/claude-plugins
/plugin install <plugin-name>
```

Or install one plugin directly: `/plugin install ~/workspace/asermax/claude-plugins/<plugin-name>`.
