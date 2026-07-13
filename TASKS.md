# TASKS.md — executable Build Week DAG

Status: **hour-zero draft awaiting PLAN-3 adversarial review.** Task states: `[ ]` unclaimed,
`[C:ROLE]` claimed, `[R]` ready for independent verification, `[x]` verified.

## Authoritative dependency map

```text
PRE-0..4 ──→ PLAN-0 ──→ PLAN-1 ──→ PLAN-2 ──→ PLAN-3[H] ──→ PLAN-4
                                                        │
PLAN-4 ──→ M0-0 ──→ M0-1 ──┬──→ M0-3 ──→ M0-4 ──→ M0-5[deploy]
          │                 └──→ M0-2 ─────┘
          └────────────────────→ M0-2

H3b ──→ H4 ──→ M1-0 ──→ M1-1 ──┬──→ M1-3 ──→ M1-4
M0-4 ─────────→ M1-2 ────────────┘
M1-4 ──→ M2-0 ──→ M2-1
M2-1 ──→ M3-0 ──→ M3-1
M3-1 + H5 + H6 ──→ M4-0 ──→ M4-1 ──→ M4-2 ──→ M4-3
```

Every task consumes only artifacts produced by its listed dependencies. H0/H5 do not block code;
H3b/H4 block only the real model path. No task may silently change SPEC/DESIGN frozen matter.

## Completed pre-planning

- [x] **PRE-0** Idea corpus synthesis and v1 selection. Evidence: DECISIONS [001]–[003].
- [x] **PRE-1** Grok close audit and correction. Evidence: reviews/004; DECISIONS [004]–[005].
- [x] **PRE-2** Independent P3 physics/close verification. Evidence: reviews/006; DECISIONS [006].
- [x] **PRE-3** Official Rules, Education track, credit request, and idea close. Evidence:
  `RULES.md`; DECISIONS [007].
- [x] **PRE-4** `[H]` Eligibility facts. OWNER states age 18, Albanian citizenship, and Albanian
  residency. Registration details must remain truthful and consistent. Evidence: DECISIONS [008].

## Human/external lane

- [x] **H1** Official Rules captured in `RULES.md`.
- [x] **H2** Education selected.
- [x] **H3a** $100 challenge-credit request submitted 2026-07-13.
- [ ] **H3b** `[H]` Confirm credit approval/receipt; record date only. Credits expire 2026-07-31.
  **Due:** on receipt. **Blocks:** H4 only.
- [ ] **H4** `[H]` Make one trivial `gpt-5.6-sol` Responses API call; record access and response
  metadata, never key. Official docs establish the id; this task proves the challenge account.
  **Due:** within 2 hours of H3b. **Blocks:** M1-0.
- [ ] **H5** `[H]` Capture three learner/educator reactions: current workaround, use moment, and
  useful artifact. No invented quotes. **Due:** 2026-07-15 18:00 CEST. **Blocks:** final impact
  claims only.
- [ ] **H6** `[H]` Run `/feedback` in the Codex task where most core functionality was built;
  preserve Session ID. **Due:** 2026-07-20 18:00 CEST. **Blocks:** M4-0.
- [ ] **H7** `[H]` Approve `design-reference.html` or name one concrete objection. **Due:** before
  M0-2 product styling. **Blocks:** M0-2.

## Hour-zero planning

- [R] **PLAN-0 — Eligibility close** `[PLANNER]`
  - **Depends:** PRE-4.
  - **Goal:** remove obsolete residency uncertainty without changing the Official Rules.
  - **AC:** RULES/BRIEF/H-task language records Albanian residency; no citizenship-as-residence
    inference remains; DECISIONS entry is append-only.

- [R] **PLAN-1 — Executable golden evidence** `[PLANNER/ENGINE]`
  - **Depends:** PLAN-0.
  - **Goal:** verify compiler fixture diversity, validation, two-solver agreement, benchmark
    disagreement, and semantic revision.
  - **AC:** `node evidence/hour_zero_golden.js` and
    `node evidence/epsilon_precession_test.js` exit 0 with SPEC G1–G6 numbers.

- [R] **PLAN-2 — Five-file brain and visual reference** `[PLANNER]`
  - **Depends:** PLAN-1.
  - **Goal:** create AGENTS/SPEC/DESIGN/reference and walk this DAG for inversions.
  - **AC:** cold reader can identify contracts, authority boundary, golden examples, design law,
    every task dependency/observable AC, cut list, and open human gates without chat history;
    `git diff --check` passes.

