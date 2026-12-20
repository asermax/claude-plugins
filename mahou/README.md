# Mahou

Mahou is a set of small software-engineering skills, each with one job. The user makes every decision; the agent brings the facts and does the work. Nothing is committed unless the user asks. The rules every skill follows are in [`basics`](skills/basics/SKILL.md).

## How the plugin is organized

- **Process, knowledge and project docs.** Skills hold the process. The [wiki](skills/wiki/SKILL.md) holds facts about technologies and tools, and the conventions reviewers measure a change against it. The project keeps its own documentation in its docs folder, whose charter wins over anything a skill assumes ([`docs`](skills/docs/SKILL.md)).
- **The `.mahou/` local layer.** A project changes how mahou behaves with `.mahou/basics.md`, `.mahou/<skill>.md` and local wiki entries in `.mahou/wiki/`; local wins over global ([`basics`](skills/basics/SKILL.md), "The local layer").
- **The change's scratch folder.** Artifacts a skill keeps between rounds go to `.scratch/<change-slug>/` at the project's root, which the project should gitignore, with `status.md` tracking where the change stands ([`basics`](skills/basics/SKILL.md), "Scratch folder").

To find the skill for a goal, describe the goal to [`guide`](skills/guide/SKILL.md), or name a skill directly. Each stage is its own skill and the user starts each one.

## Skills

Process, in the order work moves through them:

- [`explore`](skills/explore/SKILL.md): User-guided investigation of a problem, one question at a time, ending in a decision log and findings.
- [`shape`](skills/shape/SKILL.md): Settles the behaviour-level decisions of a problem definition as a design tree.
- [`design`](skills/design/SKILL.md): Designs the system for a settled definition, one area at a time, and hands the tree to `write-documentation`.
- [`program-design`](skills/program-design/SKILL.md): Turns a settled design into a program design per repository, proposing each part from the code and the conventions.
- [`spike`](skills/spike/SKILL.md): Answers a design question by building the smallest working version and running it; the code never merges.
- [`test-design`](skills/test-design/SKILL.md): Derives the test cases and manual validations that prove a settled design, with the Classification Tree Method.
- [`tasks`](skills/tasks/SKILL.md): Turns a settled design and its test design into the project tracker's task list.
- [`implement`](skills/implement/SKILL.md): Gets a designed and test-designed change written by one subagent per repository, then validates, reviews and reconciles the docs.
- [`implement-with-tdd`](skills/implement-with-tdd/SKILL.md): Runs `implement` with a tester and an implementer subagent per repository, tests first.
- [`validate`](skills/validate/SKILL.md): Runs the manual validation rows against the running system and leaves an HTML evidence report.
- [`validate-setup`](skills/validate-setup/SKILL.md): Writes and maintains `.mahou/validate.md`, which tells `validate` how to launch, drive and observe the system.
- [`code-blast-radius`](skills/code-blast-radius/SKILL.md): Traces what a written change reaches and reports where behaviour changes for someone.
- [`agentic-review`](skills/agentic-review/SKILL.md): Reviews a change with facet, correctness, test and conventions reviewers and applies the fixes that keep the settled behaviour.
- [`human-review`](skills/human-review/SKILL.md): Collects the user's annotations on a change and settles each finding before any edit.
- [`address-pr-review`](skills/address-pr-review/SKILL.md): Works the review left on an open pull request: verifies, settles, applies, commits, pushes and resolves the threads.
- [`write-documentation`](skills/write-documentation/SKILL.md): Writes or updates a note in the project's docs folder following its charter and templates.
- [`commit-changes`](skills/commit-changes/SKILL.md): Commits the changes as conventional commits, with the grouping confirmed first.
- [`release-check`](skills/release-check/SKILL.md): Finds what breaks when a change's repositories are released in a given order, and the order that breaks nothing.
- [`land`](skills/land/SKILL.md): Takes a change from its branches to merged pull requests in the safe release order.

Short path:

- [`quick-change`](skills/quick-change/SKILL.md): Settles a small feature or a bug fix in one record in place of the five design stages, then runs `implement` on it.
- [`quick-change-with-canvas`](skills/quick-change-with-canvas/SKILL.md): Runs `quick-change` on a canvas, one column per branch.

Entry points and tooling:

- [`guide`](skills/guide/SKILL.md): Matches a goal in plain words to a skill and starts it.
- [`init`](skills/init/SKILL.md): Seeds a docs folder the project then owns: a charter, folder indexes and a note template.
- [`wiki`](skills/wiki/SKILL.md): Reads the global and local wiki indexes and loads the entries that match.
- [`learn`](skills/learn/SKILL.md): Turns friction from a session into new or changed skills, agent skills, wiki entries and local files. The plugin grows through it.
- [`distill-to-wiki`](skills/distill-to-wiki/SKILL.md): Surveys a codebase for its technologies, conventions and decisions, and proposes wiki entries.

Asked for by name:

