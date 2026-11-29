# Implementing a quick change

The input is a `quick-change.md` record from mahou:quick-change in place of design notes, a program design and test-design matrices. `implement` runs as written, with these replacements:

- **The inputs.** The record carries the change, the repositories and the git branch names. Ask only for what it does not carry: the subagent model and effort, and the tasks when the project tracks them. When the quick change has no task in the tracker, leave the Tracker states bullet out of the brief, so no subagent creates one.
- **The change**, in the brief: the path to the record and a summary of its Problem section and of each branch's behaviour and design. There are no design notes yet; design reconciliation updates the docs.
- **The program design** is each branch's program design in the record. The subagent reports departures from that section the way the brief says for a program design.
- **The tests** are the rows of the repository's matrix in the record's Tests section, with their `★` marks and `Deleted:` lines, read as the brief says.
- **A bug's reproduction row.** The subagent writes its test before the fix and checks that it fails because of the cause the record names. A test that fails for another reason, or passes, means the record's cause is wrong, so the subagent raises the mismatch between the test and the record's cause as a question.
- **Design reconciliation** runs mahou:write-documentation with the record's Docs section together with the drift it collects, so one pass brings the docs to what the record settled and to the code as it ended up.