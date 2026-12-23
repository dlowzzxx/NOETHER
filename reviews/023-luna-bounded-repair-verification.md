# Luna bounded-repair verification — commit 9e96943

**Date:** 2026-07-15

**Role:** VERIFIER only. No source, product, planning, deployment, visibility, Developer Mode,
ChatGPT, or API-spend changes were made.

**Scope:** exact `9e9694310ef086f726c38c101c3c4d161507e8f2` (`9e96943`) against
`reviews/022-luna-bounded-repair-verification-handoff.md`. The owner-supplied untracked
`reviews/021-grok-4.5-exhaustive-m1a-cosmos-review.md` was not edited.

## Verdict

**NOT GREEN.** No S0 was found, and the three old S1 semantic/runtime defects plus old S2
repairs are mostly closed. The required verification cannot return GREEN because the production
five-message batch path restarts the local Worker and returns 503 instead of the required early
413, COSMOS has visible out-of-viewport labels and exposes route meanings before its first reveal,
the literal precommit DOM contains forbidden prediction/trajectory terms, mobile controls fall
below the required 44 CSS-pixel target, and the exact online audit plus real zoom/keyboard/reduced-
motion gates were not all executable in this environment.

## Target and change-boundary checks

| Check | Result | Evidence |
|---|---|---|
| Target commit | PASS | `git rev-parse HEAD` = `9e9694310ef086f726c38c101c3c4d161507e8f2`. |
| Worktree boundary | PASS | Only permitted owner-supplied untracked review 021 is present. |
| Diff hygiene | PASS | `git diff --check HEAD^` exited 0. |
| Private content / credentials | PASS | No API key, cookie, session token, private transcript, unsafe DOM sink, or ChatGPT backend relay in the changed app/MCP surface. |
| External-gate honesty | PASS | No local result was treated as deployment, public HTTPS, H4a, a visible GPT-5.6 selection, or a live ChatGPT trace. |

## Required old [019] dispositions

| Finding | Verdict | Independent evidence |
|---|---|---|
| S1-1 production client assets | PASS | Wrangler production analogue served `/` and `/cosmos` 200; every HTML-referenced CSS/JS asset returned 200 with `text/css` or `text/javascript`; favicon returned 200 `image/svg+xml`; browser hydration and interaction worked. |
| S1-2 raw widget import / app and MCP typecheck | FAIL | The `?raw` declaration and pinned MCP TypeScript tool now pass typecheck, and dev no longer exits on the import. However the exact `npm.cmd run dev -- --host 127.0.0.1` process served `localhost:3000` but refused `127.0.0.1:3000`, so the required exact dev endpoint was not reachable. |
| S1-3 duplicate and out-of-domain interpretation validation | PASS | Weather and quantum-field inputs rejected before an interpretation token with `OUT_OF_DOMAIN`; exact/case/punctuation/whitespace/id-class-only duplicates rejected with `DUPLICATE_CANDIDATE_MEANING`; genuinely distinct radial/source candidates remained accepted. |
| S2-1 COSMOS token/flat-surface law | PASS | `cosmos.module.css` has no raw hex/rgb/hsl, gradient, shadow, or backdrop-blur values; all 64 visual references are tokens. The three URL filters are confined to causal SVG classes. |
| S2-2 malformed widget payloads | PASS (mechanical) | `stagePayloadIsSafe` rejects unknown/missing/non-array/incomplete stage payloads; `update` wraps rendering in the neutral fallback. The MCP test verifies the bridge and safety sinks are absent; no credential, network, storage, or unsafe HTML path was found. |
| S2-3 lint | PASS | `npm.cmd run lint` exited 0. |
| S2-4 MCP TypeScript ownership | PASS | Clean MCP install owns `typescript` and `@types/node`; `npm.cmd run typecheck` exited 0. |
| S2-5 private path hygiene | PASS | `BRIEF.md` now uses generic “private transcript and legacy PINN directories” wording; the changed product/docs surface has no machine-specific private path. Historical review/handoff command text was excluded from this product check. |

