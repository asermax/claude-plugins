# Serving MCP 2026-07-28 from an Effect Worker

verified: 2026-12-10

Answers how to serve an MCP endpoint with effect 4.1.2's `McpServer` on a Worker that builds its routes on every request, what a 2026-07-28 request must carry, and what the server answers to older clients.

## Knowledge

- `McpServer.layerHttp` runs one long-lived server and keeps sessions in memory for the sessionful revisions (2025-11-25 and older), so it needs a host that survives between requests. `McpServer.layerHttpRequestScoped` runs a server inside each POST's scope and accepts only `McpProtocol.v2026_07_28`, the one sessionless protocol; a sessionful protocol in its list fails layer construction with `IllegalArgumentError`. Use it on a Worker.
- Request-level services the toolkit needs, such as a current user, come from `HttpRouter.middleware` (`Layer.provide(middleware.layer)` on the MCP layer), so the layer needs no per-request web handler. Its construction error is `IllegalArgumentError`; `Layer.orDie` keeps it out of a Worker's `fetch` error type.
- A 2026-07-28 POST carries the header `MCP-Protocol-Version: 2026-07-28`, an `Mcp-Method` header equal to the JSON-RPC method, an `Mcp-Name` header equal to `params.name` for `tools/call` and `prompts/get` (`params.uri` for `resources/read`), and `params._meta` with `io.modelcontextprotocol/protocolVersion` and `io.modelcontextprotocol/clientCapabilities` (`io.modelcontextprotocol/clientInfo` is optional). Without them the server answers 400.
- `server/discover` answers `supportedVersions`, `capabilities` and `instructions`; the server name and version sit in `result._meta["io.modelcontextprotocol/serverInfo"]`.
- An older client gets a 400 JSON-RPC error with code -32022 and `data.supported` when it names an unsupported version in the header, and a 400 for `initialize`. GET and DELETE answer 405 with `Allow: POST`.
- Claude Code 2.1.341 and pi 1.9.0 speak 2026-07-28 (pi falls back to `server/discover` when `initialize` is rejected).

## Sources

- `node_modules/effect/src/ai/McpServer.ts` (`layerHttp`, `layerHttpRequestScoped`, `addMcpHttpRoutes`) and `src/ai/internal/mcpRuntime.ts` (`selectHttpProtocol`) in effect 4.1.2, read 2026-12-10.
- A Worker serving five tools through `layerHttpRequestScoped` with a bearer middleware: the discover, tools/list, tools/call, 405 and 400 answers above, run against a local stack, 2026-12-10.
