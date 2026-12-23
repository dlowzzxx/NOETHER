# Luna verification — M1A + COSMOS

**Date:** 2026-07-14

**Role:** VERIFIER only. No product, planning, or source fixes were made.

**Scope:** current `5e6d6ad..5dc3b2a` surface, including the M1A/COSMOS changes and the
deployment commit. The handoff in `reviews/018-luna-m1a-cosmos-verification-handoff.md` was
read in full, followed independently, and not treated as evidence.

## Verdict

**NOT GREEN. No S0 found, but three S1 findings remain.** The deterministic M0/app and MCP
unit suites pass after clean installs, and the MCP authority boundary is strong for mutation,
schema, numerical, and learner-order checks. The current public app runtime is not usable,
however: the development Worker path is denied by the widget `?raw` import, and the production
server returns 404 for the client JS/CSS assets, so the browser receives server HTML without
hydration or styling. Two interpretation-domain gaps also violate the M1-1 acceptance contract.

## Required verdicts

| Area | Verdict | Evidence |
|---|---|---|
| Brain/contract consistency | PASS, with gates open | Entitlement, authorship, analogy, fixture, and host-model boundaries are stated honestly. No document closes H3c/H4a/M1-2 or claims a host trace. |
| App regression | FAIL | `30/30` app tests pass, but `npm run dev` exits on the Worker `?raw` import; `vinext start` serves HTML while client assets 404 and hydration fails. |
| COSMOS interaction/accessibility | FAIL | SSR DOM has labeled sliders, experiment buttons, SVG title/description, visible epistemic labels, and reduced-motion CSS. Browser interaction cannot run because the client module does not load; mobile/reduced-motion behavior therefore cannot be accepted as verified. |
| MCP build/protocol | FAIL | `9/9` tests, in-memory discovery, HTTP `initialize` 200, health 200, and CORS preflight 204 pass. The required MCP TypeScript command cannot run because the package has no local TypeScript or Node types; the app Worker dev path is also denied. |
| MCP adversarial authority boundary | FAIL | All mutation/schema/engine/revision attacks tested were rejected or classified correctly, but materially duplicate candidates and an openly out-of-domain request are accepted. |
| Secret/F11 sweep | PASS for credentials and relay; S2 path-hygiene finding below | No production credential hit, no widget network/credential relay, no unsafe DOM sink. The only secret-regex hit is a test assertion; the private-path probe hits a documentation string in `BRIEF.md`. |
| External gates | OPEN / UNVERIFIED | No local or private deployment evidence is treated as public HTTPS, Developer Mode, GPT-5.6 Sol selection, H3c, H4a, H4c, or a live host trace. |

## Findings

### S1-1 — Current production server drops all client assets

- **Files/lines:** `app/package.json:10-14`; generated asset names are referenced by the
  server-rendered HTML, with files present under `app/dist/client/assets/`.
- **Reproduction:** run `npm.cmd run start` in `app`. `GET /` returns 200 and references
  `/assets/index-B8Uh5j_f.css` and `/assets/index-DaTG04Ht.js`. Direct requests to the CSS
  asset return `404 Not Found`; the browser console records
  `Failed to fetch dynamically imported module: .../assets/index-DaTG04Ht.js`.
  The screenshot is default unstyled HTML, and slider/button state remains unchanged because
  React never hydrates.
- **Expected:** the configured local production server and deployed Worker serve the client
  assets referenced by the HTML, so `/` and `/cosmos` are styled and interactive.
- **Smallest repair:** correct the Vinext/Worker static-asset root or start/deploy packaging so
  `/assets/*` maps to the matching `dist/client/assets/*`; add a smoke assertion for one CSS and
  one JS asset plus a browser hydration check.
- **Impact:** the public instrument and COSMOS field are not an interactive product in this
  current runtime.

### S1-2 — Worker development boot and app typecheck reject the MCP widget import

- **Files/lines:** `mcp/worker-handler.ts:3`; `app/tsconfig.json:26-36`.
- **Reproduction:** `npm.cmd run dev -- --host 127.0.0.1` exits with
  `Error: Denied ID C:/dev/BuildWeek/noether/mcp/public/noether-widget.html?raw`.
  `npx.cmd --no-install tsc --noEmit` in `app` reports
  `../mcp/worker-handler.ts(3,24): error TS2307: Cannot find module
  './public/noether-widget.html?raw'`.
- **Expected:** the documented app development command starts the Worker and the required
  app typecheck covers the shared MCP handler without unresolved module errors.
- **Smallest repair:** use a Worker/Vite-supported raw-HTML import with an included ambient
  module declaration, or generate/import the widget through a supported asset path; then add a
  dev-boot and typecheck assertion to the M1 gate.

### S1-3 — Interpretation validation accepts materially duplicate and openly out-of-domain proposals

