# Model check

The strategy for questions about a thing that moves between states, where reading the code or the design cannot tell whether a rule always holds: a lifecycle with retries, a workflow two actors drive at once, a protocol where messages arrive late or twice. Adapted from pstack's `statechart` skill.

Each round writes or changes a TLA+ model of the states, runs the TLC model checker over every reachable state, and brings back the shortest path to each state that breaks a rule. The user reads the paths and decides, for each one, whether the system is wrong or the rule is.

## When to propose a model check

Propose a model check only for a flow that shows at least one of these signals:

- **A shared thing.** Several people or processes see or act on the same thing, such as a record, a session or a room.
- **Changes from outside.** What one person or process sees or can do depends on something it did not do: another person's or process's action, a timeout, a notice or a background job.
- **Explicit states.** The thing being modeled has states of its own, and the states change what the thing allows or what a person sees. The states every flow has, such as loading while data is fetched or an error after a failed request, do not count.
- **Races.** Two actions can act on the same thing at once, or in either order.
- **Messages that belong to the thing.** Notices, retried uploads and other messages of the thing being modeled can arrive late, twice or not at all. Ordinary requests and their network failures do not count.

## Running TLC

The strategy needs TLC. Look for it on the machine before the first round. TLC comes either as a `tlc` command on the `PATH` or as a `tla2tools.jar` run with `java -cp <path>/tla2tools.jar tlc2.TLC`. A package or an editor extension usually puts the jar outside the `PATH`. Also look in the places installs usually go: the packages the system's package manager lists as installed, the shared Java folders such as `/usr/share/java` and `/usr/local/share/java`, `/opt`, the user's local data folder such as `~/.local/share`, and the folders of editor extensions that bundle TLA+, such as the TLA+ extension for VS Code. Check each place with its own command, so a place that does not exist does not stop the others. When none of them has TLC, offer the user to install it, and install it only once they agree.

Run TLC with one worker, so a path reads the same on every run.

- **Give every run its own state folder** with `-metadir`, on a disk with room, and delete it when the run ends. Two runs started in the same second share TLC's default folder, and a killed run leaves gigabytes behind, since it never reaches its own cleanup. Before the spike ends, look for state folders left in the spike's folder, the temporary directory and wherever a run was pointed, and delete them.
- **Run independent configs in parallel**, each its own TLC process with one worker. Record each process id from TLC's output header and stop a run by that id.
- **Start TLC as a background command** and wait for it with a loop on its output file. A run can last longer than a foreground command is allowed to.
- **Keep a trace printer.** Some TLC versions have no `ALIAS` and no JSON trace dump; a small script in the spike's folder turns TLC's trace into one readable block per step.

## Writing the model

The model lives in the spike's folder, next to its config and TLC's output.

- **Every rule the user agreed to is an `INVARIANT`.** A rule can be about what a screen shows, a stored value, a result or a message sent. When the model has no variable for a rule, add the variable. Never weaken a rule so it holds; a rule that should not hold is a question for the user.
- **`Next` is a disjunction of named actions**, such as `Submit \/ Approve \/ Pay \/ RetryWebhook`, so each step in a path carries the name of what happened. A `Next` written as one block names every step `Next`.
- **A correct end state is not a deadlock.** TLC reports a state with no step out as a deadlock. Add an action that holds only in the end states and changes nothing, such as `Done == phase \in {"paid", "failed"} /\ UNCHANGED vars`.
- **Keep the model small.** Small constants, or a `CONSTRAINT`, so the run finishes. A model with no bound on its states runs without end.
- **Bound every parameter before the first run.** Each value, date, entity and currency multiplies the number of states TLC explores at every step. Start with one or two of each as constants in the config, and widen only what a path needs.
- **Model a request that reads, computes and then writes as two steps**, a check and a write, with whatever it computed fixed at the check. A design that reads, computes and then writes in one batch can let a second request run in between, and only a model that splits the check from the write finds that interleaving.
- **Give each suspected cause of a broken rule a switch constant**, and rerun with all but one switched off. TLC reports only the shortest path to a broken rule, so for a rule with several causes, TLC reports one cause until you switch the others off.
- **Known TLA+ errors**: a bound in a set comprehension cannot depend on another bound variable (use `UNION` over the outer one), and comparing a string with a record fails at run time (use a record for the idle value too).
- **Model only what the question needs.** A call in flight whose return changes nothing is not a state.

## A round

1. Run TLC on the config as written.
2. When a rule breaks, keep TLC's trace for it, remove that rule from the config and run again, until no rule breaks or a run stops at its bound. A rule a run did not reach is listed as not checked: it can hold or break.
3. Draw the result with superpowers:mermaid as one `stateDiagram-v2`:
   - Label each state with what the user sees or cares about ("Paying", "Lease held, write pending"), never a variable name.
   - Label each arrow with what happens as the user sees it ("you press pay", "the webhook is retried"), never the action's name. A step possible only under a condition ends its label with the condition in brackets, such as `you press pay [while the file loads]`.
   - Colour a state that breaks a rule red with a `breaks` class, and a state where only some of the model states behind it break a rule amber with a `mayBreak` class. Never merge two states that break different rules.
   - Aim for about 20 arrows. Merge labels that behave the same before hiding steps; when a step is hidden, keep every state reachable and say which steps the chart hides.
4. Under the chart, one line per broken rule: the rule as the user said it, and the shortest path as numbered steps in the arrows' words.

The next round changes one thing: a rule the user rewrote, a state the user says is missing, a step the model got wrong.

## Replaying the paths

A model is not the real thing, so the spike is not over when the chart is drawn. When the model describes code that exists, replay each path against that code, as a test or a live repro, one step per action. A path that does not reproduce means the model is wrong until shown otherwise. When the code does not exist yet, each path goes back to the design as a question.

## Findings

Per broken rule: the rule, the path, whether the replay reproduced it, and the user's call on it. Also what the model leaves out, the rules not checked, and the command that runs TLC again.
