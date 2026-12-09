# Turbo's cache on GitHub Actions

verified: 2026-12-08

Answers how to keep Turbo's local cache between GitHub Actions runs, why a job can miss every task while its cache step reports a hit, and what else changes a task hash between runs. Distilled from a CI run's logs, Turborepo's GitHub Actions guide and a research round on turbo 2.11.

## Knowledge

- Turborepo's guide uses actions/cache for `.turbo`, with the key `<os>-turbo-<sha>` and the restore key `<os>-turbo-`. The guide's example has one job.
- Two jobs in one workflow that cache `.turbo` under the same key do not share the cache. GitHub cache entries are immutable. The first job to finish saves the entry, and the second logs "Unable to reserve cache with key …, another job may be creating this cache" and saves nothing. Every later run restores the first job's cache into both, so the second job misses every task on every run while its restore step reports a hit. Give each job its own prefix, such as `turbo-lint-<os>-<sha>` and `turbo-test-<os>-<sha>` with matching restore keys.
- actions/cache saves only when the job succeeds, and evicts entries unused for 7 days. A repository gets 10 GB by default. Turbo can bound its own folder with `cacheMaxAge` and `cacheMaxSize` in `turbo.json`. Both options are off by default.
- Remote caches let jobs share results task by task instead of one folder per key. Vercel Remote Cache is free on the Hobby plan and needs a Vercel team and OIDC or a token. `rharkor/caching-for-turbo` is an action that serves the remote-cache API on localhost over the GitHub cache and needs no account. Turbo reaches self-hosted servers, such as ducktors/turborepo-remote-cache, AdiRishi/turborepo-remote-cache on Workers and R2, and brunojppb/turbo-cache-server, through `TURBO_API`, `TURBO_TEAM` and `TURBO_TOKEN`.
- A root-package task (`//#<task>`) with no `inputs` hashes every tracked file outside the workspace packages, so Turbo misses that task's cache after any change to docs or workflows. Undeclared environment variables do not change a hash; variables in `env` or `globalEnv` do.

## Sources

- https://turborepo.dev/docs/guides/ci-vendors/github-actions
- https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows
- CI run, 2026-12-08: two parallel jobs on one key, the second failing to reserve the cache on every run.
