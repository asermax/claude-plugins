---
name: shape-with-canvas
description: Runs the shape skill on a canvas instead of in the chat. The canvas holds one section per branch of the shape tree, with its prose, while the tree's leaves stay in the record file; questions, findings and readings are written on it, and the user answers with sticky notes. Once every branch is settled, the skill draws a breadboard of the places a person moves through to check the connections between the leaves. Use when the user wants to settle the open decisions of a problem and solution definition on a canvas.
argument-hint: <the problem and the decisions settled so far>
---

Load mahou:shape first, then mahou:canvas. Then read `.mahou/shape-with-canvas.md` if present.

# Shape with canvas

`shape` and the skills it loads keep their procedure, question rules and tree rules, the Out of scope branch included.

When the user asks for a fast track, or fast track is already on in the session, load mahou:fast-track after mahou:canvas and before starting, unless it is already in context. It changes some of this skill's engagement rules.

The document is `canvas/shape.tldr.json` in the change's scratch folder. `shape.md` in the same folder keeps the tree and each branch's prose, updated whenever the canvas changes; the canvas draws from it.

## The branches on the canvas

The root goes at the top of the canvas as a title, `Problem: <one line>`. Each top-level branch is an `area` labelled `<n> <title> · <status>`, and Out of scope is always the last one. Draw it with `canvas`'s `branch` helper, `title` being `<n> <title>`, and call `branch` again with the same name to change the status, the prose or the Agent note.

The tree itself, its leaves with `design-tree`'s marks and its sub-branches, lives only in `shape.md`. The canvas never draws it: each branch shows its status in its label and what it settled in its prose.

- **The prose**, at the branch level. The branch's own prose comes first, the statement of what is settled under it. Then each sub-branch that has prose gets a heading, `<n.m> <title> · <status>`, with its prose under it. A sub-branch without prose gets no heading.
- **Prose is plain paragraphs, all of them the same width**, 1160 units.
- **Shape draws no representations.** A diagram goes on the canvas only inside a question, and is deleted with the question's card. The breadboard is the one exception.
- When a branch's sub-branches make it much taller than the others, lay its sub-branch sections side by side under the branch's own prose.

Lay the branches out in tree order, read down each column and then across.

The opening tree goes on the canvas as the branch areas, each one pending, with the ✓ leaves the user brought written into `shape.md` under their branches and stated as each area's prose. Above the areas, an Agent note says in one line per branch what that branch settles. When a branch opens, its statement of what is settled goes on the canvas as its prose, and its first questions go on the canvas in the same step. When a branch settles, ask the user to approve it there.

A dropped branch or leaf folds into Out of scope as `shape` says: delete the branch's area or the leaf's sentence in its prose, and add the ✓ leaf to Out of scope in `shape.md`. Out of scope's prose lists each point left out with its reason.

## Questions

Questions go in the open branch, under its prose, each placed with `below` under the shape above it. The branch's Agent note goes under the questions.

- **A question is a violet card**: a rectangle with violet border and fill, titled `❓ Q<n> · <title>`, then the body, which gives the situation and ends with the question. Add a diagram, drawn with tldraw shapes, when the question is about the order things happen in, who sees what, or which part of the definition a situation touches.
- **Follow-ups stay inside the base question's card**, one at a time, until the question branch closes. The card holds, top to bottom: the base question and its diagram, a summary box, one Agent note, and the current follow-up as a violet card of its own.
- **The summary box**, a solid grey rectangle labelled `Summary · Q<n> so far`, holds what the question branch has settled and the findings that bear on it. Rewrite it each round; never add a line per answer.
- **When the question branch closes**, remove the card with `remove`, update the branch's leaves in `shape.md`, and update its prose.
- **Keep two questions open for the user to answer.** A question waiting on a lookup does not count toward the two, so there are three while one waits. Open the next question from the branch's open leaves as soon as one closes.

## Messages from the agent

Everything you would say in the chat goes on the canvas: how you read an answer, lookup results, status, and requests to approve a branch. Write it as an Agent note: a grey dashed rectangle labelled `Agent`, in the branch or the question it is about. Keep one Agent note per place and replace its text each round. When a branch is done, delete its note.

## Breadboard

When every branch is settled, check whether the tree defines screens, dialogs, commands or messages that a person moves through. When it does, load `references/breadboard.md` and draw the breadboard before ending; once the user approves the breadboard, follow the Model check section of `references/breadboard.md`. When it defines none, say so in an Agent note and ask whether to skip the breadboard.

## Ending

When every branch is settled, the user has approved or skipped the breadboard, and the model check, when one ran, has no open finding, put an Agent note under the root title stating that the tree is complete, and stop. Ask nothing, as `design-tree`'s Ending says.