## Mechanical verification

| Package | Install | Typecheck | Lint | Test | Exact audit commands |
|---|---|---|---|---|---|
| `app` | PASS, clean `npm.cmd ci --ignore-scripts` | PASS | PASS | PASS, 33/33 | FAIL: both online `npm.cmd audit` and `npm.cmd audit --omit=dev` failed at the npm audit endpoint. Offline cached audits returned 0, but that does not substitute for the required online commands; clean install output reported 13 vulnerabilities. |
| `mcp` | PASS, clean `npm.cmd ci --ignore-scripts` | PASS | N/A | PASS, 12/12 | FAIL: both online audit commands failed at the same endpoint. Offline cached audits returned 0. |

`npm test` included the production build and passed. The exact online audit failure is an environment/
network gate, not evidence of a source repair; it prevents an all-required-checks GREEN verdict.

## MCP authority, bounds, DAG, and adversarial checks

PASS results:

- Domain gate runs before token minting and rejects weather and quantum-field hypotheses with typed
  `OUT_OF_DOMAIN`.
- Candidate duplicate variants reject independently. Source-strength and radial-falloff meanings
  remain materially different and accepted. Environmental/other executable flags and radial/source
  non-executable flags reject with `CANDIDATE_EXECUTABILITY_MISMATCH`.
- Fabricated quote, unresolved link, duplicate link, authority language, forged world receipt,
  forged evidence token, same-class revision, extra verdict/tolerance fields, unsupported experiment,
  NaN/Infinity, and malformed schema inputs reject before use.
- Circular is `NON_DISCRIMINATING` with `BELOW_THRESHOLD`; eccentric is `DISCRIMINATING` with
  `ABOVE_THRESHOLD`; threshold remains the server-owned `0.05`. Repeated deterministic runs are
  byte-identical.
- Parameter bounds remain server-owned: `mu` 0.8–1.2, `epsilon` −0.5–0.5, positive
  `referenceLength` ≤10; out-of-range and non-finite values reject.
- Periapsis N/A handling passes independently on the strength revision: `periapsisAdvanceRad:null`,
  `periapsisStatus:NOT_APPLICABLE`, `periapsisReason:INSUFFICIENT_PERIAPSES`; no NaN is presented.
- The local handler itself returns 413 for a five-item JSON-RPC batch before dispatch.

FAIL:

- Through the exact production Wrangler Worker at `127.0.0.1:8787`, a valid five-item JSON-RPC
  batch returned **503 “Your worker restarted mid-request”**, not the required 413. The preceding
  oversized body correctly returned 413 with `NOETHER MCP request exceeds the 64 KiB limit.`
  This is a production-analogue transport failure even though the direct handler unit call passes.

API-shape observation: the complete `compileCommittedWorld` return object is intentionally richer
than `committedWorldSchema`; passing that complete result as the next tool’s `committedWorld`
argument is rejected for the extra `stage`, `learnerActionRequired`, and `authorityNotice` keys.
The current tests correctly extract the four schema fields. This was recorded as a compatibility
observation, not silently counted as a pass-through composition guarantee.

## Runtime transport and asset evidence

Production Wrangler local analogue (`npm.cmd start`, logs redirected only to `C:\tmp`):

- `/` 200 HTML; `/cosmos` 200 HTML; favicon 200 SVG.
- All referenced client files served 200 with correct CSS/JS media types.
- `OPTIONS /mcp` 204 with wildcard origin and the intended MCP headers.
- JSON-RPC `initialize` with `Accept: application/json, text/event-stream` returned 200 and protocol
  `2025-06-18`; server instructions preserve learner order and “hypotheses, never truth verdicts.”
- Browser console logs for the production pages were empty at error/warning levels.
- Exact dev command booted Vinext and served `localhost:3000`, but the requested `127.0.0.1:3000`
  endpoint refused connections. This remains an S1-2 verification failure until the exact bind
  command is reachable or the documented command is corrected and retested.

