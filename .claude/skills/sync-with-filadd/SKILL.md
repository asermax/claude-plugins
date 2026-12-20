---
name: sync-with-filadd
description: Sync the mahou plugin with the Filadd marketplace's experimental-dev plugin in both directions, plus the few dev and docs skills that pair with mahou or superpowers ones. The two plugins share a base but diverge on purpose, so the skill lists what can move each way, waits for the user to pick, and ports each item generalized for the side it lands on. Use when the user asks to "sync with filadd", "sync to filadd", "sync with experimental-dev", "sync mahou with filadd", "bring the filadd changes over" or "port this back to filadd".
---

# Sync with Filadd

mahou and experimental-dev grew from the same skills. Each side keeps changing, and a change that is not tied to one side's project is worth having on the other.

Paths:

- mahou: `~/workspace/asermax/claude-plugins/mahou`
- experimental-dev: `~/workspace/filadd/cc-plugin-marketplace/plugins/experimental-dev`
- dev and docs: `~/workspace/filadd/cc-plugin-marketplace/plugins/dev`, `.../plugins/docs`

Several experimental-dev skills are symlinks into `dev` (`find plugins/experimental-dev -type l` lists them). Editing one through either path edits the `dev` plugin.

## Ported content

Shared content never names the other plugin. Port the idea and rewrite it in the terms of the side it lands on, using the substitution table below. A ported sentence that would read wrong in the other repository is not ported yet.

mahou also never recommends. A sentence such as "recommend running design first" becomes "say that mahou:design has not run, and ask whether to run it first".

## Step 1: Find what changed

Read the date under Last synced at the end of this file. Then list each side's commits since the start of that day. A bare date makes git count from the current time of day on that date, which drops the commits made earlier that day:

```bash
git -C ~/workspace/asermax/claude-plugins log --since='<date> 00:00' --format='%h %ad %s' --date=short -- mahou superpowers/skills/unslop superpowers/skills/mermaid
git -C ~/workspace/filadd/cc-plugin-marketplace log --since='<date> 00:00' --format='%h %ad %s' --date=short -- plugins/experimental-dev plugins/dev/skills/commit-changes plugins/dev/skills/create-pull-request plugins/dev/skills/validate-feature plugins/dev/skills/dev-standards plugins/docs
```

Include uncommitted changes on both sides (`git status --short`). Then diff every paired file (see Pairs) and write the diffs to `/tmp` so you can read them in parts. Most of each diff is the substitution table applied. Read each commit's own diff (`git show <sha> -- <path>`) to tell a real change from a substitution.

## Pairs

Every skill present under the same path on both sides is a same-name pair, the `-agent` skills included; neither side defines agents since 2026-12-14 on the mahou side. Compare `skills/` with a loop over the file list and print the count of differing lines per file, plus the files present on one side only.

Renamed pairs:

