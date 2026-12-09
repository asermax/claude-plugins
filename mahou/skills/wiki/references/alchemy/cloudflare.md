# Alchemy's Cloudflare provider locally

verified: 2026-12-08

Answers how Alchemy's Cloudflare provider runs a Worker and its D1 locally (`dev: true`): which port a Worker gets, how its bundle is built and reused, what local D1 accepts, and how a Worker's outbound HTTP reaches a local server in tests. Distilled from the alchemy and @alchemy.run/cloudflare 2.0.0-beta.85 source and from spikes run on it.

## Knowledge

- A Worker's local port is `dev.port` (default 1337). When the port is taken and `strictPort` is not set, Alchemy waits about 3 s for it, then serves on the next free port and logs "Port <n> is in use by another process; serving on <m> instead". With port `0`, the OS assigns a free port at once and Alchemy logs no warning. In both cases the deploy's `url` output has the real address.
- Alchemy reads the Worker's props when the Worker module loads. Set a port or any other prop that comes from an environment variable before the test imports the Worker module: in a vitest run, through `test.env` in the config, not from a helper that runs after the import.
- Each stage bundles the Worker itself, and Alchemy keeps no bundle cache. `bundle: false` with `main` pointing at a prebuilt folder deploys that folder byte for byte, so one build can be deployed to many stages. The bundler that writes such a folder without deploying is `WorkerBundle` from `@alchemy.run/cloudflare/Workers/Sources/Rolldown`, with `getCompatibility` and `getToolingCompatibility` from `@alchemy.run/cloudflare/Workers/Compatibility`. These module paths are undocumented and belong to a beta package. A prebuilt bundle contains the stage name given to the build, not the name of the stage that deploys it.
- Local D1 applies `migrations` and then `importFiles` on each deploy, each in its own session. It cannot start from an existing database file, because `clone` works only on live Cloudflare and the local provider generates a random database id.
- Alchemy's local runtime has no hook to intercept a Worker's outbound `fetch`. Redirecting a fixed HTTPS URL to a local server through `/etc/hosts`, port 443 and a certificate trusted with `NODE_EXTRA_CA_CERTS` works. Writing `/etc/hosts` and binding port 443 need root, so the redirect fails for a normal user and in unprivileged CI. Reading the upstream URL from config, with the real URL as the default, lets a test point the Worker at a plain HTTP server on a random port. The server listens on port 0, and the test reads the assigned port. Start that server and set the upstream URL variable before the stage deploys. Read the config in the Worker's init and pass the value into the code that fetches. A `Config` read inside a layer built at request time returned the default URL, and the Worker called the real one.

## Sources

- `@alchemy.run/cloudflare` 2.0.0-beta.85: `src/Workers/Worker.ts` (`dev.port`, `strictPort`, `bundle`), `src/Workers/LocalWorkerProvider.ts`, `src/D1/Database.ts`; `@alchemy.run/cloudflare-runtime` `src/core/proxy/WorkerProxy.ts` (port fallback and warning).
- Spikes, 2026-12-08: dev port 0, a prebuilt bundle deployed with `bundle: false`, a pre-migrated D1.
- Alchemy test stage, 2026-11-22: a cron Worker fetching a fixed HTTPS rates URL, first intercepted through /etc/hosts and port 443, which failed with EACCES as a normal user, then through a configurable URL and a local HTTP server.
