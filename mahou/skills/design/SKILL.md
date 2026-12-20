---
name: design
description: Turns a settled problem definition into a system design. Works a design tree one area at a time, from data model to flows to rules, with the user settling every leaf. Hands the tree to mahou:write-documentation so the project's docs record it. Stays above endpoints, functions and files. Use after shape, before mahou:program-design.
argument-hint: <the settled shape tree, or where to find it>
---

Load mahou:basics first, then mahou:design-tree and mahou:docs. Then read `.mahou/design.md` if present. The tree, the rounds, the question format, the facts rule and how answers grow the tree come from `design-tree` and apply here as written. Diagrams are validated with superpowers:mermaid before they are shown; when that skill is not installed, say so and show the diagram unvalidated.

# Design

Takes a definition the user has settled and designs the system that satisfies it: what is stored, how it moves, what rules apply, and whatever else the change needs. The level is system design. How the design lands in the code, from the package layout to the call paths, interfaces and files, belongs to mahou:program-design, which states it as representations and never as code. The test cases and manual validations that prove the design belong to mahou:test-design. The output is a settled design tree, each branch carrying its prose and its representation, handed to mahou:write-documentation to be recorded.

## Opening

1. Read the settled shape tree. When the shape ran a model check of its breadboard, read the check's model and findings too, and carry over what bears on the design: a state of the breadboard that the system must store, a rule the check enforced that becomes an invariant. Leave out what only concerns screens. Do not read code unless the user asks a question that needs it, or a question's subject may already be solved in the codebase (see `design-tree`'s Proposals); either way, a subagent that loads `mahou:code-scout-agent` keeps the reading out of the conversation.

2. List what has to be designed, as the tree. The root is "System design", each item is a pending branch, and each item names what must be specified, not how. Order the branches from abstract to concrete so each one builds on the previous, typically data model, then how data moves, then the rules that produce it, then whatever the change adds on top. When the design writes the same stored value from more than one path, or something can run at the same time against shared data, the tree closes with an invariants branch (see `references/types/invariants.md`); add the branch later if the user asks whether the system can reach an invalid state. Do not propose representations yet. When the change contains several independent pieces, for instance two APIs or two features designed in one session, each piece is its own root with its own areas, worked one root at a time.

```
System design
├─ 1 <area>                                                            pending
├─ 2 <area>                                                            pending
└─ 3 <area>                                                            pending
```

3. Wait for the user's corrections. Drop items that are implementation (a migration, a schema field list, a function), or move them into the item they serve. Absorb items about prior artifacts (an earlier branch, a superseded document) into the design rather than naming them. Defer verification to after the program is designed. Open the first branch in the reply to the approval.

## Working a branch

Open one branch at a time, in order. The first opens with the tree's approval. Each later one opens when the user approves the previous branch's rendering.

1. **Pick the type.** Check `references/types/` for a reference matching the branch (see Types). Match on what the branch settles, not on the words in its title. A branch that adds or alters no entity or field is not a data model, even when it is about where a value is stored. Deciding which component persists a value into storage that already exists is a data flow. A reference says how the branch is usually split, what it needs to question and which representation has worked. It is a guide, not a rule. When the case needs a different split, different questions, another format or another diagram, work that out with the user. When no reference matches, propose a split in the opening statement and let the corrections settle it.

2. **State the branch as settled so far.** Every decision that explore, the shape tree or an earlier branch already made about this branch goes in as a ✓ leaf, and the prose under the branch states those decisions in simple terms. The prose stands on its own: no references to the current implementation, no comparison with how things work today, no mention of prior artifacts, nothing that belongs to another branch. It may say what the thing is for, not the flows that use it. The user corrects what is wrong when answering the frontier; a corrected leaf goes back to ❔.

3. **Ask the frontier.** It goes in the same reply as the opening statement. The reference lists what the branch needs to question; what is still open among those becomes the frontier. A situation the definition does not mention is a hypothetical and follows the Scope section of `design-tree`: raised in one question, opened only when the user picks it. Record a deferred situation as a ✓ leaf under the branch, reading "not considered: <situation>". Do not ask about the representation.

4. **Split when asked.** When the user wants the parts of a branch reasoned about separately, add a level, one sub-branch per part, and work them one at a time, each with its own prose, frontier and representation. When the parts describe one thing, the user may ask for them to render as one representation and one section once the user has settled them all; the sub-branches keep their own leaves in the tree.

5. **Render when settled.** Once every leaf is ✓, produce the branch's representation in the reference's form when one matches: the diagram, validated, or the prototype reconciled through mahou:prototype. The user asks for a different form when they want one, and when they want to compare, render the candidates side by side. When no reference matches, ask which form before rendering. The prose under the representation is the opening statement extended with the new leaves, not a new draft, and explains what the representation does not show. Numbered steps in prose refer to the diagram's numbers. When another note or an earlier branch already settles a behaviour, reference it in one sentence and do not draw it again; the representation shows only what this branch adds. Show the whole tree with the branch settled and stop. Open the next branch when the user approves.

### Types

| The branch is about | Reference |
|---|---|
| What is stored: new entities, fields, their shape and meaning | `references/types/data-model.md` |
| The shape of a structured value that a schema validates, not a table: a JSON column's content, a payload crossing systems, a tool's arguments, a step's config | `references/types/schema.md` |
| How a value moves between components: who produces it, who carries it, who persists it | `references/types/data-flow.md` |
| How a value is derived or a decision is made from an input | `references/types/rules.md` |
| The states one thing passes through, what moves it between them and what each state shows | `references/types/lifecycle.md` |
| Work the system does on its own after time passes: a scheduled job that picks records and acts on them, a wait that ends with the system acting | `references/types/scheduled-process.md` |
| What a program is made of: its components, what crosses between them, its inputs and outputs | `references/types/component-architecture.md` |
| What a component agrees with the rest of the system: its inputs and their sources, what it exposes, the value it hands on | `references/types/contract.md` |
| What the user sees on a screen: placement, states, encodings, interactions | `references/types/ui.md` |
| The rules that must hold on every path through the system, checked across every order of its operations | `references/types/invariants.md` |
| How the constructs of a source map to what a value carries: which part each becomes and in what form | `references/types/mapping.md` |

A branch that fits none of these is worked out with the user. A type that turns out to generalize beyond this session is a candidate for mahou:learn to add to this table.

## Recording

When the tree is complete, the project's docs record it, and mahou:write-documentation owns that. Before handing off:

1. **Existing notes the change touches.** Read every note in the docs folder before proposing the list, routing that reading through a subagent that loads `mahou:docs-scout-agent` so it stays out of the conversation. List every note the change touches, not only the ones this session happened to open. A note belongs on the list when it describes the entity, the flow, the screens or the events the change alters, even when nothing in this session read it. Give each one what it would need, and say which notes you read and found untouched. The user settles each one: update it, add the minimum and point to the new note, or skip it.

2. **New notes.** The change may need one note or several. Propose the split, and the user settles it. Split by flow or part of the system, and keep everything about one flow or part in its note: its screens, its states, the client's local state for it and its rules. A branch about one concern across flows, such as the screens or the client's local state, has its content split into the notes of the flows it belongs to. When a lifecycle branch and a scheduled-process or data-flow branch cover the same thing, they become one section in the note: the state diagram, then the flow diagram, then one subsection per transition that says who moves the thing and how.

Then run mahou:write-documentation once, giving it the tree and every settled amendment, so the pass weighs the whole documentation rather than one note at a time. Each settled branch already carries its prose and its representation, so drafting is mostly moving that text into the note; `write-documentation` fits it to the project's charter and templates, which this skill never reads.

When the docs are written, check the scratch folder as mahou:basics says under Status.

## What this skill is not

It does not choose endpoints, functions, files or test cases, does not write code, does not commit, and does not write into the docs folder itself. When the user decides that a piece of the change goes straight into a repository, that is their decision and happens outside this skill.
