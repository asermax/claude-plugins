---
name: agentic-review
description: Refines the code in a change before a human reads it. On each repository it runs two independent passes of a correctness reviewer, four facet reviewers and one conventions reviewer per wiki entry and per project rule file, plus a test reviewer when the change touches tests. It fixes the findings both passes of a reviewer raise and the high-impact findings either pass raises, keeping the behaviour the design settles, and leaves the rest to the user. Typed by the user, or invoked by mahou:implement once a repository's code lands.
---

Load mahou:basics first. Then read `.mahou/agentic-review.md` if present.

# Agentic review

Reviews a change for bugs a user can reach, reuse, simplification, efficiency, altitude, tests that check behaviour, and conformance to the conventions the wiki holds, and fixes what the reviewers find without asking, inside the bounds below. The skill leaves every change uncommitted, so the user can read the whole review with one `git diff` and discard it as a whole.

## Fix or skip

`basics` says every decision belongs to the user. This skill is the exception. It drops a finding that fails check 1. It applies the fix of a finding that passes every check, and skips the finding for the user to rule on when the fix fails one of checks 2 to 5.

1. **The finding holds.** Read the code the finding points at and confirm the problem is in the current code. A finding about cost holds only when it names where the cost lands: the input size, how often the path runs, the I/O repeated. Drop a finding that rests on a guess about future use, such as a second caller nobody planned. Do not skip it.
2. **The behaviour stays.** No input the code can receive gets a different outcome: what a screen shows, what a response or an event carries, what gets stored. A difference that appears only in a state the code cannot reach, such as a screen that never renders before its data loads, does not count. Read the code that reaches the state, such as the callers of a function or what renders a view, and name the code that rules the state out; when you cannot, the state counts as reachable. A bug fix is the one change of outcome this check allows. It brings the outcome for the input the finding names to the outcome the design, the test-design rows or the definition settle, and changes no other outcome. A bug whose right outcome nothing settles, or whose fix needs a design change, fails this check and goes to the user.
3. **The design's properties stay.** The fix keeps the contracts that cross a deployable's boundary, such as requests, responses and events. It keeps each job in the deployable and the architectural layer that does the job now, such as the route, the service or the repository. A fix may move a job between functions or modules inside one layer. It leaves unchanged the public interface of every module that code outside the repository depends on, such as a package other repositories install by version. A fix neither adds, moves nor removes a member of that interface. It keeps every pattern the design defines for a reason the code alone does not show, such as a strategy pattern kept while only one strategy exists. Names, the shape of a control statement and whether logic sits in a helper are not patterns, even where the design spelled them out, so a fix may change them.
4. **The tested cases stay.** The fix neither adds a tested case nor removes one. How a test asserts its case can change, such as an expected value taken from the requirement instead of computed, or a mock moved from an internal helper to the boundary. A fix can remove a test only when the test adds nothing: it passes whatever the code does, it checks a situation the code cannot reach or a step the fix removes, or another test on the same flow already covers its case.
5. **The fix is worth its complexity.** A fix may add code, such as a type, a helper or an explicit case, only when a reader can verify the gain without the reviewer's argument: a duplicate goes, the compiler catches a mistake it missed, a state or branch goes away, or the same behaviour takes fewer lines. A fix fails this check when it adds a cast, `any` or a suppression comment, whatever it gains, or when it adds indirection or concepts and brings none of these, such as an interface with one implementation for a need nobody has, or a shared helper that takes flags to choose between the cases it merged.

The review never applies a finding about the docs folder or a project rule file. It puts the finding in the report as a docs proposal with its full text, for the user to rule on.

Nothing else is a reason to skip. A fix may rename, move and split code, change the signatures and interfaces between parts, and edit or add files outside the changeset, however many places it touches. A design file, a recorded departure, a design friction entry or a user decision that set the code another way does not stop the fix. A decision binds the outcome the user chose and the patterns in check 3, not the shape of the code. A fix that extends what a decision set up does not undo the decision. A recorded departure or a design friction entry marks a place where the code and the program design disagree, and the review fixes that place. Design reconciliation brings the design files up to date afterwards.

When two fixes solve a finding and one is clearly better, apply it; when neither is, skip the finding and record both fixes. Apply a fix to every place in the repository where the same pattern appears, so the repository keeps one way of writing that pattern.

## High impact

A finding is high impact when check 1 confirms it as one of these:

- **A bug a user can reach.** An input or action the code can receive gets a wrong outcome, and the finding names both.
- **A cost that grows with data or traffic.** A query per item in a list, a query with no limit on a table that grows, a filter on a column with no index, quadratic work over data that grows, work repeated per render or per request, independent calls awaited one after another, blocking work on a request path or at startup, or a long-lived object holding large data.

