---
name: baku
description: Drive Blender 5.3 through Baku (the `ba` CLI) - open a .blend once in a named session, edit it with bpy-style JavaScript in one script per round, save, render stills, contact sheets and frame ranges encoded to MP4, and judge the images. Use for any scene build, edit, animation, render or asset work done through ba.
allowed-tools: Bash(ba:*)
---

# Baku

Baku keeps one warm headless Blender 5.3 per named session, scripted in Psychoscript (bpy-style JavaScript, no Python).

Install: the `baku-bin` AUR package, which also ships the workflow skill at `/usr/lib/baku/skills/baku/`.

## Start here

This file is a discovery stub, not the usage guide. Before running any `ba` command, read the skill that ships with the installed package:

- `/usr/lib/baku/skills/baku/SKILL.md`: the loop (open once, read once, one script per round, render the range, stop), sessions, script budgets and rollback, renders
- `/usr/lib/baku/skills/baku/references/js.md`: the bpy-to-JS differences
- `/usr/lib/baku/skills/baku/references/scene.md` and `animation.md`: scene and animation work

The package serves skill content that matches the installed version. This stub cannot change between releases, which is why it only points at that folder. `ba --help` lists every command with its parameters; `ba describe <command>` prints one in full.

If that folder does not exist, ask the user to install `baku-bin` before continuing — do not improvise the CLI surface.

## Agents

`ba mcp` is an MCP server that exposes every command as a tool (`script_run`, `render_frame`, `session_open`, …) and attaches renders to the reply.

## GPU sessions on this machine

The NVIDIA eGPU drops without locked memory clocks, and `run-with-locked-egpu-clocks` locks them for one command only, while the Baku daemon outlives every `ba` call. When that wrapper exists, run the whole session as one script under it: open or reset, scripts, renders, then `session.shutdown`, all inside `run-with-locked-egpu-clocks bash run.sh`. Check `session.info` → `gpu` for the device the daemon picked, and end every session with `session.shutdown` so no daemon keeps GPU memory.
