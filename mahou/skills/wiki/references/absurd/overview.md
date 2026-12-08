# Absurd: spawning, keys, workflow steps and workers

verified: 2026-12-06

Answers how to use Absurd 0.5.1 (`absurd-sdk` for TypeScript and Python): spawning a task in the caller's own Postgres transaction, what an idempotency key blocks and for how long, running steps of one task in parallel and retrying only the failed ones, what a claim timeout does to a worker, sleeping until a time, cleaning up a queue and deleting one owner's tasks, and wiring the schema, the workers and an E2E test. Facts marked *verified* ran in spikes on Postgres 17; facts marked *asserted* come from reading the SQL, the SDK source or the docs.

## Knowledge

### What it is

- Absurd is a durable job queue and workflow engine that keeps everything in Postgres. One SQL file (`absurd.sql`) creates the `absurd` schema, its functions and one set of tables per queue: `t_<queue>` tasks (`params`, `state`, `idempotency_key`, ...), `r_<queue>` runs, `c_<queue>` checkpoints, `e_<queue>` events and `w_<queue>` waits, plus `i_<queue>` in partitioned mode. No foreign keys join them. Create each queue with `select absurd.create_queue('<queue>')`. *Verified; the tables beyond `t_`, `r_` and `c_` and the missing foreign keys asserted.*
- It has no LISTEN/NOTIFY. Workers poll at their `poll_interval` / `pollInterval`. It has no scheduler and no delayed spawn. `spawn_task` takes only the options `headers`, `retry_strategy`, `max_attempts`, `cancellation` and `idempotency_key`, so a spawned task is available at once. A task meant to run later sleeps instead (see Sleeping until a time). *Verified for polling and the missing scheduler; delayed spawn asserted.*
- The Python SDK is marked Alpha, and the project has one main author. *Asserted.*

### Spawning in the caller's transaction

- A spawn is an insert, so it commits and rolls back with the transaction it runs in. In TypeScript, the SDK's `absurd.spawn()` on a PGlite transaction or on a bound `pg` client worked, and so did raw SQL through Drizzle on node-postgres and PGlite. *Verified.*
- The SDK is not needed to spawn. Raw `absurd.spawn_task(queue, name, params, options)` through Drizzle's `tx.execute` works inside a node-postgres transaction; the idempotency key and `max_attempts` go in the options jsonb. *Verified.*

  ```ts
  await db.transaction(async (tx) => {
    await tx.insert(resources).values(resource);

    const options = { max_attempts: 5, idempotency_key: `notify:${resource.id}:${month}` };
    await tx.execute(sql`
      select task_id from absurd.spawn_task('resource-jobs', 'resource-changed',
        ${JSON.stringify(params)}::jsonb, ${JSON.stringify(options)}::jsonb)
    `);
  });
  ```

- A raw-SQL spawn without `max_attempts` in its options retries forever. *Asserted.*
- The Python SDK spawns on the connection it was built with and does not commit, so a spawn joins the caller's open transaction. *Asserted, transaction agnostic since upstream #51. A spawn on its own autocommit connection verified.*
- Spawning from a client that has not registered the task needs the queue named: `queue=` in Python, `{ queue }` in Node. *Verified.*

### Idempotency keys

- A key is unique per queue and is never released. A second spawn with the same key returns the existing task in every state, including after the task completed, until `cleanup_tasks` deletes the finished task. Cleanup runs only when something calls it, and the per-queue `cleanup_ttl` defaults to 30 days. *Dedupe after completion verified; the release rules asserted.*
- TypeScript's spawn result has `created` (false for a duplicate); Python's `SpawnResult` has no such field. *Verified.*
- No option dedupes only while a task waits, no call clears a key, and the docs show no coalescing pattern. A key that collapses several pending tasks for the same resource also blocks every later spawn for that resource. *Asserted.*
- The SDKs look tasks up only by task id (`get_task_result`). A check for a pending task by its params needs raw SQL on `absurd.t_<queue>`, which has `state`, `params` and `idempotency_key` columns. *Asserted.*
- Keys that work because they never release:
  - a time-derived key for a scheduled job, `monthly:<YYYY-MM>`, so every trigger after the first in a month is a no-op;
  - a key per period and owner, `<job>:<YYYY-MM>:<owner id>`, so one owner never gets two runs of a periodic workflow;
  - a key per resource and period on a side effect, `notify:<resource id>:<YYYY-MM>`, so the effect happens once per period even when the code that spawns it runs twice. In a TLA+ model, a check that read the period before taking the row lock sent two notifications without the key and one notification with the key. *Verified (model).*
  - a key per parent and child, `child:<parent task id>:<resource id>`, when a task spawns other tasks. A retried parent spawns the child tasks again, and the key collapses the repeats. `ctx.task_id` is on the Python context. *Verified.*

