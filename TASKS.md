# TASKS.md — executable Build Week DAG

Status: **M0 IMPLEMENTED AND GREEN — PRIVATE DEPLOYMENT IN PROGRESS; INDEPENDENT VERIFICATION
PENDING.** PLAN-4 remains verified 18/18. The OWNER rejected both static design references and
explicitly authorized CORE-CODEX-01 to implement the stronger living product before the next visual
review; H7 now reviews the working product and does not block M0.
Task states: `[ ]` unclaimed, `[C:ROLE]` claimed, `[R]` ready for independent verification,
`[x]` verified. `CORE-CODEX-01` is the designated majority-core implementation task.

## Authoritative dependency map

```text
PRE-0..4 ──→ PLAN-0 ──→ PLAN-1 ──→ PLAN-2 ──→ PLAN-3 ──→ PLAN-4
PLAN-4 ──→ PLAN-5[LUNA] ──→ PLAN-5E ──→ PLAN-5R ──→ PLAN-5F ──→ PLAN-5R2
PLAN-5R2 ──→ PLAN-5F2 ──→ PLAN-5R3 ──→ PLAN-6
PLAN-6 ──→ M0-0 ──→ M0-1 ──┬──→ M0-3 ──→ M0-4 ──→ M0-5[deploy]
                            └──→ M0-2 ─────┘
M0-4 ──→ H7[OWNER working-product review]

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
- [ ] **H5** `[H]` Run three target-segment learner observations. Record current workaround, use
  moment, confusion, and whether each learner: identifies two meanings; states changed vs fixed;
  predicts before reveal; justifies a neutral experiment choice; explains nondiscrimination and
  internal-consistency vs reference agreement; authors/defends a belief diff; and answers the unseen
  transfer case with a mechanism. No invented quotes, percentages, mastery, or learning-gain claim.
  **Due:** 2026-07-15 18:00 CEST. **Blocks:** final impact claims only.
- [ ] **H6** `[H]` Keep the majority of M0–M3 work in designated Codex task `CORE-CODEX-01`, run
  `/feedback` there, and preserve its Session ID. Fable/Grok review and Luna verification do not
  implement core. **Due:** 2026-07-20 18:00 CEST. **Blocks:** M4-0.
- [ ] **H7** `[H]` Review the working M0 product. The OWNER rejected both V3 Evidence Shutter and
  Midnight Ledger as generic/static, preferred elements of V3, and explicitly ordered a stronger
  interactive synthesis followed immediately by M0 with no intermediate preview. Both references
  are superseded comparison artifacts. **Due:** at M0 handoff. **Blocks:** final visual freeze and
  submission capture only; does not block implementation.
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

- [R] **PLAN-5E — Integrate Education interaction contract** `[CORE-CODEX-01 ORCHESTRATOR]`
  - **Depends:** PLAN-5.
  - **Goal:** translate the private discovery corpus into a concrete learner job and five-act
    Intuition Loop without importing private material, changing the verified numerical model, or
    adding another physics domain.
  - **AC:** `EDUCATION.md`, BRIEF, SPEC, DESIGN, TASKS, and golden fixture agree on source-linked
    thought review, semantic contrast, prediction before compile/reveal, neutral experiment choice,
    circular/eccentric discrimination, learner-authored belief diff, transfer ordering, and the
    three-semantic-operation/four-HTTP-attempt ceiling; exact-quote fixture checks pass; DECISIONS
    records claim limits and scope.

- [x] **PLAN-5R — Narrow Education close review** `[FRESH REVIEWER]`
  - **Depends:** PLAN-5E.
  - **Goal:** attack only the new Education/interaction delta; do not reopen idea selection or repeat
    the verified 18-finding PLAN-4 audit.
  - **AC:** reviewer verifies schema/state/DAG consistency, compile-prompt prediction exclusion,
    operation/attempt arithmetic, neutral-label non-leakage, exact discrimination thresholds,
    revision ownership/order, transfer non-leakage, H5 observability, and no new S0. **Evidence:**
    `reviews/014-plan5r-education-close-review.md`; DECISIONS [014]; 0 S0, 7 S1, 5 S2; PLAN-6 not ready.

- [x] **PLAN-5F — Integrate PLAN-5R findings** `[ORCHESTRATOR]`
  - **Depends:** PLAN-5R.
  - **Goal:** fix all seven S1s and disposition all five S2s without broadening scope or changing the
    PLAN-4 numerical thresholds.
  - **AC:** strict split v2 fixtures; request-anchored quotes; premise/edit linkage; two learner
    evidence explanations; enforced diff→revision→decision/run→transfer order; V3 cannot run the
    wrong world; insufficient/non-finite evidence is inconclusive; stale state removed; pending lab
    hides paths; completed snapshots are immutable; mobile/accessibility laws are represented; all
    relevant scripts and adversarial probes pass; DECISIONS maps every finding.

- [x] **PLAN-5R2 — Focused findings recheck** `[FRESH REVIEWER]`
  - **Depends:** PLAN-5F.
  - **Goal:** recheck only PLAN-5R's 12 findings and the fixes they caused.
  - **AC:** report gives PASS/FAIL for each S1/S2 with machine/source evidence, confirms zero new S0,
    and edits only review/DECISIONS files. **Evidence:** `reviews/015-plan5r2-focused-recheck.md`;
    DECISIONS [016]; 10/12 PASS, S1-4/S2-4 failed, zero S0.

- [x] **PLAN-5F2 — Repair final PLAN-5R2 failures** `[CORE-CODEX-01 ORCHESTRATOR]`
  - **Depends:** PLAN-5R2.
  - **Goal:** repair only completion observability and the mobile one-act viewport shell.
  - **AC:** completion invokes bounded full learner-state validation and rejects empty explanation
    fields; a negative assertion proves `REFLECTION_INCOMPLETE`. At ≤760px the app owns a fixed
    `100svh` four-row shell, stage/control regions scroll internally, the action has a reserved row
    visible from the first frame, and expanded belief replay overlays instead of displacing it.

- [x] **PLAN-5R3 — Two-finding recheck** `[FRESH REVIEWER]`
  - **Depends:** PLAN-5F2.
  - **Goal:** recheck only PLAN-5R2 S1-4 and S2-4.
  - **AC:** both pass with source/machine evidence; no new S0; report and DECISIONS only; then PLAN-6
    may proceed without reopening the ten passing findings. **Evidence:**
    `reviews/016-plan5r3-two-finding-recheck.md`; DECISIONS [018]; 2/2 PASS, zero new S0.

- [x] **PLAN-6 — Freeze and close planning** `[CORE-CODEX-01 ORCHESTRATOR]`
  - **Depends:** PLAN-5R3.
  - **Goal:** integrate any verifier failures, set SPEC/DESIGN to FROZEN, and open M0 execution.
  - **AC:** OWNER-approved design or H7 remains the only styling gate; readiness checklist cites
    Luna evidence; planning declared CLOSED in DECISIONS. The V3 visual branch may remain explicitly
    unfrozen behind H7 while numerical, schema, API-boundary, and DAG law closes.

## M0 — deployed walking skeleton

- [R] **M0-0 — Site/runtime foundation** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** PLAN-6.
  - **Goal:** finish bundled Sites/vinext scaffold inside `app/`, remove starter identity, add
    test/build commands, environment example, and session-only state policy.
  - **AC:** clean dependency install; `npm run build` and product identity test pass; no persistence/auth;
    no secret or starter/codex-preview metadata in shipped output.

- [R] **M0-1 — Contracts, fixtures, validator** `[CORE-CODEX-01 / EXEC-ENGINE]`
  - **Depends:** M0-0.
  - **Goal:** encode SPEC interpretation v2, compilation v2, experiment, learner-state, failure,
    revision, and belief-replay contracts plus the canonical fixture.
  - **AC:** tests accept G1/G2/G10/G13 and enforce G11/G12/G14/G16; reject G3/G7/G8, authority-language
    injection, returned-utterance mismatch, quote-outside-request, unresolved thought/premise links,
    rejected selected premise, missing edited-meaning overlay, incomplete learner review/contrast/
    evidence reflection/revision decision, extra properties, duplicate/missing experiment prediction,
    NaN/Infinity, unsupported/mixed version or kind, model-supplied threshold, and code-shaped fields.

- [R] **M0-2 — Visual system and experiment shell** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M0-0 plus OWNER sequencing override in DECISIONS [021]; H7 reviews the result.
  - **Goal:** self-host the implemented fonts/tokens and render one living hypothesis surface across
    five real states. Do not reproduce either rejected reference or fall back to a dashboard wizard.
  - **AC:** token-enforcement test passes; 1440×900 captures show COMMIT, circular result, eccentric
    result, and REBUILD separately; 390×844 uses one act per screen; no clipped/wrapped-over text;
    truthful provenance remains visible; ≥44px targets, AA small-text contrast, programmatic groups,
    transition focus, pause/scrub, shutter gating, status labels, reduced motion, complete canvas text
    equivalent, and expandable belief trail work; forbidden-list grep is empty.

- [R] **M0-3 — Deterministic orbit engine** `[CORE-CODEX-01 / EXEC-ENGINE]`
  - **Depends:** M0-1.
  - **Goal:** implement both force laws, circular/eccentric contracts, Verlet, RK4, metrics,
    discrimination classifier, scoped statuses, and immutable run data.
  - **AC:** product tests reproduce SPEC G3–G6/G15 within frozen tolerances; golden circular reports
    `NON_DISCRIMINATING`, golden eccentric reports `DISCRIMINATING`, numerical failure reports
    `INCONCLUSIVE`; exact 2,515-sample requirement rejects empty/one-point/short/mismatched/non-finite
    arrays with the right reason; engine API contains no OpenAI dependency.

- [R] **M0-4 — Planning-fixture end-to-end flow** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M0-1, M0-2, M0-3.
  - **Goal:** complete CAPTURE → FORK → COMMIT → BREAK → REBUILD with the visibly labeled
    `CANONICAL PLANNING FIXTURE`, including a basic dual-experiment plot and belief replay.
  - **AC:** one browser session completes all states without API; frozen request, returned utterance,
    quotes, premise links, and learner overlays remain distinct; compile/GPT prediction/plot are
    unavailable before commitment; both experiments use the selected immutable model and switching
    consumes zero operations; pending lab reveals no trajectory; both learner evidence explanations
    precede belief-diff commit; GPT revision appears afterward; accept requires reported linked run or
    decline records null; transfer appears last; completed snapshots are inspect-only; absent
    periapsis is typed N/A, never NaN; GPT prose stays proposal text.

- [C:CORE-CODEX-01] **M0-5 — Day-one private deployment** `[CORE-CODEX-01 / EXEC-PRODUCT]`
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
  - **Goal:** exactly three semantic operations—interpret v2, compile v2, revise—with at most one
    total transport retry/four HTTP attempts, using H4-frozen token/latency/cost settings.
  - **AC:** `gpt-5.6-sol` and API key are server-only; `responses.parse` + strict Zod formats;
    maximum three semantic operations/four attempts; every attempt atomically reserves quota; one
    total transport/5xx retry; truncation/schema error is typed and
    selects recorded-run fallback; signed HttpOnly session gets 30 calls/day; OWNER secret bypasses
    only that session cap; H4-derived global call cap is <=$60 worst-case exposure and atomic;
    request-builder test proves learner prediction/experiment/reason/confidence never enter compile;
    experiment toggles, reflection, and transfer reserve zero calls.

- [ ] **M1-2 — Live compiler integration** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M1-1, M0-4.
  - **Goal:** replace the interpretation/compile fixture at the authority boundary while preserving
    learner ownership, deterministic verdicts, and a replayable live run.
  - **AC:** genuinely ambiguous input returns byte-equal utterance, request-anchored source units,
    premise ids, and ≥2 semantic classes; reviews/edited meaning are separate overlays; rejected
    premises cannot compile; unambiguous input may return 1; compile v2 returns unique predictions
    for both experiments only after commitment; only deterministic fields set statuses; provenance
    distinguishes live, recorded-live, and fixture truthfully.

- [ ] **M1-3 — Full numerical report** `[CORE-CODEX-01 / EXEC-ENGINE]`
  - **Depends:** M0-4.
  - **Goal:** periapsis result/N-A semantics, invariant drifts, solver comparison, reference RMSE,
    and typed failure packet.
  - **AC:** G5 exact precession/drift values reproduced at frozen sampling cadence; G6 four-period
    periapsis is `NOT APPLICABLE / INSUFFICIENT_PERIAPSES`; all cards show metric, comparator,
    tolerance, interval, provenance; no overall validity score and no NaN.

- [ ] **M1-4 — Semantic revision rerun** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M1-2, M1-3.
  - **Goal:** collect both evidence explanations and learner belief diff, then pass the committed diff
    with deterministic failure to GPT and show the interpretation-level formal proposal.
  - **AC:** learner evidence reflection/diff precede operation 3 and proposal reveal; fixture matches
    G6; live proposal changes semantic class/model kind without requiring `mu=0.8`; accept creates
    and reports the linked run, decline stores null run; transfer is unavailable until resolved;
    post-response rewrite triggers no hidden semantic operation; no improvement claim before evidence.

- [ ] **M1-5 — Demo draft and latency fallback** `[CORE-CODEX-01 ORCHESTRATOR]`
  - **Depends:** M1-4.
  - **Goal:** draft the 60-second five-act path before wow polish, with measured live-call budgets.
  - **AC:** draft names per-call p50/p95 from H4 and a fixed fallback decision point; slow/truncated
    live calls switch to the labeled recorded live run; no claim that replay is happening live.

## M2 — engineered wow

- [ ] **M2-0 — Discriminating experiment chamber** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M1-5.
  - **Goal:** upgrade the basic plot into the Evidence Shutter plus neutral circular/eccentric choice,
    overlap reversal, and radial-range transition with accessible pause/scrub.
  - **AC:** no evidence leaks before commitment; circular traces visibly overlap and receive dominant
    `NON_DISCRIMINATING`; pulling `OPEN THE RADIAL RANGE` changes only initial conditions; eccentric
    advance matches 0.35298 rad/orbit and receives `DISCRIMINATING`; exact text equivalent and
    reduced-motion states exist; 60 fps target on ordinary laptop without GPU.

- [ ] **M2-1 — Interactive belief replay** `[CORE-CODEX-01 / EXEC-PRODUCT]`
  - **Depends:** M2-0.
  - **Goal:** selecting words/map/meaning/human prediction/GPT prediction/test/result/revision
    highlights the exact linked artifact and owner.
  - **AC:** every stage traces to an immutable ordered snapshot; learner commitment precedes GPT
    prediction reveal; both evidence explanations/diff precede revision; decision/accepted report
    precedes transfer; completed controls are inspect-only; GPT prose stays proposal styling; a judge
    can explain the symbiosis and authority boundary in 60 seconds.

- [ ] **M2-2 — Freeze and rehearse DEMO.md** `[CORE-CODEX-01 ORCHESTRATOR + OWNER]`
  - **Depends:** M2-1.
  - **Goal:** freeze the real instrument/lineage path only after both exist.
  - **AC:** `DEMO.md` names every click/input/value/provenance/state, circular-to-eccentric reveal,
    learner action, and fallback decision; three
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
  - **Goal:** prove GPT loop is not a hard-coded form and the learner loop is not staged playback.
  - **AC:** five withheld in-domain utterances include unambiguous and ambiguous classes; at least
    four yield schema-valid outputs; ambiguous ones yield ≥2 material classes; unambiguous ones may
    yield one. One unrehearsed path must review/correct a thought unit, write a semantic contrast,
    commit before reveal, choose either experiment, explain both evidence distinctions, preserve
    diff→proposal→decision/run→transfer order, and answer transfer before feedback. Evaluator uses
    OWNER bypass and failures are logged, not massaged.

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

**CORE:** M0; live interpret/compile/revise; source-linked thought review; semantic contrast; learner
commitment; dual controlled experiments; deterministic discrimination; two solvers; named reference;
scoped evidence report; learner-authored evidence reflection and belief diff; explicit revision
decision/run; transfer probe; immutable belief replay; deployed complete experience; submission artifacts.

**STRONG:** editable thought-map links; learner orbit sketch; limiting-case display; parameter
sensitivity with a new prediction per forked run; educator export. Add only after M2-1.

**LUXURY — cut in this order:** arbitrary user datasets; oscillator domain; voice input; cross-session
Intuition Atlas; FALSIFY game; SympNet training/distillation; accounts/auth; cloud persistence;
multiplayer; mobile app.

No scope inside CORE is cut without an OWNER-approved append-only DECISIONS entry.