- [`implementation-status-report`](skills/implementation-status-report/SKILL.md): Reports where an `implement` run stands, from `implementation-status.md`.
- [`work-through-pending`](skills/work-through-pending/SKILL.md): Settles a list of pending items with the user on a canvas, sending settled work to subagents.
- [`parallel-agents-lock`](skills/parallel-agents-lock/SKILL.md): Makes subagents running at once on one machine take turns with their heavy commands.
- [`create-pull-request`](skills/create-pull-request/SKILL.md): Opens a pull request for one branch, with the base found by commit distance.
- [`rebase`](skills/rebase/SKILL.md): Brings a branch up to date with its base and verifies it. Never pushes.
- [`canvas`](skills/canvas/SKILL.md): Draws on a tldraw canvas that the user edits live, and exports it as an SVG.
- [`one-page-design`](skills/one-page-design/SKILL.md): Draws a settled design as one page on a canvas.
- [`architecture-exploration`](skills/architecture-exploration/SKILL.md): Draws a system's architecture on a canvas and compares ways to change it.
- [`explore-with-canvas`](skills/explore-with-canvas/SKILL.md): Runs `explore` on a canvas.
- [`shape-with-canvas`](skills/shape-with-canvas/SKILL.md): Runs `shape` on a canvas.
- [`design-with-canvas`](skills/design-with-canvas/SKILL.md): Runs `design` on a canvas.
- [`program-design-with-canvas`](skills/program-design-with-canvas/SKILL.md): Runs `program-design` on a canvas.
- [`test-design-with-canvas`](skills/test-design-with-canvas/SKILL.md): Runs `test-design` on a canvas.
- [`fast-track`](skills/fast-track/SKILL.md): Runs a canvas stage skill with every branch laid out at once and only the open decisions asked.
- [`telepathy`](skills/telepathy/SKILL.md): Moves the conversation into markdown files in the scratch folder that the user edits in the browser.

Loaded by other skills, never typed:

- [`basics`](skills/basics/SKILL.md): The philosophy, rules and conventions every mahou skill follows.
- [`docs`](skills/docs/SKILL.md): How to find and read the project's docs folder.
- [`design-tree`](skills/design-tree/SKILL.md): The design tree format and the question rules for skills that settle decisions in rounds.
- [`changeset`](skills/changeset/SKILL.md): Which repositories, base and diff make up the change under review.
- [`lookup`](skills/lookup/SKILL.md): Where a fact comes from: the scouts, the researcher or a trial.
- [`prototype`](skills/prototype/SKILL.md): Builds and iterates an HTML prototype of a screen element or a visual-direction choice.
- [`report`](skills/report/SKILL.md): The shape of a report a skill hands the user.

## Agent skills

The plugin defines no agents, so it works the same in a client that loads skills but not agent definitions. Each agent skill is named with the `-agent` postfix, is marked `user-invocable: false`, and runs in a general-purpose subagent that loads it ([`basics`](skills/basics/SKILL.md), "Subagents"). Each one's description gives its preferred model.

- [`reuse-reviewer-agent`](skills/reuse-reviewer-agent/SKILL.md): Code that re-implements something the codebase or a wiki entry already provides; dispatched by `agentic-review`.
- [`simplification-reviewer-agent`](skills/simplification-reviewer-agent/SKILL.md): Unnecessary complexity; dispatched by `agentic-review`.
- [`efficiency-reviewer-agent`](skills/efficiency-reviewer-agent/SKILL.md): Wasted work; dispatched by `agentic-review`.
- [`altitude-reviewer-agent`](skills/altitude-reviewer-agent/SKILL.md): Fixes made at the wrong depth; dispatched by `agentic-review`.
- [`conventions-reviewer-agent`](skills/conventions-reviewer-agent/SKILL.md): One change against one wiki entry or project rule file; dispatched by `agentic-review`.
- [`correctness-reviewer-agent`](skills/correctness-reviewer-agent/SKILL.md): Bugs a user can reach, reproduced in a worktree of its own; dispatched by `agentic-review`.
- [`test-reviewer-agent`](skills/test-reviewer-agent/SKILL.md): Tests that pass when behaviour breaks or fail when only internals change; dispatched by `agentic-review`.
- [`usage-tracer-agent`](skills/usage-tracer-agent/SKILL.md): Every user of one changed element whose behaviour changes; dispatched by `code-blast-radius`.
- [`code-scout-agent`](skills/code-scout-agent/SKILL.md): One question against one repository; dispatched through `lookup`.
- [`docs-scout-agent`](skills/docs-scout-agent/SKILL.md): One question against the project's docs folder; dispatched through `lookup`.
- [`researcher-agent`](skills/researcher-agent/SKILL.md): One question about a library, tool or platform outside the project; dispatched through `lookup`.
- [`codebase-surveyor-agent`](skills/codebase-surveyor-agent/SKILL.md): One part of one repository; dispatched by `distill-to-wiki`.
- [`compat-checker-agent`](skills/compat-checker-agent/SKILL.md): One service boundary across deployed and new versions; dispatched by `release-check`.
- [`program-design-reviewer-agent`](skills/program-design-reviewer-agent/SKILL.md): One program design part against its root's conventions; dispatched by `program-design`.
- [`test-design-reviewer-agent`](skills/test-design-reviewer-agent/SKILL.md): One flow model or branch against the `test-design` method; dispatched by `test-design`.
- [`documentation-reviewer-agent`](skills/documentation-reviewer-agent/SKILL.md): One docs draft against the project's charter and template; dispatched by `write-documentation`.
- [`consistency-checker-agent`](skills/consistency-checker-agent/SKILL.md): One repository after a change lands, for leftovers and disagreements; dispatched by `implement`.

## Dependencies

- `superpowers:unslop` and `superpowers:mermaid`, from the `superpowers` plugin in this marketplace, for the writing pass and diagrams. Skills that use them say so and continue when they are missing.
- The `plannotator` CLI for `human-review` and `prototype`.
- Node, npm and the `agent-browser` CLI for `canvas`; its app installs into `~/.cache/mahou-canvas` on first run.
- herdr and Bun for `telepathy`.

## Installation

As a local marketplace:

```bash
/plugin marketplace add local ~/workspace/asermax/claude-plugins
/plugin install mahou
```

Or directly:

```bash
/plugin install ~/workspace/asermax/claude-plugins/mahou
```