- **Files/lines:** `mcp/src/schemas.ts:36-60`; `app/lib/noether/contracts.ts:374-482`.
- **Reproduction:** direct calls to `proposeInterpretations` accepted both of these:
  1. the canonical ambiguous proposal with the second candidate copied from the first, only
     changing its id and semantic class; result: `stage: interpretations_proposed`;
  2. hypothesis `The weather is sunny today.` with a source-anchored observation and a
     `source_strength_change` candidate; result: `stage: interpretations_proposed`.
  The current validator checks candidate IDs, quotes, premises, and distinct semantic-class
  count, but not material contrast of candidate content or central-force domain membership.
- **Expected:** the M1-1 contract requires materially different candidate meanings, and an
  openly out-of-domain input must be rejected or explicitly marked non-executable before a
  scientific world can be compiled.
- **Smallest repair:** add a deterministic candidate-contrast check over normalized labels,
  paraphrases, assumptions, and premises; add a bounded domain/input classification gate or a
  typed non-executable outcome for hypotheses outside the central-force domain.

### S2-1 — COSMOS source violates the flat token/no-gradient design law outside the narrow exception

- **Files/lines:** `app/app/cosmos/cosmos.module.css:2-10,21-36,46-47,109-120,369-370`;
  `app/app/cosmos/cosmos-lab.tsx:222-252`.
- **Reproduction:** source inspection finds raw colors/rgba values in the CSS module, broad
  shell/grid/mask gradients, backdrop blur, and shell-level translucency. `DESIGN.md:45`
  says the palette has no gradients, glows, or translucency; `DESIGN.md:74-76` limits the
  COSMOS exception to the causal lens/trajectory field, not generic scenery.
- **Expected:** only causal lens/trajectory rendering uses the exception; shell, header, grid,
  and dock remain flat token-driven surfaces.
- **Smallest repair:** move all raw values to the approved token-definition surface and remove
  shell gradients, backdrop blur, and decorative masking; retain only the labeled causal
  lens/trajectory effects if visual review confirms they are explanatory.

### S2-2 — MCP widget does not safely handle malformed structured content

- **Files/lines:** `mcp/public/noether-widget.html:210-220,313-321`.
- **Reproduction:** the update path checks only `data.stage`. A malformed but stage-shaped
  payload such as `{stage: "interpretations_proposed", interpretation: {candidates: [{}]}}`
  reaches `candidate.semanticClass.replaceAll(...)` and
  `candidate.quotedUserWords.join(...)`, which throws. A non-array `candidates` value also
  reaches the `for...of` loop.
- **Expected:** malformed or missing structured content fails closed into a safe placeholder,
  without taking down the iframe or misattributing a proposal as learner or engine output.
- **Smallest repair:** validate each stage payload at the widget boundary and wrap rendering in
  a safe fallback that preserves the authority/status notice.

### S2-3 — Required lint gate fails on the COSMOS home link

- **File/line:** `app/app/cosmos/cosmos-lab.tsx:169`.
- **Reproduction:** `npm.cmd run lint` exits 1 with Next's error that an `<a>` navigating to
  `/` must use `next/link`.
- **Expected:** the required lint command exits 0.
- **Smallest repair:** replace the internal anchor with the framework `Link` component and
  preserve the existing accessible name.

### S2-4 — MCP package cannot perform the required TypeScript verification command

- **File/lines:** `mcp/package.json:10-18`.
- **Reproduction:** after clean `npm.cmd ci --ignore-scripts`,
  `npx.cmd --no-install tsc --noEmit --allowImportingTsExtensions --module NodeNext
  --moduleResolution NodeNext --target ES2022 server.ts src/core.ts src/schemas.ts
  tests/core.test.ts tests/server.test.ts` exits 1 because there is no local `tsc`; `npx`
  attempts registry resolution and fails with the sandbox EACCES registry error. A direct check
  confirms no `mcp/node_modules/.bin/tsc.cmd` and no local `@types/node`.
- **Expected:** the repository owns the exact typecheck tool and its Node typings, so the
  required command is deterministic and offline after clean install.
- **Smallest repair:** add pinned `typescript` and `@types/node` dev dependencies and make the
  exact command pass, including the Worker/widget module declaration boundary.

### S2-5 — Repository contains a literal private local transcript path in public documentation

- **File/line:** `BRIEF.md:231`.
- **Reproduction:** the handoff private-path probe returns that line:
  `C:\dev\BuildWeek\chats\ and C:\dev\BuildWeek\PINN\ never enter this repository`.
  No transcript contents or private path is referenced by production code, but the absolute
  local path is still committed.
- **Expected:** the private-path probe has no hit in the repository surface, including public
  documentation.
- **Smallest repair:** replace the machine-specific absolute paths with generic wording such as
  “private transcript and legacy PINN directories.”

## Positive evidence and adversarial results

The following checks passed in this run:

- Clean app install: exit 0; 563 packages; npm audit reported 13 vulnerabilities (2 low,
  5 moderate, 6 high).