| mahou | Filadd |
|---|---|
| `skills/validate/` | `dev/skills/validate-feature/` (its `mobile.md` reference is mahou's `android.md`) |
| `skills/commit-changes/` | `dev/skills/commit-changes/` (mahou's is a condensed rewrite; port single rules, never the file) |
| `skills/create-pull-request/` | `dev/skills/create-pull-request/` (same) |
| `skills/write-documentation/`, `skills/docs/` | `docs/skills/doc-writing/`, `docs/skills/doc-basis/` (Notion-specific except for display and placement rules) |
| `skills/code-scout-agent/`, `skills/docs-scout-agent/` | `skills/repo-scout-agent/`, `skills/doc-scout-agent/` |
| `skills/conventions-reviewer-agent/` | `experimental-dev/skills/standards-reviewer-agent/` |
| `skills/documentation-reviewer-agent/` | `docs/skills/design-doc-validator-agent/` |
| `skills/distill-to-wiki/` | `experimental-dev/skills/distill-to-dev-standards/` (see Deliberate divergences) |
| `superpowers/skills/unslop/` rules 16, 32 and 34 to 39 | `docs/skills/unslop/` rules 15, 29 and 30 to 34 (16 is Filadd's 15, 32 is 29, 34 is 30, 35 is 31, 36 is 32, 38 is 33, 39 is 34; Filadd has no 37) |
| `superpowers/skills/mermaid/` | `experimental-dev/skills/mermaid/` (Filadd keeps the Notion shape whitelist, see Deliberate divergences) |
| `skills/wiki/references/<topic>/<entry>.md` | a section of a `dev/skills/dev-standards/references/guides/<layer>/<guide>.md` (paired by topic, see below) |

`program-design/references/representations/` exists on both sides in one format (What it covers, What to check before proposing, Representation, When it fits), and the files present on both sides name no skill from either plugin, so they sync as whole files. The exception is one line each in Filadd's `callstack.md`, `component-tree.md`, `derivation-ledger.md` and `interfaces.md` under What to check before proposing, which names a `dev-standards` guide (`endpoints`, `components`, `common`) or the `gateway` repository; those lines stay Filadd-only, and the rest of each file stays identical.

The wiki and `dev-standards` pair by topic rather than by path. A wiki entry is one file per question, with a Knowledge list and Sources; a `dev-standards` rule is a paragraph or section inside a layer guide, such as the `### Naming` section of `guides/frontend/common.md`, which pairs with `wiki/references/naming/`. For every wiki entry changed since the last sync and every guide section changed since then, look for the matching topic on the other side with `grep -rn -i '<topic words>'` over the other store, and compare the rules, not the wording. Port a rule only when it holds for any project: a rule naming a Filadd library, repository, service or product stays in `dev-standards`, and a rule that cites the session it came from keeps its Sources line on the mahou side only. A rule that lands in `dev-standards` goes into the guide that already holds the topic, or into `guides/common/` when it applies to every layer. A wiki entry that lands in mahou goes into the folder for its topic and its `INDEX.md`. `dev-standards` carries no `verified` date, so a wiki entry that gains or changes a rule gets the day of the sync as its `verified` date.

`standards.md` is per side (dev-standards guides against wiki entries and rule files), and `package-layout.md` is mahou's only. A new representation that applies to both sides is written in the same plugin-neutral way and copied to both.

## Substitution table

These differences are expected and are never sync items:

| mahou | experimental-dev |
|---|---|
| `mahou:<skill>` | `filadd-experimental-dev:<skill>` |
| `Load mahou:basics first. Then read .mahou/<skill>.md if present.` above the title | `Load filadd-experimental-dev:basics first.` under the title |
| the wiki, the project's `CLAUDE.md`, `.mahou/basics.md` | `dev-standards` hubs and guides |
| nothing, or ask the user | `project-knowledge` (repository catalog, dependency script) |
| the docs folder, `write-documentation`, `docs-scout` | the Notion Docs database, `doc-writing`, `create-doc-changelog`, `doc-search` |
| a task tracker declared in `.mahou/implement.md`, `tasks` | the Board, `scope-tasks`, `Estado` |
| `superpowers:unslop` | `filadd-docs:unslop`, `filadd-docs:unslop-pass` |
| `superpowers:mermaid` | `filadd-experimental-dev:mermaid` |
| `code-scout-agent`, `docs-scout-agent`, `researcher-agent` | `code-search`, `doc-search`, `data-search`, a general-purpose subagent |
| inline clone-or-pull steps | `prepare-repo` |
| the project's own release process | `release-repo` |
| `.mahou/validate.md`, the project's setup | `local-services` |
| `main` or `master` | `develop`, `main` or `master` |
| instances | pods |
| `test` rows | `integration` rows |
| "from the repository the others depend on outward" | data APIs, then BFFs, then frontends |
| `<owner>/<repo>` from the remote | `filadd/<repo>` |

## Deliberate divergences

Leave these as they are unless the user asks:

- mahou's `guide` matches goals against skill descriptions; experimental-dev's keeps a routing table.
- mahou never recommends, so Filadd lines such as "where they do not, recommend and move on" stay out.
- mahou's `basics` carries "Never use the phrase 'load-bearing'".
- Filadd-only: `validate-pitch`, `update-pitch-context`, `scope-tasks`, `shape-up-entities`, the Notion link handling in `explore`, the `Depends-on:` trailers and `release-repo` in `land`.
- mahou-only: `telepathy`, `tasks`, `init`, `wiki`, `docs`.
- `create-scopes` and `validate-pitch`'s out-of-scope list are Filadd-only (Shape Up scopes on the Board, and a skill mahou does not have).
- `design-with-canvas` ends in `design`'s Recording section on the mahou side and its Documentation section on the Filadd side.
- When syncing `superpowers:mermaid` to `filadd-experimental-dev:mermaid`, keep Filadd's Notion shape whitelist (`scripts/notion-shapes.txt`), its check in `scripts/validate-mermaid.mjs`, the "Shapes Notion renders" section of `references/flowchart.md` and the Notion fix in `SKILL.md`. superpowers carries none of them. Both validators render with pele and write a PNG when given a path, but superpowers' reads stdin and Filadd's takes a file path, so the validation steps differ. Filadd's rendering rules also keep the ones about Notion's mermaid renderer, marked by renderer, because its documents still render in Notion.

- mahou's invariants note (read in `basics`, routed to by `learn`) stays out of experimental-dev for now, since Filadd's docs live in Notion and the note has no home there yet.
- The visual direction stays mahou-only: `prototype`'s visual-direction variant and its split into `references/screen-element.md`, the visual-direction section of `design`'s ui type, the moodboard in `explore-with-canvas` (removed from experimental-dev 2026-11-09) and the design system note. Filadd already has a defined visual direction, so its `prototype` stays one file for screen elements and its ui type prototypes against that direction.
- The TLA+ gate in experimental-dev's `basics` is Filadd-only: everything built on TLA+ is off unless `FILADD_USE_TLA_PLUS` is `1`, `true`, `yes` or `on`. mahou keeps it always on. Port TLA+ content (the model-check strategy, the invariants type, the proposals in the design types) as usual; the gate covers it there without per-skill edits.

- `distill-to-wiki` and `distill-to-dev-standards` (paired 2026-11-13) differ in where findings land. mahou splits them into global and local wiki entries and offers a local override for a contradiction; Filadd has one store, so every finding is a `dev-standards` guide section, guide or template, and a contradiction is ruled include or fix the code only. Filadd's adds templates for repeated boilerplate, prepares each repository through `prepare-repo`, and says out loud that its drafts edit `plugins/dev/`. Neither proposes `project-knowledge` or invariants entries. `codebase-surveyor` is the same file on both sides apart from the dispatching skill and `AGENTS.md` versus `CLAUDE.md`.

- The linter pairing (ported 2026-11-27): Filadd keeps two references in `distill-to-dev-standards`, `frontend.md` and `backend.md`, each naming its shared lint package, its presets and its sync files. mahou keeps one generic `distill-to-wiki/references/linter.md` that writes to the linter of the project the session works in, asks whether to add one when the project has none, and lets the agent decide which item kinds carry a check, `learn` pointing at it for every kind. A change to the shared rules (kinds of check, when a check does not fit, blast radius) syncs; the package names, presets and file lists stay Filadd-only.

- Agent skill form (since 2026-12-14): mahou's agent skills are the moved agent files, with the frontmatter in the skill form and the body as it was, in the second person. experimental-dev's are rewritten in the imperative with no role description, and its scouts differ in structure from mahou's. Port a rule between them, never the wording.
- The claim rule in `basics` (mahou rule 3, Filadd rule 2) routes the check through each side's own lookup: `mahou:lookup` with its agent skills, and `lookup` with the search skills. A claim check needs no request from the user on either side.
- `prototype`'s build from real components (since 2026-12-14): experimental-dev ships `scripts/build.mjs` and `references/vite-build.md` for Vite, Panda CSS and its UI packages. mahou ships neither; its agent builds its own rig from the project's stack and records it in the project's `.mahou/prototype.md`.
- unslop (settled 2026-12-14): both copies carry the same rules under the same numbers, except that Filadd's leaves out 17 and 18, sentence case headings and decorative emojis, which keep their numbers free, and carries rule 21, no cutoff disclaimers, which this side removed. Filadd's documents keep emoji headings.

When a new divergence is settled during a sync, add it here.

## Step 2: List the candidates and wait

Group the list by direction: experimental-dev → mahou, dev and docs → mahou or superpowers, mahou → experimental-dev or dev. Number every item across the whole list so the user can pick by number. Each item names the file, the change in one or two sentences, and the commit it came from. Add a "Not syncing" section with the Filadd-only changes and the divergences found, each with its reason.

Apply nothing until the user picks.

## Step 3: Port

Apply each picked item as an exact text replacement that fails unless the old text matches once. Rewrite it with the substitution table. For a new skill, copy the directory and then rename anything that names the other side: the load lines, skill references, cache paths, package names, product URLs.

Once the items are in, grep everything the sync added for the other side's names:

```bash
git -C ~/workspace/asermax/claude-plugins diff mahou superpowers | grep '^+' | grep -i 'filadd\|experimental'
grep -rn -i 'filadd\|experimental-dev\|notion\|pitch' <new mahou skill dirs> --exclude-dir=node_modules
git -C ~/workspace/filadd/cc-plugin-marketplace diff | grep '^+' | grep 'mahou'
```

## Step 4: Update the docs

On the mahou side, update `mahou/README.md` and the mahou section of this repository's `CLAUDE.md` for a new skill or a change to a skill's one-line summary. Both keep a short summary per skill and point at its `SKILL.md`, so a change inside a skill needs no entry there, and neither carries dates or a change history. When an unslop rule changed, update the unslop entry under "Custom modifications" too. On the Filadd side, update `plugins/experimental-dev/CLAUDE.md` for a new skill.

## Step 5: Record and stop

Set the date under Last synced to today. Commit nothing and bump no version on either side. Report the files changed per repository and tell the user that the `commit` skill handles the commit and the version bumps here, and the Filadd marketplace commits its side with its own flow.

## Last synced

2026-12-18