### Scheduled jobs

- With no scheduler, an outside timer spawns the job with a time-derived key. Four triggers for one month with `monthly:<YYYY-MM>` returned `created` true, false, false, false, and the job ran once. *Verified.* A timer that ticks every hour and spawns for the current UTC month works the same way. The docs' `cron.md` gives the time-derived key as the only dedupe pattern. *Asserted.*

### Sleeping until a time

- `absurd.schedule_run(queue, run_id, wake_at)` works only on a run that is running and raises an exception for a run in any other state. It sets the run to `sleeping`, clears `claimed_by` and `claim_expires_at`, sets `available_at` to `wake_at`, and sets the task to `sleeping`. `claim_task` takes runs that are `pending` or `sleeping` with `available_at <= now`, ordered by `available_at`, through the `(state, available_at)` index on `r_<queue>`. A sleeping run holds no worker slot and no connection, only its rows. *Asserted.*
- In Python, `ctx.sleep_until(step_name, wake_at)` and `ctx.sleep_for(step_name, seconds)` store the wake time as a checkpoint named after the step, call `schedule_run` with the remaining seconds and raise `SuspendTask`. The resumed run finds the checkpoint, the remaining time is zero or less, and the call returns. `SuspendTask` is one of the control exceptions the handler must let through (see Parallel steps and failing steps). *Asserted.*
- Spawn a task that has to run later right away, and make sleeping its first step. Spawn one wake-up task per owner and period, with the idempotency key `<job>:<owner id>:<YYYY-MM>`. Put the wake time in its params and leave out any per-change payload. When the wake-up task wakes, have it re-read everything for its owner. The key then collapses every later spawn for the same owner and period into the task already waiting, with nothing lost. When a change later moves out of that period, the wake-up task still runs once at its wake time. That extra run changes nothing as long as it sets values instead of adding to them. *Pattern built from the asserted facts above and from the program design of a change that replaced a monthly sweep with per-owner wake-ups. Not run.*

```python
async def handler(params, ctx):
    if params["wake_at"] is not None:
        await ctx.sleep_until("wake", datetime.fromisoformat(params["wake_at"]))

    resources = await ctx.step("resolve", lambda: load_owner_resources(params["owner_id"]))
    ...
```

### Steps, checkpoints, retries and the claim

- `ctx.step(name, fn)` stores the function's result as a checkpoint, one row per step in `c_<queue>`. A retried run replays the handler and returns stored results for completed steps without calling their functions. A step name used again in one run becomes `name#2`, `name#3`, so step names must be stable across attempts and unique within a run. *Verified.*
- Every run loads all of a task's checkpoints, and checkpoints go only when `cleanup_tasks` deletes the finished task. The docs advise spawning fresh tasks for recurring work over keeping one long-lived workflow. *Asserted.*
- Retries are per task, not per step. `max_attempts` defaults to 5 in the SDKs, `retry_strategy` is none, fixed or exponential, and without a strategy the retry is immediate. A step that raises fails the run; the task fails after its last attempt. *Asserted; the immediate retry with 5 attempts verified.*
- There is no `ctx.spawn`, no child workflow and no wait-for-all. `await_task_result` polls inside the worker's slot and needs the awaited task on a different queue. Events (`await_event`, `emit_event`) are durable, per queue, and work across languages through SQL. *Asserted.*
- The claim is 120 s by default in the SDKs (`claim_timeout` / `claimTimeout`). *Asserted.* Every checkpoint write extends it to `claim_timeout` from now, and `ctx.heartbeat(seconds)` extends it to `seconds` from now; `ctx.heartbeat()` with no argument extends by `claim_timeout`. A retry loop inside one step writes no checkpoint, so it does not extend the claim. *Verified.*
- An expired claim does nothing until another worker calls `claim_task`, which fails the run with `$ClaimTimeout` and starts the next attempt. Nothing stops the worker that held the claim. That worker keeps running the step, so two attempts can run the same step at once. Its next checkpoint write raises `FailedTask`, which the SDK swallows without logging. `set_task_checkpoint_state` checks only whether the run failed or the task was cancelled, so a worker whose claim expired but was not yet swept can still write checkpoints. *Verified.*