- App test: exit 0, **30/30**; build produced `/` and `/cosmos`.
- Clean MCP install: exit 0; 95 packages; npm audit reported 0 vulnerabilities.
- MCP test: exit 0, **9/9**.
- MCP HTTP transport: `GET /` 200 with exact `NOETHER MCP companion`; `OPTIONS /mcp` 204
  with CORS headers; real JSON-RPC `initialize` returned 200 with protocol `2025-06-18`,
  resources/tools capabilities, and the learner-order instructions.
- Interpretation attacks: fabricated quote → `THOUGHT_QUOTE_NOT_IN_REQUEST`; duplicate link →
  `DUPLICATE_THOUGHT_LINK`; unresolved link → `UNRESOLVED_THOUGHT_LINK`; extra property →
  `ZOD_SCHEMA`; authority language → `MODEL_AUTHORITY_LANGUAGE`; ambiguous one-class fork →
  `MATERIAL_SEMANTIC_FORK_REQUIRED`; oversized input → `ZOD_SCHEMA`.
- Compilation attacks: forged token → `INTERPRETATION_TOKEN_MISMATCH`; candidate mismatch →
  `SELECTED_SEMANTIC_CLASS_MISMATCH`; non-executable candidate →
  `SELECTED_CANDIDATE_NOT_EXECUTABLE`; missing learner prediction and extra verdict/code/HTML
  fields → schema/content rejection; NaN → schema rejection; duplicate predictions →
  `TWO_UNIQUE_EXPERIMENT_PREDICTIONS_REQUIRED`.
- Evidence/revision attacks: altered world → `COMMITTED_WORLD_TOKEN_MISMATCH`; unsupported
  experiment and client threshold/verdict → schema rejection; forged evidence token →
  `EVIDENCE_TOKEN_MISMATCH`; mismatched source class, same-class revision, blank belief diff,
  and target class/model mismatch were rejected. Circular remained `NON_DISCRIMINATING` and
  eccentric remained `DISCRIMINATING`; the shared threshold was `0.05`.
- Engine bounds: legal `mu=0.8..1.2`, `epsilon=-0.5..0.5`, and `referenceLength=(0,10]`
  were accepted; outside bounds and NaN/Infinity were rejected. Legal `mu=0.8` produced
  `periapsisAdvanceRad: null`, `periapsisStatus: NOT_APPLICABLE`,
  `periapsisReason: INSUFFICIENT_PERIAPSES`.
- Idempotence: identical interpretation, committed-world, and evidence payloads returned
  byte-equal results. The server factory is stateless; tool/resource order and the iframe URI
  were stable in the MCP test.
- Widget safety sweep: no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, `new
  Function`, `document.write`, `fetch`, `WebSocket`, storage, or cookie use. The bridge uses
  `textContent` and checks `event.source === window.parent`; wildcard postMessage targets carry
  only MCP bridge messages and no credentials.
- Secret sweep: no production `OPENAI_API_KEY`, ChatGPT backend, session-cookie, or `sk-...`
  hit. The sole match is the negative assertion in `mcp/tests/core.test.ts:198`.

## Stop signs and external status

The README explicitly says SHA-256 receipts are integrity receipts, not authentication,
HMACs, persistence, temporal-order proof, or proof of human/model authorship. That statement is
correct and is a PASS for honesty, not a proof that the gap is closed. No trusted host assertion
exists in M1A.

The public HTTPS endpoint, public access approval, ChatGPT Developer Mode, visible GPT-5.6 Sol
selection, live hosted trace, and Devpost clarification remain external gates. Local MCP success,
the private Sites deployment, and this report do not close H3c, H4a, H4c, M1-1, or M1-2.

## Command record

Run from clean installs at current HEAD:

```text
app: npm ci --ignore-scripts                    PASS
app: npm test                                   PASS — 30/30
app: npm run lint                               FAIL — 1 Next Link error
app: npx --no-install tsc --noEmit              FAIL — 1 TS2307 ?raw module error
mcp: npm ci --ignore-scripts                    PASS
mcp: npm test                                   PASS — 9/9
mcp: npx --no-install tsc ...                   FAIL — no local tsc; registry resolution blocked
static secret/widget/path probes                PASS / PASS / docs-only hit (BRIEF.md:231)
git diff --check 5e6d6ad..5dc3b2a               FAIL — blank EOF/trailing Markdown whitespace
local MCP health/preflight/initialize           PASS — 200 / 204 / 200
app dev boot                                    FAIL — denied widget ?raw module
app production asset smoke                      FAIL — referenced CSS/JS assets return 404
```

**Disposition:** do not move M1-0 or LUX-COSMOS-01A to accepted/verified, and do not close
planning or claim a live GPT-5.6 path, until S1-1 through S1-3 are repaired and reverified.

*End of independent Luna verification. No product files were modified.*
