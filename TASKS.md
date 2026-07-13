# TASKS.md — executable Build Week DAG

Status: **PLAN-4 verified 18/18 by Codex Luna; visual V1 rejected by OWNER; V2 awaits H7 approval before M0-2.**
Task states: `[ ]` unclaimed, `[C:ROLE]` claimed, `[R]` ready for independent verification,
`[x]` verified. `CORE-CODEX-01` is the designated majority-core implementation task.

## Authoritative dependency map

```text
PRE-0..4 ──→ PLAN-0 ──→ PLAN-1 ──→ PLAN-2 ──→ PLAN-3 ──→ PLAN-4
                                                        PLAN-4 ──→ PLAN-5[LUNA] ──→ PLAN-6
PLAN-6 ──→ M0-0 ──→ M0-1 ──┬──→ M0-3 ──→ M0-4 ──→ M0-5[deploy]
          │                 └──→ M0-2 ─────┘
          └──→ H7 ─────────────→ M0-2

M0-5 ──→ M1-0[D1] ──→ M1-1[API] ──→ M1-2[live]
H3b ──→ H4 ────────────────────────┘
M0-4 ──→ M1-3[numerics] ──┬──→ M1-4[revision] ──→ M1-5[demo draft]
M1-2 ──────────────────────┘
M1-5 ──→ M2-0 ──→ M2-1 ──→ M2-2[freeze DEMO]
M2-2 ──→ M3-0 ──→ M3-1
M3-1 + H5 + H6 + H8 ──→ M4-0 ──→ M4-1 ──→ M4-2 ──→ M4-3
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
- [ ] **H4** `[H]` Benchmark `gpt-5.6-sol` interpret/compile/revise calls: access, schema success,
  input/reasoning/output tokens, cost, and latency at candidate effort/cap settings. Capture one
  schema-valid response as `RECORDED LIVE GPT-5.6 RUN`; never record the key. Freeze the smallest
  reliable effort/cap and global-budget formula in DECISIONS. **Due:** within 2 hours of H3b.
  **Blocks:** M1-1.
- [ ] **H5** `[H]` Capture three learner/educator reactions: current workaround, use moment, and
  useful artifact. No invented quotes. **Due:** 2026-07-15 18:00 CEST. **Blocks:** final impact
  claims only.
- [ ] **H6** `[H]` Keep the majority of M0–M3 work in designated Codex task `CORE-CODEX-01`, run
  `/feedback` there, and preserve its Session ID. Fable/Grok review and Luna verification do not
  implement core. **Due:** 2026-07-20 18:00 CEST. **Blocks:** M4-0.
- [ ] **H7** `[H]` Approve V2 `design-reference.html` or name one concrete objection. V1 was
  rejected by OWNER as too similar to the prior PINN, too dashboard-like, and visually generic.
  After approval, run one narrow visual-only Codex verification of V2; do not repeat Luna’s PLAN-4
  architecture audit. **Due:** before M0-2 product styling. **Blocks:** M0-2.
- [ ] **H8** `[H]` Decide by 2026-07-30 whether to fund the capped live path after free credits
  expire July 31; if not, approve recorded-run/fixture fallback for Aug 1–5 judging. **Blocks:**
  claims about live judging-window availability, not the functioning product.
- [ ] **H9** `[H]` Keep valid Albanian residency evidence ready for possible Sponsor verification;
  do not commit or upload it to the repo. Seek written support only if the actual documents make
  residence ambiguous. **Due:** before submission. **Blocks:** none unless ambiguity appears.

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

- [x] **PLAN-3 — Fresh adversarial plan review** `[H:OWNER→REVIEWER]`
  - **Depends:** PLAN-2.
  - **Goal:** one fresh Fable/Grok session attacks only the new hour-zero plan per AGENTS REVIEWER
    prompt; it never implements.
  - **AC:** `reviews/008-hour-zero-plan-review.md` contains a failed-project pre-mortem; concrete
    S0–S2 scenarios; independent recomputation of numeric claims; DAG and rubric audit.
    Evidence: `reviews/008-hour-zero-plan-review.md`; DECISIONS [009]. Verdict: 1 S0, 7 S1,
    10 S2.

- [x] **PLAN-4 — Integrate PLAN-3 findings** `[CORE-CODEX-01 ORCHESTRATOR]`
  - **Depends:** PLAN-3.
  - **Goal:** integrate all findings conservatively without spending this task on duplicate
    verification, per OWNER direction.
  - **AC:** S0 binds core execution to Codex; all seven S1s and ten S2s have explicit dispositions;
    no known S0 remains; git diff is ready for independent Luna verification. Planning is not yet
    declared closed.

- [x] **PLAN-5 — Independent integration verification** `[H:OWNER→CODEX-LUNA]`
  - **Depends:** PLAN-4.
  - **Goal:** a fresh Codex Luna task checks the PLAN-4 diff against every PLAN-3 scenario; it does
    not fix findings.
  - **AC:** report contains PASS/FAIL per S0/S1/S2, runs relevant planning evidence, checks DAG
    edges/schema/wording, and appends a DECISIONS entry. Zero unresolved S0 required for PLAN-6.
    **Evidence:** `reviews/011-plan4-luna-verification.md`; DECISIONS [011]; 18/18 PASS.

- [ ] **PLAN-6 — Freeze and close planning** `[CORE-CODEX-01 ORCHESTRATOR]`
  - **Depends:** PLAN-5.
  - **Goal:** integrate any verifier failures, set SPEC/DESIGN to FROZEN, and open M0 execution.
  - **AC:** OWNER-approved design or H7 remains the only styling gate; readiness checklist cites
    Luna evidence; planning declared CLOSED in DECISIONS. The V2 visual branch may remain explicitly
    unfrozen behind H7 while numerical, schema, API-boundary, and DAG law closes.

## M0 — deployed walking skeleton

- [ ] **M0-0 — Site/runtime foundation** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** PLAN-6.
  - **Goal:** finish bundled Sites/vinext scaffold inside `app/`, remove starter identity, add
    test/build commands, environment example, and session-only state policy.
  - **AC:** clean dependency install; `npm run build` and starter test pass; no persistence/auth;
    no secret or starter/codex-preview metadata in shipped output.

- [ ] **M0-1 — Contracts, fixtures, validator** `[CORE-CODEX-01 / EXEC-ENGINE]`
  - **Depends:** M0-0.
  - **Goal:** encode SPEC interpretation/compilation/failure schemas and canonical fixture.
  - **AC:** tests accept G1/G2/G10 and reject G3/G7/G8, including authority-language injection,
    extra properties, NaN/Infinity, unsupported version/kind, model-supplied threshold, and
    generated-code-shaped fields.

- [ ] **M0-2 — Visual system and experiment shell** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M0-0, H7.
  - **Goal:** self-host frozen fonts/tokens and reproduce approved reference responsively.
  - **AC:** token-enforcement test passes; captured 1440×900 screenshot shows the complete orbit
    instrument and dominant FAIL card above fold; 390×844 preserves story order; keyboard focus,
    status labels, canvas text equivalent work; forbidden-list grep is empty.

- [ ] **M0-3 — Deterministic orbit engine** `[CORE-CODEX-01 / EXEC-ENGINE]`
  - **Depends:** M0-1.
  - **Goal:** implement both force laws, Verlet, RK4, metrics, scoped statuses, immutable run data.
  - **AC:** product tests reproduce SPEC G3–G6 within frozen tolerances and match the independent
    planning evidence; engine API contains no OpenAI dependency.

- [ ] **M0-4 — Planning-fixture end-to-end flow** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M0-1, M0-2, M0-3.
  - **Goal:** utterance → interpretations → selected AST → run → scoped report → semantic revision
    using the visibly labeled `CANONICAL PLANNING FIXTURE`, including a basic orbit plot.
  - **AC:** one browser session completes all states without network/API; lineage snapshots do not
    mutate; prior failed run remains visible after revision; dominant result is reference failure;
    absent periapsis is `NOT APPLICABLE`, never NaN; GPT prose is quarantined as proposal text.

- [ ] **M0-5 — Day-one private deployment** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M0-4.
  - **Goal:** build, save, and deploy the exact green source through Sites.
  - **AC:** production URL loads fixture golden path on desktop/mobile; deployed commit equals
    tested commit; site is private until OWNER approves public access.

## M1 — real GPT-5.6 golden path

- [ ] **M1-0 — Production D1 usage ledger** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M0-5.
  - **Goal:** make the live-call deny path real before it becomes load-bearing.
  - **AC:** `.openai/hosting.json` has logical `DB`; reviewed migration creates only anonymous
    session/day and global-budget counters; one prepared conditional statement atomically reserves
    each quota; no raw IP/prompt/output columns; production deployment passes increment/deny/read
    round-trip; missing binding fails closed with explicit fixture fallback, not a generic 500.

- [ ] **M1-1 — Server-side Responses adapter** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** H4, M1-0, M0-1.
  - **Goal:** strict interpret/compile/revise calls using H4-frozen token/latency/cost settings.
  - **AC:** `gpt-5.6-sol` and API key are server-only; `responses.parse` + strict Zod formats;
    maximum three normal calls; one transport/5xx retry; truncation/schema error is typed and
    selects recorded-run fallback; signed HttpOnly session gets 30 calls/day; OWNER secret bypasses
    only that session cap; H4-derived global call cap is <=$60 worst-case exposure and atomic.

- [ ] **M1-2 — Live compiler integration** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M1-1, M0-4.
  - **Goal:** replace planning fixture at the authority boundary while preserving deterministic
    verdicts and capture a replayable live run.
  - **AC:** genuinely ambiguous input returns ≥2 semantic classes; unambiguous input may return 1;
    selected AST compiles; only deterministic fields set statuses; provenance distinguishes
    `LIVE GPT-5.6`, `RECORDED LIVE GPT-5.6 RUN`, and `CANONICAL PLANNING FIXTURE` truthfully.

- [ ] **M1-3 — Full numerical report** `[CORE-CODEX-01 / EXEC-ENGINE]`
  - **Depends:** M0-4.
  - **Goal:** periapsis result/N-A semantics, invariant drifts, solver comparison, reference RMSE,
    and typed failure packet.
  - **AC:** G5 exact precession/drift values reproduced at frozen sampling cadence; G6 four-period
    periapsis is `NOT APPLICABLE / INSUFFICIENT_PERIAPSES`; all cards show metric, comparator,
    tolerance, interval, provenance; no overall validity score and no NaN.

- [ ] **M1-4 — Semantic revision rerun** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M1-2, M1-3.
  - **Goal:** pass deterministic failure + clarification to GPT and show interpretation-level diff.
  - **AC:** canonical fixture matches G6 exactly; live run changes semantic class/model kind without
    requiring `mu=0.8`; rerun keeps second disagreement honest; no improvement claim before evidence.

- [ ] **M1-5 — Demo draft and latency fallback** `[CORE-CODEX-01 ORCHESTRATOR]`
  - **Depends:** M1-4.
  - **Goal:** draft the 60-second path before wow polish, with measured live-call budgets.
  - **AC:** draft names per-call p50/p95 from H4 and a fixed fallback decision point; slow/truncated
    live calls switch to the labeled recorded live run; no claim that replay is happening live.

## M2 — engineered wow

- [ ] **M2-0 — Physical orbit instrument** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M1-5.
  - **Goal:** upgrade the basic M0 plot so reference closes while candidate periapsis rotates,
    with accessible pause/scrub.
  - **AC:** visual advance matches 0.35298 rad/orbit; text equivalent exact; reduced-motion static
    comparison; 60 fps target on ordinary laptop without GPU; M1 demo draft path still runs.

- [ ] **M2-1 — Interactive claim lineage** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M2-0.
  - **Goal:** selecting words/meaning/model/test/result highlights the exact linked artifact.
  - **AC:** every stage traces to immutable snapshot; revision displays semantic delta; GPT prose
    stays inside proposal styling; a judge can explain the authority boundary in 60 seconds.

- [ ] **M2-2 — Freeze and rehearse DEMO.md** `[CORE-CODEX-01 ORCHESTRATOR + OWNER]`
  - **Depends:** M2-1.
  - **Goal:** freeze the real instrument/lineage path only after both exist.
  - **AC:** `DEMO.md` names every click/input/value/provenance state and fallback decision; three
    rehearsals finish in 55–60 seconds using OWNER bypass without exhausting anonymous quota;
    every later task includes `DEMO.md still runs`.

## M3 — depth and edge honesty

- [ ] **M3-0 — Failure modes** `[CORE-CODEX-01 / EXEC-ENGINE + EXEC-PRODUCT]`
  - **Depends:** M2-2.
  - **Goal:** distinguish malformed AST, out-of-domain, API outage, timeout, numerical disagreement,
    and non-executable interpretation.
  - **AC:** SPEC G7–G10 plus simulated 401/429/5xx/timeout render honest recoverable states;
    authority-language injection rejects before rendering; no stale result, executable code,
    secret, fabricated ambiguity/model, NaN, or false live provenance.

- [ ] **M3-1 — Unrehearsed-input evaluation** `[FRESH CODEX LUNA / VERIFIER]`
  - **Depends:** M3-0.
  - **Goal:** prove GPT loop is not a hard-coded form.
  - **AC:** five withheld in-domain utterances include unambiguous and ambiguous classes; at least
    four yield schema-valid outputs; ambiguous ones yield ≥2 material classes; unambiguous ones may
    yield one; evaluator uses OWNER bypass and failures are logged, not massaged.

## M4 — polish, evidence, and submission

- [ ] **M4-0 — Collaboration README and provenance audit** `[PLANNER/OWNER]`
  - **Depends:** M3-1, H5, H6, H8.
  - **Goal:** document Codex acceleration, OWNER decisions, GPT-5.6 role, prior-vs-new work,
    architecture, tests, limitations, and session id.
  - **AC:** RULES submission clauses all mapped; exact claims have evidence; no private chat/PINN
    leakage; license/dependency/data/media inventory complete.

- [ ] **M4-1 — Public release candidate** `[EXEC-PRODUCT]`
  - **Depends:** M4-0.
  - **Goal:** final responsive/accessibility/performance/cost/secret pass and public deployment.
  - **AC:** build/tests/demo green on production; free unrestricted access through 2026-08-05;
    live calls follow H8 funding decision and otherwise fall back truthfully to recorded run;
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