### Parallel steps and failing steps (Python)

- `asyncio.gather` over `ctx.step` calls with distinct names runs the steps in parallel inside one task, and each stores its own checkpoint. Five 0.5 s calls took 0.54 s with `gather` and 2.59 s in sequence; twenty took 0.63 s. A retry after a forced failure, or after a worker was killed with SIGKILL mid-gather, replayed the completed steps and ran only the rest. *Verified.*
- One step whose function gathers all the calls is as fast but stores one checkpoint, so a failure in any call re-runs all of them. *Verified.*
- `SuspendTask`, `CancelledTask` and `FailedTask` subclass `Exception`. A bare `except Exception` around `ctx.step`, or `gather(..., return_exceptions=True)`, captures them too, and a handler that swallows `FailedTask` goes on to complete a run it no longer owns. Re-raise all three. *Verified.*
- `gather(..., return_exceptions=True)` lets the other steps finish and checkpoint while the failed step has none. Raising at the end of the handler retries only the failed steps on the next attempt; returning instead completes the run with the failures ignored. *Verified.*
- A plain `gather` fails the run on the first error but does not cancel the sibling steps. They keep running their side effects, Absurd rejects their checkpoint writes without a log line, the next attempt runs all of them again, and with the immediate retry a sibling can run in both attempts at once. *Verified.*
- Letting a sequential handler fail re-runs the failed step and every step after it. *Verified.*
- When a step's own retries can outlast the claim, heartbeat for the backoff plus the claim before each wait. `ctx.heartbeat()` with no argument is not enough when the backoff is longer than `claim_timeout`. *Verified.*

Parallel steps, retrying only the failed ones:

```python
from absurd_sdk import CancelledTask, FailedTask, SuspendTask

SDK_CONTROL = (SuspendTask, CancelledTask, FailedTask)

async def handler(params, ctx):
    resources = params["resources"]
    results = await asyncio.gather(
        *(ctx.step(f"process:{r['id']}", lambda r=r: process(r)) for r in resources),
        return_exceptions=True,
    )

    failures = {}
    for resource, result in zip(resources, results):
        if isinstance(result, SDK_CONTROL):
            raise result
        if isinstance(result, BaseException):
            failures[resource["id"]] = repr(result)

    # raising retries only the failed steps on the next attempt; returning ignores them
    if failures:
        raise RuntimeError(f"steps failed: {sorted(failures)}")

    return {"processed": len(resources)}
```

Sequential steps that complete the run with a failure recorded:

```python
for resource in resources:
    try:
        await ctx.step(f"process:{resource['id']}", lambda: process(resource))
    except SDK_CONTROL:
        raise
    except Exception as err:
        failures[resource["id"]] = repr(err)
```

A retry loop inside a step, with the claim covering each backoff:

```python
async def process_with_retry(ctx, resource, tries=3, backoff=0.2):
    for attempt in range(1, tries + 1):
        try:
            return await process(resource)
        except ProcessError:
            if attempt == tries:
                raise
            delay = backoff * 2 ** (attempt - 1)
            await ctx.heartbeat(int(delay) + claim_timeout)
            await asyncio.sleep(delay)

await ctx.step(f"process:{resource['id']}", lambda: process_with_retry(ctx, resource))
```

- The handler's `ctx` uses the worker's single connection, so concurrent checkpoint writes share it. Twenty at once worked; the 0.03 to 0.13 s above the slowest call is those writes running one at a time. *Verified.*

### One workflow per owner

- A task that fans out over several resources can be one workflow instead of a parent spawning child tasks. A first step resolves the resources and stores the list, then one step per resource runs in parallel with the pattern above. A crash or a failed step repeats only the steps without a checkpoint. A periodic job spawns one such workflow per owner, keyed `<job>:<YYYY-MM>:<owner id>`. *Design built from the verified parts above; no spike ran the whole design.*
- A side effect owned by another runtime, such as an email sent from the app, goes on its own queue. The code that decides on the side effect spawns the task in that code's transaction, and the other runtime's worker claims the task. *Verified (Python workflow on one queue, a Node worker on another).*