- [ ] **PLAN-3 — Fresh adversarial plan review** `[H:OWNER→REVIEWER]`
  - **Depends:** PLAN-2.
  - **Goal:** one fresh Fable/Grok session attacks only the new hour-zero plan per AGENTS REVIEWER
    prompt; it never implements.
  - **AC:** `reviews/008-hour-zero-plan-review.md` contains a failed-project pre-mortem; concrete
    S0–S2 scenarios; independent recomputation of numeric claims; DAG and rubric audit.

- [ ] **PLAN-4 — Integrate and close planning** `[PLANNER]`
  - **Depends:** PLAN-3.
  - **Goal:** machine-check findings, integrate survivors, freeze laws, close planning.
  - **AC:** every reviewer finding has executed evidence or explicit OWNER disposition; zero open
    S0; readiness checklist in DECISIONS; SPEC/DESIGN status `FROZEN`; planning declared CLOSED.

## M0 — deployed walking skeleton

- [ ] **M0-0 — Site/runtime foundation** `[EXEC-PRODUCT]`
  - **Depends:** PLAN-4.
  - **Goal:** finish bundled Sites/vinext scaffold inside `app/`, remove starter identity, add
    test/build commands, environment example, and session-only state policy.
  - **AC:** clean dependency install; `npm run build` and starter test pass; no persistence/auth;
    no secret or starter/codex-preview metadata in shipped output.

- [ ] **M0-1 — Contracts, fixtures, validator** `[EXEC-ENGINE]`
  - **Depends:** M0-0.
  - **Goal:** encode SPEC interpretation/compilation/failure schemas and canonical fixture.
  - **AC:** tests accept G1/G2 and reject G3/G7, including extra properties, NaN/Infinity,
    unsupported version/kind, changed threshold, and generated-code-shaped fields.

- [ ] **M0-2 — Visual system and experiment shell** `[EXEC-PRODUCT]`
  - **Depends:** M0-0, H7.
  - **Goal:** self-host frozen fonts/tokens and reproduce approved reference responsively.
  - **AC:** token-enforcement test passes; 1440×900 and 390×844 layouts preserve hierarchy;
    keyboard focus/status labels/canvas text equivalent work; forbidden-list grep is empty.

- [ ] **M0-3 — Deterministic orbit engine** `[EXEC-ENGINE]`
  - **Depends:** M0-1.
  - **Goal:** implement both force laws, Verlet, RK4, metrics, scoped statuses, immutable run data.
  - **AC:** product tests reproduce SPEC G3–G6 within frozen tolerances and match the independent
    planning evidence; engine API contains no OpenAI dependency.

- [ ] **M0-4 — Fixture end-to-end flow** `[EXEC-PRODUCT]`
  - **Depends:** M0-1, M0-2, M0-3.
  - **Goal:** utterance → interpretations → selected AST → run → scoped report → semantic revision
    using the visibly labeled recorded fixture.
  - **AC:** one browser session completes all states without network/API; lineage snapshots do not
    mutate; prior failed run remains visible after revision; dominant result is reference failure.

- [ ] **M0-5 — Day-one private deployment** `[EXEC-PRODUCT]`
  - **Depends:** M0-4.
  - **Goal:** build, save, and deploy the exact green source through Sites.
  - **AC:** production URL loads fixture golden path on desktop/mobile; deployed commit equals
    tested commit; site is private until OWNER approves public access.

## M1 — real GPT-5.6 golden path

- [ ] **M1-0 — Server-side Responses adapter and credit fence** `[EXEC-PRODUCT]`
  - **Depends:** H4, M0-1.
  - **Goal:** strict structured-output interpret/compile/revise calls plus D1 usage enforcement.
  - **AC:** `gpt-5.6-sol` and API key come from server env; key never reaches client/log/git;
    `responses.parse` + strict Zod formats; max 3 calls, 1,200 output tokens each, one transport
    retry, schema rejection without retry; raw IP/prompt/output never stored; atomic HMAC-subject
    9/day and global 450-call limits deny before OpenAI invocation.

- [ ] **M1-1 — Live compiler integration** `[EXEC-PRODUCT]`
  - **Depends:** M1-0, M0-4.
  - **Goal:** replace fixture at the authority boundary while preserving deterministic verdicts.
  - **AC:** live canonical utterance returns ≥2 semantic classes, compiles selected power law, and
    only deterministic engine fields set statuses; provenance flag says `LIVE GPT-5.6`.

- [ ] **M1-2 — Full numerical report** `[EXEC-ENGINE]`
  - **Depends:** M0-4.
  - **Goal:** eight-period periapsis result, invariant applicability/drifts, solver comparison,
    reference RMSE, and typed failure packet.
  - **AC:** G5 exact precession/drift values reproduced; all status cards show metric, comparator,
    threshold, interval, and provenance; no overall validity score.

