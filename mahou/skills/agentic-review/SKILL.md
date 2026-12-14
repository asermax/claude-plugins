---
name: agentic-review
description: Refines the code in a change before a human reads it. Runs four facet reviewers, a test reviewer when the change touches tests, and one conventions reviewer per wiki entry and per project rule file on each repository, fixes what they find without changing how the change behaves, and repeats for up to three rounds. Typed by the user, or invoked by mahou:implement once a repository's code lands.
---

Load mahou:basics first. Then read `.mahou/agentic-review.md` if present.

# Agentic review

Reviews a change for reuse, simplification, efficiency, altitude, tests that check behaviour, and conformance to the conventions the wiki holds, and fixes what the reviewers find without asking. It does not look for correctness bugs. The human pass looks for them, because a person can judge whether the behaviour was intended. The skill leaves every change uncommitted, so the user can read the whole pass with one `git diff` and discard the pass as a whole.

## Fix or skip

`basics` says every decision belongs to the user. This skill is the exception. It applies a finding's fix when the fix passes every check below, and skips the finding for the user to rule on when the fix fails one.

1. **The behaviour stays.** No input the code can receive gets a different outcome: what a screen shows, what a response or an event carries, what gets stored. A difference that appears only in a state the code cannot reach, such as a screen that never renders before its data loads, does not count. Read the code that reaches the state, such as the callers of a function or what renders a view, and name the code that rules the state out; when you cannot, the state counts as reachable.
2. **The design's properties stay.** The fix keeps the contracts that cross a deployable's boundary, such as requests, responses and events. It keeps each job in the deployable and the architectural layer that does the job now, such as the route, the service or the repository. Moving a job between functions or modules inside one layer is allowed. It leaves unchanged the public interface of every module that code outside the repository depends on, such as a package other repositories install by version. A fix neither adds, moves nor removes a member of that interface. It keeps every property the user asked the design to have for a reason the code alone does not make visible, such as a strategy pattern kept for strategies still to come while only two exist.
3. **The tested cases stay.** The fix neither adds a tested case nor removes one. How a test asserts its case can change, such as an expected value taken from the requirement instead of computed, or a mock moved from an internal helper to the boundary. A fix can remove a test only when the test adds nothing: it passes whatever the code does, it checks a situation the code cannot reach or a step the fix removes, or another test on the same flow already covers its case.
4. **The fix is worth its complexity.** A fix may add code, such as a type, a helper or an explicit case, when it brings something a reader can name: the problem the reviewer saw goes away, the compiler catches a mistake it missed, or a duplicate goes. A fix fails this check when it adds a cast, `any` or a suppression comment, whatever it buys, or when it adds indirection or concepts and brings none of these, such as an interface with one implementation for a need nobody has, or a shared helper that takes flags to choose between the cases it merged.

The review never applies a finding about the docs folder or a project rule file. It puts the finding in the report as a docs proposal with its full text, for the user to rule on.

Nothing else is a reason to skip. A fix may rename, move and split code, change the signatures and interfaces between parts, and edit or add files outside the changeset, however many places it touches. A design file, a recorded departure, a design friction entry or a user decision that set the code another way does not stop the fix. A decision binds the outcome the user chose and the properties in check 2, not the shape of the code. A fix that extends what a decision set up does not undo the decision. A recorded departure or a design friction entry marks a place where the code and the program design disagree, and the review fixes that place. Design reconciliation brings the design files up to date afterwards.

When two fixes solve a finding and one is clearly better, apply it; when neither is, skip the finding and record both fixes. Apply a fix to every place in the repository where the same pattern appears, so the repository keeps one way of writing that pattern.

## Rounds

### 1. Establish the changeset

Load mahou:changeset for the repositories, the base, and the diff.

Then settle the conventions list, the sources the conventions reviewers check the change against. When the caller passes one, use it as given. When it does not, follow the wiki indexes, global and local, to the entries about the technologies the diff touches, and add the project's `AGENTS.md` and `.mahou/basics.md` when present. The wiki entry `design/red-flags` is always on the list, including when the caller passes one without it. Open every source on the list. Every fix has to follow them.

### 2. Dispatch the reviewers

Per repository, dispatch one reviewer per facet and one conventions reviewer per source on the list, all in a single message so they run together. Dispatch the test reviewer only when the diff adds or changes a test file; it edits and runs tests in a worktree of its own, so it never touches the checkout the other reviewers read.

Each reviewer is a general-purpose subagent that loads its skill and follows it, as `basics` says under Subagents.

| Facet | Skill | Looks for |
|---|---|---|
| Reuse | `mahou:reuse-reviewer-agent` | new code re-implementing something the codebase already has |
| Simplification | `mahou:simplification-reviewer-agent` | redundant or derivable state, copy-paste with variation, deep nesting, dead code left behind |
| Efficiency | `mahou:efficiency-reviewer-agent` | redundant computation, repeated I/O, independent work run sequentially, closures pinning large scopes |
| Altitude | `mahou:altitude-reviewer-agent` | special cases layered on shared infrastructure where the mechanism underneath should generalize instead |
| Tests | `mahou:test-reviewer-agent` | added or changed tests that pass when the behaviour breaks or fail when only the internals change |
| Conventions | `mahou:conventions-reviewer-agent`, one per source | departures from the one wiki entry or rule file it is given |

Give each reviewer the repository's absolute path, the base, the diff, a findings path of its own and, from the second round on, the ledger (step 4). Give each conventions reviewer its source's path as well. Reviewers write their findings to the file and return the path and a count, because the tool truncates a long report sent as a message body.

Every round spawns fresh reviewers. A reviewer that has seen its own last report defends that report and raises again the findings the last round skipped. A reviewer resumed per facet learns only about its own facet's fixes, so it can undo a fix from another facet.

### 3. Apply the findings

Read every findings file and collapse findings that different facets raised about the same line or mechanism. Drop a finding that reverses a ledger fix or repeats a ledger skip. Put each remaining finding through Fix or skip, and record each skip with the problem the reviewer saw, the reviewer's reason for the change, and the check the fix fails. Name the input whose outcome changes or the property the fix breaks.

Then read every comment the diff adds against the project's comments rule, from a wiki entry, the project's `AGENTS.md` or a rule file; the reviewers do not flag comments. Remove or rewrite every comment the rule does not allow. When the project states no comments rule, say so and leave the comments.

Run the repository's linters and tests, scoped to the files you touched. The project's `AGENTS.md` usually names the commands; when it does not, detect them from the lockfile or manifest and say which you ran.

### 4. Record the round

Keep one ledger per repository at `agentic-review/<repo>.md` in the change's scratch folder. Append a section per round. List every fix with its file, its line, the facet that raised it and the edit made. List every skip with its record from step 3, every dropped finding, and the linter and test results. Show the user the round's counts, one line per fix and each skip with its reason, then start the next round without waiting.

Stop when a round leaves no finding to apply or skip, or after the third round.

## Report

Report, per repository, each round's fixes and skips, the linter and test results, and the ledger path. Write each skip so the user can rule on it without asking back.

Then hand off to mahou:human-review.