### Workers

- Node: `new Absurd({ db: pool, queueName })`, `absurd.registerTask({ name }, handler)` and `absurd.startWorker({ workerId, concurrency, pollInterval, claimTimeout, onError })`, about ten lines, on the app's existing `pg.Pool`. A Node worker handles tasks that Python spawned. *Verified.*
- Python: `AsyncAbsurd(conn, queue_name=...)`, `@app.register_task(name)` and `await app.start_worker(worker_id=..., claim_timeout=..., concurrency=..., poll_interval=...)`. Binding SIGTERM and SIGINT to `app.stop_worker` stops the worker cleanly. *Verified.*

### The schema as a migration

- Neither SDK bundles `absurd.sql`. Vendor the file into the app's migrations. *Verified.*
- The file has no statement breakpoints. Drizzle's node-postgres migrator sends it as one parameterless query, which node-postgres runs over the simple query protocol, and it applied in under a second inside the migrator's transaction. Drizzle's PGlite migrator rejects the same file with "cannot insert multiple commands into a prepared statement". *Verified.* Running it through the PGlite migrator needs the file split by hand with `--> statement-breakpoint`, because function bodies contain semicolons. *Not tried.*
- A TanStack Start production build (Nitro) inlines `absurd-sdk` into `.output` with no configuration. *Verified.*

### Cleanup and deleting an owner's tasks

- `absurd.set_queue_policy(queue, '{"cleanup_ttl": "30 days"}')` sets one queue's retention. A migration can call it right after `create_queue`. The policy also takes `cleanup_limit`, the batch size, which defaults to 1000. *Asserted.*
- `absurd.cleanup_all_queues()` runs one batch on every queue with that queue's `cleanup_ttl` and `cleanup_limit`, and returns `queue_name`, `tasks_deleted` and `events_deleted` per queue. Call it until it deletes nothing. `absurd.cleanup_tasks(queue, ttl_seconds, limit)` cleans one queue. Both delete only tasks that completed, failed or were cancelled longer ago than their queue's `cleanup_ttl`. *Asserted.*
- No foreign keys join a queue's tables, so deleting one owner's tasks, as a hard delete of a user's data does, has to clear each table directly. Select the task ids from `t_<queue>` by `params`, then delete their rows from `c_`, `r_`, `w_` and `t_`, and from `i_` in partitioned mode. This delete reaches pending and sleeping tasks, which cleanup never deletes, as long as every task carries the owner id in its params. *Asserted.*

### E2E with Playwright

- A Python worker runs as a second Playwright `webServer` with no `url`, only `wait: { stdout: /<worker ready line>/ }`, and Playwright accepts it. Playwright starts every webServer at once, so the worker starts during the app's build. The worker polls the app's readiness route and connects only after a 200. On shutdown Playwright sends the worker SIGTERM. *Verified (21 of 21 runs, including 10 on 8 workers at once).*
- The test waits for the worker's effect with `expect.poll` on a test-only route that exposes the result. The effect arrived 0.1 to 0.4 s after the save with 0.25 s polling on both workers. *Verified.*

### Ordering and repeats

- Absurd makes no ordering promise between tasks. *Asserted.*
- A handler's writes and the task's completion are separate transactions, so a crash between them runs the handler again. Make the handler safe to repeat: a write that sets a value instead of adding to it, or the task's key recorded in the same transaction as the change. A primary key on applied task ids worked. *Verified.*

## Sources

- Absurd 0.5.1: `absurd.sql`, the TypeScript and Python SDK source, the Python SDK wheel (`absurd-sdk` 0.5.1, `absurd_sdk/__init__.py`), and the docs (`cron.md`): https://github.com/earendil-works/absurd
- Spikes, 2026-12-05 and 2026-12-06: Absurd against other Postgres-backed queues on Postgres 17 (atomic spawn from Node, Python and Node workers, a monthly key, dedupe after completion, retry); parallel and failing steps in one task on Postgres 17 (gather, return_exceptions, SIGKILL mid-run, claim expiry with and without heartbeat); a TanStack Start app spawning through Drizzle with a Node worker and a Python worker under Playwright
- A TLA+ model of a once-per-period notification spawned with a key, 2026-12-06
- A program design, 2026-12-06, that replaced a monthly sweep with per-owner wake-ups
