# NOETHER ChatGPT companion (MCP Apps vertical slice)

This directory is an isolated, stateless ChatGPT Apps SDK companion for NOETHER. It lets the model already hosting the ChatGPT conversation propose typed semantic artifacts, while NOETHER's existing validators and deterministic physics engine retain authority over what is executable and what the evidence says.

It does **not** use an OpenAI API key, impersonate a ChatGPT browser session, read cookies, or relay a Plus account into a standalone site. Host-model selection and entitlement live in ChatGPT, outside this server.

## The enforced sequence

1. `propose_interpretations` accepts a raw hypothesis of at most 500 characters plus exact source quotes and competing meanings. It rejects fabricated quote anchors and authority language, then returns a content-derived interpretation token.
2. `compile_committed_world` requires that exact interpretation proposal and token plus a learner commitment receipt: the selected candidate and meaning, a verbatim confirmation, and the learner's own prediction. It verifies the semantic class against the source-anchored candidate and returns a content-derived committed-world token.
3. `run_deterministic_experiment` accepts only that committed world and one of NOETHER's two frozen experiment IDs. The shared Velocity Verlet/RK4 engine, reference evidence, thresholds, and discrimination rules are not tool arguments and cannot be set by the model.
4. `propose_semantic_revision` requires the exact deterministic evidence token plus a learner-authored belief diff. A revision must change semantic class and remains a proposal for the learner to accept, edit, or decline.

All four tools render the single canonical `../app/worker/noether-widget.html`, a dependency-free
MCP Apps iframe that changes from a meaning fork, to a paper commitment ledger, to an orbit
comparison, to a semantic before/after view. Keeping the widget inside the Sites Worker boundary
lets local development, typechecking, and deployment consume the same file.

The tokens are deterministic integrity receipts, not user authentication or cryptographic proof of who spoke. Conversation provenance still depends on ChatGPT following the server instructions and tool descriptions; production persistence/authentication is deliberately out of scope for this stateless slice.

## Run

Requirements: Node.js 22.13 or newer.

```powershell
npm.cmd install --ignore-scripts
npm.cmd test
npm.cmd run typecheck
npm.cmd start
```

The local MCP endpoint is `http://localhost:8787/mcp`; `GET /` is a health check. The production
Vinext Worker imports `worker-handler.ts`, so the same Sites deployment exposes `/mcp` over HTTPS
without a second host. A private Sites access policy still prevents ChatGPT from reaching that
endpoint; make the deployment public only with OWNER approval before connecting it in Developer
Mode.

No environment variables or credentials are required for this slice.

The public Worker transport is stateless and unauthenticated deterministic compute. It rejects
bodies over 64 KiB and JSON-RPC batches over four items before MCP dispatch, returns `no-store`,
and relies on the hosting platform for outer request-rate controls. It never triggers paid model
inference; ChatGPT owns host-model execution.

## Why this shape

The implementation follows OpenAI's current Apps SDK quickstart: `@modelcontextprotocol/sdk`,
`@modelcontextprotocol/ext-apps`, Zod schemas, `registerAppResource`/`registerAppTool`, and a
stateless transport at `/mcp`. Node uses `StreamableHTTPServerTransport`; the Sites Worker uses
`WebStandardStreamableHTTPServerTransport`. The widget uses the MCP Apps JSON-RPC bridge
(`ui/initialize` and `ui/notifications/tool-result`).

- [OpenAI Apps SDK quickstart](https://developers.openai.com/apps-sdk/quickstart)
- [Build an MCP server](https://developers.openai.com/apps-sdk/build/mcp-server)
- [Connect from ChatGPT](https://developers.openai.com/apps-sdk/deploy/connect-chatgpt)