## Browser journey and viewport verification

### NOETHER

PASS at the required normal viewport matrix for the welcome route:
`1440x900`, `1280x800`, `1024x768`, `821x900`, `820x900`, `721x900`, `720x900`, `521x900`,
`520x900`, `390x844`, and `375x812`. No horizontal overflow or escaped visible welcome element
was found; the initial action remained at least 44 CSS pixels high.

The 390x844 learner journey was exercised through the declined-revision path. Rejection disabled
the review gate; correction text re-enabled it; one source-linked proposal appeared at a time;
FORK exposed three plain-language worlds and then separate changed/held-fixed inputs; COMMIT
required signature, neutral experiment, mechanism, confidence, and lock in order; pre-reveal
state showed no trajectory or verdict; pause/resume and evidence completion worked; circular and
eccentric states produced the expected non-discriminating/discriminating results; both evidence
explanations and the belief diff preceded the revision; accept/decline controls were learner-gated;
declining manufactured no Run 002 trajectory; transfer remained disabled until orbit plus reason;
completion stated “No mastery badge. No claim of truth.”

FAIL: on mobile, the visible `WHY WORDS SPLIT ↗` link measured approximately 29.8x42 CSS pixels,
and the `Collapse source` control measured 375x28 at 390x844 (360x28 at 375x812). These are below
the required target minimum where the handoff requires 44 CSS pixels.

FAIL: the literal precommit DOM includes `GPT prediction · compiled model · trajectories` in the
evidence wall (`app/app/noether-lab.tsx:758`) even though the wall is `aria-hidden`. The frozen
source also contains “eccentric orbit dataset” (`app/app/noether-lab.tsx:114`). The handoff’s
literal precommit DOM rule forbids these terms before commit; aria-hidden does not remove them from
the DOM. The smallest repair is to remove/reword the forbidden evidence-wall copy before COMMIT,
and to clarify whether the required frozen source phrase is exempt from the literal “eccentric”
scan.

### COSMOS

PASS for progressive interaction: step 0 shows the unfinished phrase; the ambiguity control appears
at step 1; the hidden-correlation control begins at 30% at step 2; step 3 reinforces once while the
evidence counter remains 0; the final link is exactly `/?demo=orbit-v1`. The receiving page repeats
the same saved phrase and explicitly says no prediction, model, result, or arbitrary object crossed
the route boundary.

FAIL for “begins before meanings”: the step-0 screenshot visibly contains the three SVG route labels
`SOURCE IS WEAKER`, `DISTANCE LAW CHANGES`, and `ENVIRONMENT INTERFERES` before the “Reveal the
possible meanings” action.

FAIL for required viewport geometry: visible SVG labels escaped the viewport at 1024x768, 721x900,
720x900, and 520x900. At the 200%-equivalent compact viewport 720x450, route labels, the evidence
counter, and the caption were below the clipped shell. The smallest repair is to keep route labels
inside the meet-scaled visual bounds at every breakpoint, hide them until step 1, and provide a
non-clipping compact/zoom layout.

No normal-viewport horizontal overflow was found on COSMOS, and the SVG uses
`preserveAspectRatio="xMidYMid meet"`; those subchecks pass despite the label escape/clipping.

## Zoom, keyboard, reduced motion, overlap, and focus

- The Browser backend did not apply `Ctrl+=` zoom keys: `devicePixelRatio`, `innerWidth`, and
  `visualViewport.scale` remained unchanged. Therefore real 200% browser zoom was not certifiable.
- A 720x450 compact equivalent was exercised. NOETHER remained horizontally contained but exposed
  additional 42px review buttons; COSMOS clipped the lower SVG content. This is not a substitute
  for a passing real-zoom check.
- Browser Tab/keyboard commands did not advance focus from `BODY` in this backend, so a full
  keyboard-only traversal and focus-ring route could not be certified. Source inspection confirms
  visible `:focus-visible` outlines and semantic buttons/labels.