A high-impact finding goes through Fix or skip even when only one pass raised it, and the report lists high-impact findings first, whether they were fixed or skipped.

## Review

### 1. Establish the changeset

Load mahou:changeset for the repositories, the base, and the diff.

Then settle the conventions list, the sources the conventions reviewers check the change against. When the caller passes one, use it as given. When it does not, follow the wiki indexes, global and local, to the entries about the technologies the diff touches, and add the project's `AGENTS.md` and `.mahou/basics.md` when present. The wiki entry `design/red-flags` is always on the list, including when the caller passes one without it. Open every source on the list. Every fix has to follow them.

Then read `status.md` in the change's scratch folder and the design, program-design and decision files it lists. They hold the patterns check 3 keeps. When the change has no scratch folder, the caller's brief is the only source of them.

### 2. Dispatch the reviewers

Per repository, dispatch two passes of the correctness reviewer, two passes of each facet reviewer and two passes of the conventions reviewer for each source on the list, all in a single message so they run together. Both passes of a reviewer get the same task, and neither sees the other's findings. Dispatch the test reviewer once, and only when the diff adds or changes a test file. The correctness and test reviewers edit and run tests in worktrees of their own, so they never touch the checkout the other reviewers read.

Each reviewer is a general-purpose subagent that loads its skill and follows it, as `basics` says under Subagents.

| Facet | Skill | Looks for |
|---|---|---|
| Correctness | `mahou:correctness-reviewer-agent` | bugs a user can reach, each reproduced by a test in a worktree when it can be |
| Reuse | `mahou:reuse-reviewer-agent` | new code re-implementing something the codebase already has |
| Simplification | `mahou:simplification-reviewer-agent` | redundant or derivable state, copy-paste with variation, deep nesting, dead code left behind |
| Efficiency | `mahou:efficiency-reviewer-agent` | redundant computation, repeated I/O, independent work run sequentially, closures pinning large scopes |
| Altitude | `mahou:altitude-reviewer-agent` | special cases layered on shared infrastructure where the mechanism underneath should generalize instead |
| Tests | `mahou:test-reviewer-agent` | added or changed tests that pass when the behaviour breaks or fail when only the internals change |
| Conventions | `mahou:conventions-reviewer-agent`, one per source | departures from the one wiki entry or rule file it is given |

Give each reviewer the repository's absolute path, the base, the diff, the paths of the design files from step 1, and a findings path of its own at `agentic-review/<repo>/<reviewer>-<pass>.md` in the change's scratch folder, with `a` or `b` as the pass. When the repository's ledger (step 5) holds an earlier run, give the ledger too. Give each conventions reviewer its source's path as well. Reviewers write their findings to the file and return the path and a count, because the tool truncates a long report sent as a message body.

Two blind passes of the same reviewer separate the findings its angle produces reliably from the ones a single run happened to raise. Pair findings only within one reviewer, never across reviewers, because each reviewer looks for something different.

### 3. Pair the passes

For each reviewer, pair the findings of its two passes that name the same line or mechanism and the same problem. A paired finding goes on to step 4. Put each finding only one pass raised through check 1, and send it on to step 4 when it is high impact. Every other finding only one pass raised goes in the report under "Raised by one pass" with its full text, and is not applied. A test reviewer finding counts as paired when it carries the test's output on the edit, and as raised by one pass when it is marked `not run`.

Then merge paired findings that different reviewers raised about the same line or mechanism. Drop a finding that reverses a fix or repeats a skip the ledger records from an earlier run.

### 4. Apply the findings

Put each finding that reached this step through Fix or skip, and record each skip with the problem the reviewer saw, the reviewer's reason for the change, and the check the finding or fix fails. Name the input whose outcome changes or the pattern the fix breaks.

Then read every comment the diff adds against the project's comments rule, from a wiki entry, the project's `AGENTS.md` or a rule file; the reviewers do not flag comments. Remove or rewrite every comment the rule does not allow. When the project states no comments rule, say so and leave the comments.

Run the repository's linters and tests, scoped to the files you touched. The project's `AGENTS.md` usually names the commands; when it does not, detect them from the lockfile or manifest and say which you ran.

### 5. Record the run

Keep one ledger per repository at `agentic-review/<repo>.md` in the change's scratch folder, with a section per run. List every fix with its file, its line, the reviewer that raised it and the edit made. List every skip with its record from step 4, every finding raised by one pass, every dropped finding with the check that dropped it, and the linter and test results.

## Report

Report, per repository, the high-impact findings with what happened to each, then the other fixes, the skips, the findings raised by one pass, the linter and test results, and the ledger path. Write each skip and each finding raised by one pass so the user can rule on it without asking back.

Then hand off to mahou:human-review.
