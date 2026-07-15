# Luna Museum RC Verification [032]

Date: 2026-07-15  
Verifier: Luna / read-only verifier  
Target: `597ce6a72c881cdf5b8e9e47ad278d6e7ec7b05d` — `Repair mobile museum action order`

## Verdict

**NOT GREEN — UNVERIFIED browser gates remain.** No S0 or S1 product defect was observed. The exact-commit mechanical and provenance gates passed, and the rendered desktop/mobile route checks found no horizontal overflow. The available in-app browser could not provide actual 200% page zoom, reduced-motion emulation, keyboard focus transfer for the guided tour, storage injection/inspection, or a usable resource list. The handoff requires those capabilities to have direct evidence; they are recorded as UNVERIFIED rather than converted to PASS.

The main worktree was not used for testing and its user-owned changes, including `reviews/021-grok-4.5-exhaustive-m1a-cosmos-review.md`, were not staged or edited. No source, deployment, visibility, Developer Mode, ChatGPT connection, account, or paid API action was performed.

## Mechanical gates

All required commands were run against the isolated checkout of the target commit. The first app test invocation exposed a missing sibling MCP dependency; after the already-required local dependency installation, the rerun passed. The initial hash mismatch was an LF/CRLF checkout normalization artifact: raw hashes were recomputed after restoring the temporary checkout with repository LF bytes, and all manifest hashes matched.

| Gate | Result | Evidence |
|---|---|---|
| App tests | PASS | 79/79; five production routes built: `/`, `/conservation`, `/cosmos`, `/lab`, `/mission` |
| App lint | PASS | `npm.cmd run lint` |
| App typecheck | PASS | `npm.cmd run typecheck` |
| Dev-host smoke | PASS | Vinext reached `127.0.0.1:3000`; all five museum routes passed SSR gates |
| Worker smoke | PASS | Production Worker smoke passed MCP gate, five routes, pinned data, and generated-state checks |
| MCP tests | PASS | 12/12 |
| MCP typecheck | PASS | `npm.cmd run typecheck` |
| Batch/schema/security gates | PASS | Production overflow returns 413; both pinned-data schemas pass; release audits report no secret, credential relay, remote asset, or analytics finding |

## Rendered route matrix

At 1440×900, 1280×720, and 390×844, each route was opened and measured. `scrollWidth` equaled the viewport width on every route and the minimum visible applicable controls were at least 44×44 CSS px: foyer 53 px, COSMOS 44 px, LAB 44 px, Conservation 48 px, Mission 44 px. The five smallest-viewport screenshots are:

- `/`: [noether-597ce6a-390-foyer.png](C:\Users\erina\.codex\visualizations\2026\07\13\019f5cb2-7e8e-7180-af0c-551da1c5b2f3\noether-597ce6a-390-foyer.png)
- `/cosmos`: [noether-597ce6a-390-cosmos.png](C:\Users\erina\.codex\visualizations\2026\07\13\019f5cb2-7e8e-7180-af0c-551da1c5b2f3\noether-597ce6a-390-cosmos.png)
- `/lab`: [noether-597ce6a-390-lab.png](C:\Users\erina\.codex\visualizations\2026\07\13\019f5cb2-7e8e-7180-af0c-551da1c5b2f3\noether-597ce6a-390-lab.png)
- `/conservation`: [noether-597ce6a-390-conservation.png](C:\Users\erina\.codex\visualizations\2026\07\13\019f5cb2-7e8e-7180-af0c-551da1c5b2f3\noether-597ce6a-390-conservation.png)
- `/mission`: [noether-597ce6a-390-mission.png](C:\Users\erina\.codex\visualizations\2026\07\13\019f5cb2-7e8e-7180-af0c-551da1c5b2f3\noether-597ce6a-390-mission.png)

Observed route outcomes:

- `/`: foyer identifies the museum and offers room links; room actions are visible. The guided-tour start is reachable below the 390×844 first viewport.
- `/cosmos`: the initial state says meanings and model continuation are sealed; `RELEASE THE MEANINGS` is visible and reachable. After activation it advances to the next sealed causal state without overflow.
- `/lab`: the initial view identifies a deterministic physics engine, the unfinished thought action, and the three-step interaction; no live-GPT response was presented.
- `/conservation`: the initial evidence cards are sealed, the lock is disabled until a suspicion/reason is supplied, and the reason field plus prediction controls are reachable. After entering a reason, the lock became actionable.
- `/mission`: the initial branch/outcome controls are visible while commit is disabled. Before commit there was no trajectory, outcome, or NASA reference; after nominal/arrive/commit the reveal completed without overflow. The authority text retains the planar educational boundary and the no-telemetry/no-flight-software/no-certification/no-endorsement disclaimer.

