# NOETHER Curiosity Engine companion (MCP)

## Use it in ChatGPT

1. Open a **new** ChatGPT conversation and enable the NOETHER connector from the Apps/Tools menu.
2. Start with: **“Use NOETHER to map this question. Show me the different meanings and stop before choosing a world: …”**
3. ChatGPT should show two or more branches and ask which one you mean. Choose one in your next message.
4. Only then ask it to open a matching checked-in world or design a bounded learning probe.
5. For a checked-in world, say **PLAY THIS** (or simply **play**). ChatGPT must call `run_world`, show the deterministic outcome and measurements, and include the hands-on site link. It must never answer that execution is unavailable.

The connector is not a separate chatbot or a login bridge. GPT runs in ChatGPT; these six tools give it NOETHER’s source, choice, activity, execution, and deterministic-authority rules. The public site teaches predict → measure → diff; the ChatGPT Question Lab applies it to any learner question.

This directory is an isolated, stateless ChatGPT Apps SDK companion for NOETHER. It lets the model already hosting the ChatGPT conversation propose typed semantic artifacts, while NOETHER's existing validators and deterministic physics engine retain authority over what is executable and what the evidence says.

It does **not** use an OpenAI API key, impersonate a ChatGPT browser session, read cookies, or relay a Plus account into a standalone site. Host-model selection and entitlement live in ChatGPT, outside this server.

## The bounded tool surface

1. `map_question` accepts one exact learner source plus a question node and two to six materially different, source-anchored branches. Every branch is routed toward either a checked-in world or a bounded learning probe.
2. `bridge_concepts` keeps a proposed shared structure, the point where the analogy breaks, and a named discriminator visible together. Every source claim carries exact quote offsets.
3. `configure_world` validates one `pressure.v1`, `mission.v1`, or `orbit.v1` base-pack proposal against the shared Curiosity Engine `WorldProposalSchema` and deterministic compiler. It rejects unknown or rejected source nodes, extra or cross-family fields, unsafe values, and no-op patches. Validation deliberately runs no evidence.
4. `run_world` reuses that exact accepted proposal after learner consent and executes the checked-in deterministic model. It returns a scoped outcome, measured/derived quantities, model limits, and a hands-on public URL. For the example `[0, 0.8]` orbit launch, it computes the conic and reports whether periapsis crosses the declared body surface.
5. `design_learning_probe` turns a selected non-world branch into a prediction-first activity with one change, held-fixed conditions, one measurement, exactly two separating outcomes, explicit limits, and a reflection prompt.
6. `challenge_claim` separates exact source items, inferences, and speculations, then proposes a discriminating next test without issuing a truth verdict.

All six tools are strict, read-only, non-destructive, closed-world data tools with exact input and
output schemas. The old hypothesis-ledger resource remains temporarily available for transport
compatibility but is intentionally not attached to any of them; it is not the Curiosity Engine UI.

MCP v0.4.0 also accepts the cached v0.3.0 `unsupported_useful`/`missingExperiment` branch shape and
normalizes it to the current `learning_probe_candidate`/`probeSeed` contract. This compatibility
path prevents an older ChatGPT connector cache from dead-ending after the public server updates;
fresh connectors continue to receive the current contract.

The endpoint is stateless. Conversation provenance still depends on ChatGPT supplying exact source
text and offsets; production persistence/authentication is deliberately out of scope for this slice.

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
`WebStandardStreamableHTTPServerTransport`. The retained legacy resource uses the MCP Apps
JSON-RPC bridge, but the four Reset-3 tools return structured data only.

- [OpenAI Apps SDK quickstart](https://developers.openai.com/apps-sdk/quickstart)
- [Build an MCP server](https://developers.openai.com/apps-sdk/build/mcp-server)
- [Connect from ChatGPT](https://developers.openai.com/apps-sdk/deploy/connect-chatgpt)
