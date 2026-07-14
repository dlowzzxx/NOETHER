# Luna verification handoff - M1A + COSMOS

Status: **UNVERIFIED CURRENT DIFF.** Verify independently; do not inherit an EXEC claim.

## Three stop signs

1. **There is no post-refactor test claim.** The earlier M0 `30/30` result covers commit
   `5e6d6ade7bd59d890f9c4d14ec823750856464cf`, not the current changes to the brain, app shell,
   `/cosmos`, or `mcp/`. Treat every current file as unverified until your commands run.
2. **Learner-authorship provenance is not cryptographically or machine proven.** MCP tokens are
   deterministic SHA-256 integrity receipts. They detect later payload mutation; they do not prove
   which human/model authored a confirmation, prediction, or belief diff, and they are not HMACs,
   authentication, persistence, or temporal-order proof. A conforming but dishonest client can
   fabricate learner-looking fields. `mcp/README.md` must keep saying this plainly.
3. **Public HTTPS and ChatGPT Developer Mode are external gates.** Local MCP success cannot close
   H3c/H4a. ChatGPT needs a reachable HTTPS `/mcp`; the OWNER must actually have Developer Mode and
   must capture GPT-5.6 Sol visibly selected. Do not bypass a missing toggle or browser session.

## Expected review surface

Start with the diff commands below and include any extra file they reveal. Expected surface:

- Brain/contract: `AGENTS.md`, `BRIEF.md`, `RULES.md`, `SPEC.md`, `TASKS.md`, `DESIGN.md`,
  `DECISIONS.md`, plus new `M1-ARCHITECTURE.md`, `COSMOS.md`, and `PINN-REVIVAL.md`.
- COSMOS/app integration: `app/app/cosmos/{page.tsx,cosmos-lab.tsx,cosmos.module.css}` plus the
  `/cosmos` entry link/style changes in `app/app/noether-lab.tsx` and `app/app/globals.css`.
- MCP companion: `mcp/package.json`, lockfile, README, `server.ts`, `node-server.ts`, the Worker
  handler if present, `src/{schemas,core}.ts`, `public/noether-widget.html`, and
  `tests/{core,server}.test.ts`.
- This handoff is review guidance, not evidence of a pass.

## Exact command pass (PowerShell)

Run from a fresh terminal. Preserve command, exit code, and relevant output in the report.

```powershell
$ErrorActionPreference = 'Stop'
Set-Location 'C:\dev\BuildWeek\noether'
git status --short
git diff --name-status
git diff --stat
git diff --check

Push-Location app
npm.cmd ci --ignore-scripts
npm.cmd test
npm.cmd run lint
npx.cmd --no-install tsc --noEmit
Pop-Location

Push-Location mcp
npm.cmd ci --ignore-scripts
npm.cmd test
npx.cmd --no-install tsc --noEmit --allowImportingTsExtensions --module NodeNext --moduleResolution NodeNext --target ES2022 server.ts src/core.ts src/schemas.ts tests/core.test.ts tests/server.test.ts
Pop-Location
```

If dependency installation is blocked by the network, record that as an environment limitation;
do not relabel an old `node_modules` run as a clean-install pass.

Static safety/provenance probes:

```powershell
Set-Location 'C:\dev\BuildWeek\noether'
rg -n -i "openai_api_key|session.?cookie|chatgpt\.com/backend-api|\bsk-[a-z0-9]" mcp app/worker app/app app/lib
rg -n "innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function|document\.write|fetch\(|WebSocket|localStorage|sessionStorage|document\.cookie" mcp/public/noether-widget.html
rg -n "ui/initialize|ui/notifications/tool-result|textContent|event\.source" mcp/public/noether-widget.html
rg -n -F 'C:\dev\BuildWeek\chats' app mcp AGENTS.md BRIEF.md COSMOS.md DESIGN.md M1-ARCHITECTURE.md PINN-REVIVAL.md RULES.md SPEC.md TASKS.md
```

Expected: the first, second, and private-path probes return no production hit; the MCP bridge probe
finds initialization/result handling, `textContent`, and parent-source checking. Inspect every hit,
including comments and fixtures; a grep exit code of 1 means no match, not command failure.

Local transport smoke test, in two terminals after the automated suite:

```powershell
# Terminal A
Set-Location 'C:\dev\BuildWeek\noether\mcp'
$env:PORT = '8787'
npm.cmd start
```

```powershell
# Terminal B
$health = Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:8787/'
if ($health.StatusCode -ne 200 -or $health.Content -ne 'NOETHER MCP companion') { throw 'Health check failed' }
$preflight = Invoke-WebRequest -UseBasicParsing -Method Options 'http://127.0.0.1:8787/mcp' -Headers @{ Origin = 'https://chatgpt.com'; 'Access-Control-Request-Method' = 'POST' }
if ($preflight.StatusCode -ne 204) { throw 'MCP preflight failed' }
```

The in-memory MCP test remains the protocol discovery/tool-call check. Stop Terminal A after smoke
testing. A localhost URL is never evidence for H4a.

## Adversarial MCP matrix

Use temporary/scratch tests or extend the test file only if the final diff intentionally keeps the
new coverage. Report exact typed error codes, not merely "rejected."

