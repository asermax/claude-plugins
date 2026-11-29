---
name: quick-change-with-canvas
description: Runs the quick-change skill on a canvas instead of in the chat. Each branch of the change is a column with its behaviour, design, program design and test rows drawn together, the way the canvas stage skills draw each of them, plus the problem, the reproduction of a bug and the docs updates; every open question is a card where it applies, and quick-change.md stays the record mahou:implement reads. Use for a small feature or a bug fix when the user wants to settle it on a canvas.
argument-hint: <the requirement or issue, and the repositories it touches>
---

Load mahou:quick-change first, then mahou:canvas. Then load mahou:shape-with-canvas, mahou:design-with-canvas, mahou:program-design-with-canvas and mahou:test-design-with-canvas for how each part of a branch is drawn; their procedures and their limits on open questions do not apply here. Then read `.mahou/quick-change-with-canvas.md` if present.

# Quick change with canvas

`quick-change` keeps its opening, its reading, the reproduction, the scope check, the record, its question rules and its ending.

The document is `canvas/quick-change.tldr.json` in the change's scratch folder, titled as `canvas` says with `Quick Change` as the work. When it already exists, reopen it.

## The canvas

- **Problem**, an `area` at the top left: what the source asks for. For a bug, the reproduction row with its result, the evidence from its report, and the cause's code as a `code-snippet` mock with the lines that cause the bug marked.
- **One column per branch**, to the right of the problem, with the branch's parts stacked top to bottom: the behaviour as `shape-with-canvas` draws a branch, the design as `design-with-canvas` draws a branch, the program design as `program-design-with-canvas` draws its parts, and the tests as `test-design-with-canvas` draws a branch, its specs in `canvas/specs.js`. Copy each settled matrix into `quick-change.md`.
- **Docs**, under the problem: one card per note with what it needs, and one card listing the notes found untouched.
- **Git branch**, under the docs: the branch name per repository.

Draw each question as the canvas stage skill of the part it affects draws a question, inside that part.

## Messages from the agent

Talk on the canvas, as `canvas` describes. Ask for the record's approval in an Agent note above the columns. Once the user approves it, stop the canvas and continue with `quick-change`'s Ending.