- [ ] **M1-3 — Semantic revision rerun** `[EXEC-PRODUCT]`
  - **Depends:** M1-1, M1-2.
  - **Goal:** pass deterministic failure + clarification to GPT and show interpretation-level diff.
  - **AC:** G6 changes semantic class/model kind and reruns; second disagreement remains FAIL;
    copy never describes revision as improvement before evidence.

- [ ] **M1-4 — Freeze DEMO.md** `[PLANNER/OWNER]`
  - **Depends:** M1-3.
  - **Goal:** time the exact under-60-second golden path and fallback fixture.
  - **AC:** `DEMO.md` names every click/input/value/provenance line; three rehearsals finish in
    55–60 seconds; every later task includes `DEMO.md still runs`.

## M2 — engineered wow

- [ ] **M2-0 — Physical orbit instrument** `[EXEC-PRODUCT]`
  - **Depends:** M1-4.
  - **Goal:** reference closes while candidate periapsis rotates, with accessible pause/scrub.
  - **AC:** visual advance matches 0.35298 rad/orbit; text equivalent is exact; reduced-motion
    state shows static comparison; 60 fps target on ordinary laptop without GPU requirement.

- [ ] **M2-1 — Interactive claim lineage** `[EXEC-PRODUCT]`
  - **Depends:** M2-0.
  - **Goal:** selecting words/meaning/model/test/result highlights the exact linked artifact.
  - **AC:** every stage traces to immutable run snapshot; revision displays semantic delta; a judge
    can explain the authority boundary after one 60-second walkthrough.

## M3 — depth and edge honesty

- [ ] **M3-0 — Failure modes** `[EXEC-ENGINE + EXEC-PRODUCT]`
  - **Depends:** M2-1.
  - **Goal:** distinguish malformed AST, out-of-domain, API outage, timeout, numerical disagreement,
    and non-executable interpretation.
  - **AC:** SPEC G7/G8 plus simulated 401/429/5xx/timeout render honest recoverable states; no stale
    result, executable code, secret, or fabricated model.

- [ ] **M3-1 — Unrehearsed-input evaluation** `[VERIFIER]`
  - **Depends:** M3-0.
  - **Goal:** prove GPT loop is not a hard-coded form.
  - **AC:** five withheld in-domain utterances; at least four yield schema-valid outputs and every
    genuinely ambiguous one yields ≥2 material semantic classes; failures logged, not massaged.

## M4 — polish, evidence, and submission

- [ ] **M4-0 — Collaboration README and provenance audit** `[PLANNER/OWNER]`
  - **Depends:** M3-1, H5, H6.
  - **Goal:** document Codex acceleration, OWNER decisions, GPT-5.6 role, prior-vs-new work,
    architecture, tests, limitations, and session id.
  - **AC:** RULES submission clauses all mapped; exact claims have evidence; no private chat/PINN
    leakage; license/dependency/data/media inventory complete.

- [ ] **M4-1 — Public release candidate** `[EXEC-PRODUCT]`
  - **Depends:** M4-0.
  - **Goal:** final responsive/accessibility/performance/cost/secret pass and public deployment.
  - **AC:** build/tests/demo green on production; free unrestricted access through 2026-08-05;
    request budget visible; secret scan and broken-link check pass.

- [ ] **M4-2 — Pitch and <3-minute video** `[H:OWNER + PLANNER]`
  - **Depends:** M4-1.
  - **Goal:** problem → ambiguity → wow → evidence → architecture → impact, including Codex and
    GPT-5.6 use.
  - **AC:** public YouTube video with audio is <3:00; no unlicensed music/marks; cold tired-judge
    review identifies the product and differentiation by 0:30.

- [ ] **M4-3 — Devpost submission audit** `[VERIFIER + OWNER]`
  - **Depends:** M4-2.
  - **Goal:** submit complete English Education entry before defended deadline.
  - **AC:** story, Built With tags, public video, repo/license or judge shares, live URL, screenshots,
    `/feedback` Session ID, truthful identity, and all RULES items checked before
    **2026-07-21 20:00 CEST** (six-hour safety margin).

## Frozen scope and cut order

**CORE:** M0; live interpret/compile/revise; deterministic validator; two solvers; named reference;
scoped evidence report; claim lineage; deployed complete experience; submission artifacts.

**STRONG:** limiting-case display; parameter sensitivity; educator export. Add only after M2-1.

**LUXURY — cut in this order:** arbitrary user datasets; oscillator domain; voice input; FALSIFY
game; SympNet training/distillation; accounts/auth; cloud persistence; multiplayer; mobile app.

No scope inside CORE is cut without an OWNER-approved append-only DECISIONS entry.