- Interpretation: fabricated source quote; quote outside request; duplicate/unresolved thought
  links; extra property; authority/praise/truth language; ambiguous proposal with fewer than two
  semantic classes; materially duplicate candidates; oversized/openly out-of-domain request.
- Compilation: forged interpretation token; selected meaning/candidate mismatch; non-executable
  candidate; semantic-class/model-kind mismatch; missing learner prediction; extra verdict,
  tolerance, code, HTML, or executable field; NaN/Infinity; duplicate/missing experiment prediction.
- Evidence: altered committed world after token issuance; unsupported experiment; client-supplied
  threshold/verdict; short/non-finite solver output cannot enter through any tool argument; circular
  fixture remains `NON_DISCRIMINATING`, eccentric remains `DISCRIMINATING`; thresholds come only
  from shared deterministic contracts.
- Revision: forged evidence token; mismatched source semantic class; same-class/non-semantic edit;
  absent/blank belief diff; revision compilation incompatible with the target class; acceptance is
  not performed by the model/tool.
- Idempotence/statelessness: identical valid payloads yield identical receipts; no cross-request
  learner data persists; tool/resource discovery order and iframe URI remain stable.
- Widget: structured content reaches only text-safe DOM construction; no credential/network relay;
  malformed/missing structured content fails safely; all four stages render without treating a GPT
  proposal as learner-authored or engine evidence.

Explicitly record the boundary: schema shape and content-derived receipts can enforce consistency,
but not genuine human authorship or conversational chronology. Closing that gap would require a
trusted host assertion or authenticated state, neither of which exists in M1A.

## Browser and interaction pass

Run the app in another terminal:

```powershell
Set-Location 'C:\dev\BuildWeek\noether\app'
npm.cmd run dev
```

Check `/` and `/cosmos` at 1440x900 and 390x844, then keyboard-only and reduced-motion modes.

- M0 regression after the header/CSS refactor: complete CAPTURE -> FORK -> COMMIT -> both BREAK
  experiments -> both evidence explanations -> belief diff -> revision decision/run -> transfer.
  Evidence must remain sealed before learner commitment; the COSMOS link must not break the shell,
  focus order, mobile action row, replay, or complete-state immutability.
- COSMOS causality: ambiguity and hidden-mass sliders must each materially change trajectories;
  repeated untested continuation must visibly strengthen the falloff route; Ask Again and Circular
  Orbit must not claim discrimination; Eccentric Orbit must break the route while explicitly not
  crowning a winner. Every interaction must work by Tab/Shift+Tab, arrows, Space, and Enter.
- Epistemic labels must be visible without opening docs: user core intuition; prior-AI-originated
  attractor-valley language; `11D -> 1D` as **SPECULATIVE ANALOGY**; lensing as **STRUCTURAL
  ANALOGY - NOT LITERAL AI PHYSICS**. Color alone may not communicate result state.
- Inspect clipping, overlap, horizontal scroll, focus visibility, touch target size, and motion
  under `prefers-reduced-motion: reduce`. Do not infer mobile correctness from the desktop build.

Resolve or file these known contract-drift probes rather than overlooking them:

- The acceptance contract now says the fixture hook reuses the same frozen source phrase and returns
  to the M0 instrument; arbitrary learner-authored state transfer is deferred to M1. Confirm the UI
  does not imply that such transfer already happened.
- `DESIGN.md` forbids decorative starfields and broadly restricts gradients/glows/raw values. The
  COSMOS exception permits a causal lens/trajectory field, not generic scenery. Decide from the
  rendered result and source whether `starfield`, gradients/glows, and raw colors exceed that narrow
  exception; do not silently treat all cosmic styling as exempt.

## Brain and external-gate audit

- Credit language must say only: OWNER reports $100 Codex credit received; no API balance/key/spend
  authorization follows. ChatGPT, Codex, and API entitlements remain separate.
- Primary transport is official ChatGPT Apps SDK/MCP; Responses API is conditional and separately
  funded. No document may imply that ChatGPT login/OAuth grants standalone inference.
- GPT-5.6 is load-bearing only after a real host-model trace. The local fixture/MCP server does not
  establish the host model. Do not mark M1-2, H3c, H4a, or the event-qualification interpretation
  complete from local evidence.
- Public HTTPS deployment, Developer Mode availability, visible GPT-5.6 Sol selection, and written
  Devpost clarification remain external. Record them as gates, not software defects or passes.
- COSMOS claims remain analogy/speculation; PINN remains later gated work; no private transcript,
  prior PINN UI, Aetherion source/design, or AGI/Transformer-discovery claim enters the product.
- Task status must reflect evidence: M1-0/LUX-COSMOS-01A may move from claimed only after this review;
  M1-1 requires a real host semantic loop, not merely registered schemas.

## Required Luna report shape

Give one verdict for each: brain consistency, app regression, COSMOS interaction/accessibility,
MCP build/protocol, MCP adversarial authority boundary, secret/F11 sweep, and external gates. List
S0/S1/S2 findings with file/line, exact reproduction, expected behavior, and smallest repair. State
the post-refactor command totals from your run only. Never convert the three stop signs above into
passes without new evidence.
