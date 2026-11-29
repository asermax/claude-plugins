---
name: quick-change
description: Analyzes a small change or a bug fix in the context of the project and settles it with the user in one record, in place of the explore, shape, design, program design and test design stages, then runs mahou:implement on it. Reads the invariants, the docs notes, the code and the conventions the change touches, reproduces a bug against the local system before looking for its cause, and writes quick-change.md with, per branch, the behaviour, the design, the program design and the test rows, plus the docs updates and the git branch. Asks every open question the change needs until the user approves the record. Stops when the change needs a decision that design would work as its own branch. Use for a small feature or a bug fix.
argument-hint: <the requirement or issue, and the repositories it touches>
---

Load mahou:basics first, then mahou:docs, mahou:design-tree and mahou:lookup. The tree, the rounds, the question format, proposals, answers and the end of the questioning come from `design-tree` and apply here as written, except its Facts rule during the reading below. Then load mahou:shape, mahou:design, mahou:program-design and mahou:test-design for what each part of the record holds and the level it stays at; their procedures (the opening, one branch at a time, the approvals between branches, the recording) do not run here. Then read `.mahou/quick-change.md` if present.

# Quick change

Takes a requirement or an issue small enough that running explore, shape, design, program design and test design takes more work than the change itself.
## Opening

Read the requirement or the issue and state it back in one reply, in the source's own terms: what it asks for, whether it is a bug or a change, and the repositories it touches. When the source does not say which repositories, ask. The user corrects what is wrong.

## Reading the context

Read the context before the first question, without waiting to be asked, through mahou:lookup's routes:

- **The invariants note**, as mahou:basics says.
- **The docs notes** the change touches, found the way `design`'s Recording section, step 1, finds them.
- **The code**: the entry points the change reaches, the code they run through, code that already solves the same problem elsewhere, and the existing tests for those entry points.
- **The conventions**, read the way `program-design`'s Working a root section reads them before a first proposal.

## Reproducing a bug

Reproduce a bug before looking for its cause. Load mahou:validate and run the issue as one manual row: the setup and steps the issue gives, and the behaviour the user expects as the expected outcome. Do not fix anything. Here a failing row is the reproduction, so `validate`'s Fixing what fails does not apply. The report goes to `reports/reproduction-<surface>/` in the change's scratch folder, so the later validation run does not overwrite it.

- **It reproduces.** Trace the cause from the path the row took and cite it as mahou:basics gives under Referencing code. Report it as mahou:lookup says under Reporting; an asserted cause names the check or observation that would verify it.
- **It does not reproduce.** Say so with the evidence, and ask the user for the missing setup or input. Do not go on until the bug reproduces or the user says to go on without it.

The reproduction row goes into the record's tests as a `★ test + manual` row whose expected outcome is the correct behaviour.

## Scope

The change leaves this skill's scope when it needs a decision that matches a type in `design`'s Types table other than the rules row (how a value is derived) and the UI row. When the reading or an answer shows such a decision, say in one line which decision it is and which type it matches, and ask whether to run mahou:design or continue here. Do not continue until the user answers.

## The record

`quick-change.md` in the change's scratch folder, written after the reading and, for a bug, the reproduction. It holds the problem, one section per branch, and the sections that span the whole change.

**Problem.** What the source asks for, in its terms. For a bug: the reproduction row with its result and the path to its report, and the cause.

**One section per branch.** A branch is an area of the change, and a small change usually has one. Each branch holds four parts:

- **Behaviour**: the branch as `shape` settles it, at the level its "What a question is here" section sets.
- **Design**: the branch as `design` settles it, its type picked from the Types table and rendered in that type's representation once its leaves settle.
- **Program design**: the representations from `program-design`'s Representations section that the branch needs, always including the module list, at the level its The level section sets.
- **Tests**: per repository, a matrix built as `test-design`'s Matrix step and its Dropping rows and deleting existing tests section say, so `implement` reads it the same way.

**Docs.** The notes the change touches with what each needs, and the notes read and found untouched, as `design`'s Recording section, step 1, gives them.

**Git branch.** The branch name per repository.

**Questions.** Every question still open, written as `design-tree` writes a question.

## Questions

The frontier covers the whole record rather than one branch. An open decision in any part is a question: a ❔ leaf in the behaviour or the design, a representation that rests on a choice the conventions and the code do not settle, a row whose expected outcome nothing settles, a docs update that needs a choice. A small change is no reason to leave one out.

A question that only running code can answer goes to mahou:spike, proposed with the question it would answer and run only once the user agrees. For a question about how a screen looks, load mahou:prototype in its screen-element variant.

When the frontier is empty, ask the user to approve the record.

## Ending

With the record approved, check the scratch folder as mahou:basics says under Status, then run mahou:implement with the record. The approval is the consent to start it.

## What this skill is not

It writes no code, no tests and no docs, and commits nothing. It does not decide a behaviour, a code choice or an expected outcome for the user.