- Reduced-motion CSS is present for both routes and disables route/field animation and transitions.
  The browser backend did not provide a reduced-motion emulation toggle, so runtime reduced-motion
  behavior remains unverified rather than inferred.
- Normal viewport overlap/escape scans found no NOETHER welcome/final overlap and no horizontal
  overflow. COSMOS’s out-of-viewport SVG labels are the concrete overlap/clipping failure above.

## Widget, security, fixture, limiter, and deployment-boundary checks

- Widget stage validation and neutral fallback pass source/unit inspection for missing objects,
  non-array candidates, incomplete candidates, wrong scalar fields, malformed reports, and unknown
  stages. The bridge listens only for parent-originated MCP messages, uses `textContent`/DOM
  creation, and contains no credentials, storage, network fetch, unsafe HTML sink, or arbitrary
  authorship inference.
- Fixture provenance remains explicit: the app says “Fixture · no live model call,” the MCP resource
  is local canonical content, and no live model result is claimed.
- `app/.openai/hosting.json` has `d1:null`; the local Vite binding is optional and no D1 usage is
  required by this repair. The conditional D1/API fallback remains behind explicit H4b/OWNER gates.
- The 64 KiB body and four-message limiter constants are present and the body guard works; the
  production five-message 503 is the limiter-topology failure already recorded.
- Current docs say the existing private deployment predates this repair, call receipts integrity
  receipts rather than authentication, and leave H4a/M1-2 open. No Developer Mode was enabled,
  no ChatGPT was connected, and no API money was spent.

## Failure register

| Severity | Failure / input | Viewport or repro | Expected | Smallest repair / H4a effect |
|---|---|---|---|---|
| S1 | Five valid JSON-RPC messages (`ping` batch) | Production Wrangler `POST /mcp` at 127.0.0.1:8787 | 413 before tool execution | Make the Worker return the already-correct handler 413 without a Worker restart; add an HTTP batch smoke. Blocks this bounded runtime verification; does not itself close H4a. |
| S1 | COSMOS route labels plus lower SVG content | 1024x768, 721x900, 720x900, 520x900, and 720x450 compact zoom equivalent | All route labels/controls/captions inside the viewport; step 0 has no meanings | Hide labels before step 1 and fix SVG scaling/layout/clipping. Blocks LUX-COSMOS acceptance; H4a remains separately open. |
| S1 | Precommit evidence-wall terms and source token | COMMIT DOM before lock | No equation/trajectory/GPT prediction/metric/verdict/circular/eccentric/revision in precommit DOM | Remove forbidden precommit copy and resolve the literal frozen-source scan rule. Blocks learner-order acceptance; H4a remains separately open. |
| S2 | 29.8x42 link and 28px source toggle | NOETHER 390x844 and 375x812 | Required interactive targets at least 44 CSS pixels | Increase mobile link/toggle hit areas without changing order. |
| S2 | Exact audit endpoint unavailable | App and MCP `npm.cmd audit` plus `--omit=dev` | Required commands exit 0 | Rerun in an environment with the npm audit service; no source repair inferred. |
| S2 | Real zoom, keyboard, reduced-motion emulation unavailable | Browser backend; compact 720x450 equivalent only | Direct 200% zoom, keyboard-only, reduced-motion pass | Repeat with a backend supporting those controls; compact COSMOS geometry already fails. |

## External status and stop condition

No external gate was inferred. Public visibility, public HTTPS, Developer Mode, ChatGPT connection,
visible GPT-5.6 selection, H4a, and M1-2 remain open. Because the required local/runtime and
accessibility checks above are not all PASS, planning must remain open and no GREEN disposition is
authorized.

**Disposition:** do not close this verification as GREEN; repair only the listed bounded blockers and
rerun this handoff against the resulting commit.

*End of independent verification. No product or source files were modified.*
