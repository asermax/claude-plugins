---
name: tear
description: Add tear tests to a project and read their failures. Property-based tests check a rule for every generated input; model tests (`tear test`) drive a real app, a system of processes or a browser component through seeded sequences of actions, including concurrent rounds, to find state, concurrency and protocol bugs. Failures shrink to a minimal case and replay exactly from a tpbt1_/tpbt2_ token. Use when asked to write a property or model test, when testing parsers, data structures or stateful or concurrent code, hunting races or flaky failures, or reproducing a tear replay token.
allowed-tools: Bash(tear:*)
---

# tear

Deterministic simulation and model-based testing CLI: property tests and model tests against the real code, failures shrunk to a minimal case with a replay token.

Install: see https://github.com/anomalyco/tear.

## Start here

This file is a discovery stub, not the usage guide. Before writing, running or reading a tear test, load the guide from the CLI:

```bash
tear skill        # the full guide for the installed version: passes, picking the layer, property and model tests, reading failures, CLI essentials
```

The CLI prints the guide that matches the installed version, so this stub only points at it and never goes stale. `tear --help` and `tear <command> --help` cover the flags, and `tear doctor` checks the toolchains tear uses.