## Browser capabilities that remain unverified

| Required check | Result | Concrete evidence |
|---|---|---|
| Actual 200% browser zoom | UNVERIFIED | Ctrl+ zoom probes left viewport width, height, DPR, and scale unchanged at 390×844/1/1; the backend did not expose real page zoom |
| Complete keyboard-only guided tour | UNVERIFIED | Eight prescribed `TAB` probes on `/` did not transfer focus from `BODY`; no honest claim of a complete COSMOS → LAB → CONSERVATION → MISSION → foyer tour is possible |
| Reduced-motion emulation | UNVERIFIED | `matchMedia('(prefers-reduced-motion: reduce)')` remained false and the backend provided no emulation control |
| Tour storage and unknown-field rejection | UNVERIFIED | Storage globals were unavailable in page evaluation; no mutation or injection was attempted |
| Production resource/network enumeration | UNVERIFIED | Browser performance resource list was unavailable; the browser emitted zero error/warn logs, while static release audits and Worker smoke passed |
| Focus visibility/order and modal restoration | UNVERIFIED in this pass | The prescribed backend could not transfer focus for the tour; no substitute evidence was promoted to a full-tour PASS |

## Truth, provenance, and adversarial checks

- **COSMOS: PASS for inspected states.** Initial DOM contained no revealed dominance value. The visible copy says `STRUCTURAL ANALOGY / NOT LITERAL TRANSFORMER PHYSICS` and explicitly says dominance is not evidence; release advanced to another sealed state.
- **LAB: PASS for inspected initial state.** The standalone fixture identifies a deterministic physics engine and does not present a live GPT answer or evidence result.
- **Conservation: PASS for inspected sealing path; full e=0.87 endpoint UNVERIFIED.** Model/reference/reconstruction distinctions and the lock-before-reason behavior were visible. Static tests/manifests protect the quarantined `e=0.87` artifact from yielding `MODEL_FAILURE`, but this browser backend did not complete every endpoint needed for a direct UI claim.
- **Mission: PASS for inspected truth boundary.** Initial DOM had no branch result, trajectory, or NASA value. The revealed page retained the explicit educational, non-telemetry, non-flight-software, non-certified, non-endorsed boundary; the disclaimer is not a prohibited claim.
- **Provenance: PASS.** All seven PINN artifacts and the Artemis-derived artifact matched their adjacent manifest SHA-256 values. `app/public` was enumerated: favicon, two PINN model files, five PINN evidence files, both manifests, and the Artemis-derived file; no unledgered raster, audio, video, or remote font was found.

## Findings and dispositions

### S0

**PASS — none observed.** No critical security, provenance, truthfulness, route, or data-integrity defect was found in the evidence available.

### S1

**PASS — none observed.** No high-severity product defect was reproducible at the tested viewports/states.

### S2 / non-blocking observations

**S2 acceptance caveat — foyer, 390×844, initial state.** The guided-tour start control is below the first viewport, although the foyer room links are visible and the guided-tour control is reachable by scrolling. If the handoff’s “primary action visible in the first viewport” clause treats guided tour as the sole primary action, the smallest repair boundary would be foyer CTA ordering/placement only. This was not promoted to a confirmed source defect because the foyer explicitly offers the alternative “choose a room” path and no clipping or overflow was observed. Screenshot: `noether-597ce6a-390-foyer.png` above.

### UNVERIFIED gates preventing GREEN

The unavailable 200% zoom, reduced-motion, keyboard-only tour, storage injection, and direct resource-list capabilities are verification gaps, not repaired or inferred source findings. They require the independent real-Chrome/manual pass specified by the handoff before a GREEN verdict.

## Final disposition

**NOT GREEN / UNVERIFIED.** The mechanical release candidate is healthy and the tested route states are truthful and responsive, but the handoff’s all-direct-evidence contract is not satisfied by this browser backend. No repair loop is authorized by this report.
