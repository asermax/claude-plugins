# Local test stages with @alchemy.run/test

verified: 2026-12-08

Answers what a per-file test stage costs with @alchemy.run/test on its local Cloudflare runtime, which ways of reducing that cost work, and what breaks when test files share a stage. Distilled from two spikes on alchemy and @alchemy.run/test 2.0.0-beta.85 with vitest 5.1, 16 test files and 4 workers.

## Knowledge

- `Test.make({ dev: true, providers, stage, state: Alchemy.localState() })` from `@alchemy.run/test/Vitest` registers file-level hooks: `beforeAll(deploy(Stack))` and `afterAll(destroy(Stack))`. It has no shared-stage or per-worker mode, and it cannot run outside a test file, because it registers vitest hooks. A deploy outside a test file, such as in a vitest `globalSetup`, needs `Core.makeSidecarHandle`, `Core.makeDeploy` and `Core.run` from `@alchemy.run/test/Core`, which are not documented.
- One local stage deploy took about 7.3 s on a 16-core machine: about 3.9 s building the Worker bundle, about 1.7 s for D1, about 1.4 s for the plan and the sidecar, and about 0.3 s starting workerd. Each D1 session, the migrations or one import file, boots its own workerd for about 0.35 s. On a 4-vCPU CI runner with 4 stages deploying at once, each stage deploy took 16 to 34 s in the logs.
- Every stage rebuilds the same Worker bundle (about 12 MB), because Alchemy writes the stage name into the generated entry module, which changes the chunk hashes. [Building the bundle once and deploying it to every stage](cloudflare.md) cut the run time of a 16-file suite by about a third.
- Starting D1 from an already migrated copy saves at most about 0.4 s per stage. Each D1 session costs a workerd boot, and a scheme that keeps the fixture import skips only one session.
- Several test files sharing one stage at once fail with `database is locked: SQLITE_BUSY`, even when their data does not overlap. Each test process opens its own local D1 gateway onto the same sqlite file. The same files pass run one at a time. One stage per vitest worker passes. The files in one worker then share a database: fixtures need unique keys, emails included, and assertions on whole tables or shared rows need a private stage.
- Alchemy never cleans the project's `.alchemy` folder. Each destroyed stage leaves its bundle under `.alchemy/bundles/` and the D1 gateways leave folders under `.alchemy/local/cache/`. It reached 3 GB after about 13 local runs of 16 files. A `globalSetup` teardown that removes the folder after the run keeps its size bounded. CI runners start with no `.alchemy` folder.

## Sources

- Spikes, 2026-12-08: per-file, shared and per-worker stages, a prebuilt bundle and a pre-migrated D1, timed unpinned and under `taskset -c 0-3`.
- `@alchemy.run/test` 2.0.0-beta.85 source: `src/Vitest.ts` (`make`), `src/Core.ts` (sidecar, deploy, default stage).
