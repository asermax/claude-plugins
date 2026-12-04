---
name: quick-change-with-canvas
description: Runs the quick-change skill on a canvas instead of in the chat. Each branch of the change is a column with its behaviour, design, program design and test rows drawn together. Each part is drawn in the final representation its canvas stage skill gives it, without the stage's intermediate steps, and follows the canvas stage skill's rules for questions and representations. The canvas also holds the problem, the reproduction of a bug and the docs updates; every open question is a card where it applies, and quick-change.md stays the record mahou:implement reads. Use for a small feature or a bug fix when the user wants to settle it on a canvas.
argument-hint: <the requirement or issue, and the repositories it touches>
---

Load mahou:quick-change first, then mahou:canvas. Then load mahou:shape-with-canvas, mahou:design-with-canvas, mahou:program-design-with-canvas and mahou:test-design-with-canvas for how each part of a branch is drawn, then mahou:fast-track. The four canvas stage skills run under the rules of mahou:fast-track here. Then read `.mahou/quick-change-with-canvas.md` if present.

# Quick change with canvas

`quick-change` keeps its opening, its reading, the reproduction, the scope check, the record, its question rules and its ending.

The document is `canvas/quick-change.tldr.json` in the change's scratch folder, titled as `canvas` says with `Quick Change` as the work. When it already exists, reopen it.

## The canvas

- **Problem**, an `area` at the top left: what the source asks for. For a bug, the reproduction row with its result, the evidence from its report, and the cause's code as a `code-snippet` mock with the lines that cause the bug marked.
- **One column per branch**, to the right of the problem, with the branch's parts stacked top to bottom: behaviour, design, program design and tests. Draw each part at once, as its canvas stage skill draws it at the end of its stage: `shape-with-canvas`, `design-with-canvas`, `program-design-with-canvas` and `test-design-with-canvas`. Skip the stage's intermediate steps, such as the opening tree, the part-by-part proposals and the waits between them. The canvas stage skill's rules for questions and representations still apply. Before drawing a part, read the canvas references the canvas stage skill names for it, and draw the representation they describe, with its change marks and its legend. Copy each settled part into `quick-change.md`.
- **Docs**, under the problem: one card per note with what it needs, and one card listing the notes found untouched.
- **Git branch**, under the docs: the branch name per repository.

Draw each question as the canvas stage skill of the part it affects draws a question, inside that part.

## Messages from the agent

Talk on the canvas, as `canvas` describes. Ask for the record's approval in an Agent note above the columns. Once the user approves it, stop the canvas and continue with `quick-change`'s Ending.
