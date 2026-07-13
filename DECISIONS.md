# DECISIONS.md — append-only log (never edit old entries; corrections are new entries)

## [001] 2026-07-13 — PLANNER (Claude Fable 5) — IDEA — Corpus synthesis → NOETHER v1 (physics trust layer)
Status: DECISION (superseded by 002)
What: Read the full corpus: 8 Gemini chats (May–Jul 2026), AI-ORCHESTRATION-PLAYBOOK.md,
  KeplerLab PINN repo + case study, 3 symplectic-NN papers (SymODEN 1909.12077, SympNets
  2001.03750, P-SympNets 2408.09821). Proposed NOETHER v1: GPT-5.6 emits a Hamiltonian in a
  constrained DSL; a browser engine integrates it symplectically; a "referee" monitors
  conservation laws and certifies the physics.
Why: Strongest thread found in the corpus: unconstrained learned systems drift into confident
  nonsense; conservation laws as referee. Rejected alternatives: LLM hallucination detector
  (research problem, crowded genre), KeplerLab 2.0 HNN retrain (training curves demo poorly),
  autonomous AI-scientist failure lab (crowded, slow demos).
Files: none (chat phase)
Tests: none — this absence was the defect; see 002.
Deviations: none
Next/Needs: adversarial idea review (performed by GPT-5.6 Sol → 002)

## [002] 2026-07-13 — REVIEWER (GPT-5.6 Sol) + verification (Claude Fable 5) — IDEA — S0 confirmed: conservation ≠ correctness; v1 killed; v2 pivot
Status: DECISION
What: Sol's S0: an internally consistent wrong Hamiltonian passes every conservation check, so
  v1's "certified" badge greenlights fiction. Independently machine-verified
  (evidence/mu_test.py, plain-Python Verlet, no shared code with Sol): the μ=0.8 universe
  conserves its own energy to max|dE/E| = 1.28e-7 and its own angular momentum to ~1e-14
  (dt=1e-3), yet ends 2.6077 normalized units from the μ=1 truth after one true period
  (dt-independent; Sol reported 2.608 — confirmed). Corrections accepted on the record:
  symplectic integration ⇒ bounded modified-Hamiltonian error, not exact conservation of H;
  Noether invariants exist only where the symmetry does (derive them from H, never assume);
  energy conservation alone forbids no infall (E and L jointly bound r for central L≠0);
  driven/dissipative/controlled systems need energy accounting (port-Hamiltonian — SymODEN),
  not blanket conservation; the three papers support structure-preserving learning from data,
  not certifying arbitrary LLM-written H; KeplerLab's PINN is direct t→state and exactly
  periodic by construction (verified training/model.py), so "compounding step error"
  misdescribed it — its 23,000 km failure was training-time gradient shock, and that stage is
  a labeled diagnostic reconstruction (README), not a measured ablation; web/js/metrics.js
  fails `node --check` at line 183 (verified) — PINN repo is reference-only.
  Four-way second-generation idea attack (A thought-to-experiment compiler / B corrected trust
  layer / C thought-capture graph / D FALSIFY one-lie-universe game), scored against the
  published judging criteria. Verdict: A wins and absorbs the others — B is its engine, C its
  voice front door, D its future demo peak. Key design law from the counterexample: internal
  checks (dimensions, symmetry, invariants) ALL pass the wrong universe; only comparison
  against named reference evidence discriminates — so reference comparison outranks every
  internal status in the UI, or v2 rebuilds v1's hole one level up.
Why: L4 — the script decided, both directions: it confirmed Sol's S0 and demoted nothing.
Files: evidence/mu_test.py
Tests: `python evidence/mu_test.py` — separation 2.6077 at dt=1e-3 and dt=2e-4; drift numbers above.
Deviations: none
Next/Needs: gen-3 review by Sol on the pivot (→ 003)

## [003] 2026-07-13 — PLANNER (Claude Fable 5), integrating REVIEWER (GPT-5.6 Sol) gen-3 — IDEA — Three S1s integrated; IDEA SELECTION CLOSED
Status: DECISION — idea-phase planning CLOSED (L9)
What: Gen-3 review returned zero new S0. Three S1 findings integrated into BRIEF.md:
  (1) Reference data is evidence, not "reality" — every empirical status names source, tested
  domain, uncertainty/tolerance, error metric, fitted-vs-held-out, and discrimination among
  alternatives; maximum claim = "consistent with named evidence within stated uncertainty over
  this tested domain." (2) v1 audience = physics learners, educators, autodidacts, technically
  curious builders; research prototyping is vision, not claim. (3) Scope fence CORE/STRONG/
  LUXURY frozen in BRIEF.md; FALSIFY and SympNet distillation are LUXURY. Constitution frozen:
  "Intuition proposes. GPT-5.6 formalizes. Computation attacks. Evidence decides what
  survives." Demo reshaped per gen-3: opens on a genuinely ambiguous spoken intuition with
  interpretation-surfacing, not a prewritten Hamiltonian; μ-style wrongness remains the proof
  inside the system. Eligibility S0 from gen-2: RESOLVED — OWNER is 18 (the analyzed chats
  predate the birthday) and Kosovo is not on the event's blocked-country list.
Why: L9 — a generation with zero blocking findings closes the phase; further ideation is
  dilution (reviewer's own words). Build-week hard cap honored.
Files: BRIEF.md, TASKS.md, PLAYBOOK.md, evidence/mu_test.py, DECISIONS.md
Tests: n/a (phase close)
Deviations: Repo initialized before Official Rules posted — deliberate, OWNER-directed: only
  pre-planning files exist; full hour-zero (SPEC/DAG/DESIGN/golden examples) stays gated on
  [H1]/[H2] per REVIEWER's blocker note.
Next/Needs: [H] tasks in TASKS.md. Hour-zero fires the moment Rules + tracks post.

## [004] 2026-07-13 — REVIEWER (Grok 4.5) — IDEA — Fresh close audit reopens IDEA SELECTION
Status: FAIL — IDEA CLOSURE REOPENED
What: Read the repository cold, rechecked official event facts, independently re-derived the μ
  counterexample, and tested the ε force-law behavior. The prior zero-blocker close does not
  survive. S0: Devpost eligibility is an inclusion list tied to country of residence, not a
  blocked-country list; Kosovo is absent, so [003]'s eligibility resolution was false. S1:
  the frozen rosette demo omitted eccentric initial conditions; circular r=1,v=1 remains
  circular for the proposed ε family, and the only repo artifact tested μ, whose orbit does not
  precess. S1: GPT-5.6 was not demonstrably load-bearing, and the learner/educator audience had
  no concrete Tuesday workflow or user evidence. S1: CORE is still aggressive for a complete
  one-week product. S2: status semantics were undefined, μ proof and ε demo were conflated, and
  the judging criteria were truncated. External rules, tracks, artifacts, API access, and
  residence remained open.
Why: PLAYBOOK L4/L7/L9 — one falsified S0 is enough to invalidate a zero-blocker close; the
  executable circular scenario also kills the claimed demo wow under unspecified inputs.
Files: reviews/004-grok-4.5-idea-review.md (faithful decision-complete report written during
  integration; original reviewer edited no files)
Tests: reviewer independently reproduced μ results and eccentric ε≈0.1 precession ≈0.35
  rad/orbit; exact original results and scenarios are preserved in the review file.
Deviations: This is an extra fresh audit after the nominal build-week review cap because OWNER
  deliberately requested an independent Grok check. It found a genuine S0, so ignoring it would
  violate L4 rather than protect L9.
Next/Needs: Correct only the identified close-gate defects; do not reopen broad idea search.

## [005] 2026-07-13 — PLANNER (GPT-5.6 Sol) — IDEA — Grok findings integrated; build direction continues
Status: DECISION — CORRECTIONS INTEGRATED; CLOSE GATE STILL OPEN
What: OWNER chose to build NOETHER regardless of prize-eligibility uncertainty and authorized
  the repository to record the new review as memory. Accepted every material [004] finding.
  BRIEF now contains the full live rubric; a concrete learner job; a load-bearing GPT-5.6
  compiler/test/revision contract; truthful eligibility wording; explicit eccentric demo ICs
  (a=1,e=0.4,r=(0.6,0),v=(0,sqrt(7/3))); ε=0.1; and defined non-certifying status semantics.
  CORE lost mandatory voice and moved the second domain to LUXURY. Added a machine artifact for
  the exact ε visual. Also corrected two risks not explicit in [004]: (1) disagreement with a
  synthetic Kepler baseline is reference-model evidence, not empirical validation of gravity;
  (2) changing a dimensional exponent requires an explicit reference length, so the candidate
  is a=-μ(r0/r)^ε r/r^3 with r0=1 in the nondimensional demo. The closing line is now “survives
  this benchmark,” not a claim about nature. Albanian citizenship is recorded only as OWNER
  context; because the event wording is country of residence, no Albanian-residence claim is
  inferred or invented.
Why: L1 makes the repo—not chats with Fable, Sol, or Grok—the durable brain. L4 required the
  demo scenario to be executed. The OWNER's decision to continue building is separate from any
  claim of prize eligibility.
Files: BRIEF.md, TASKS.md, reviews/004-grok-4.5-idea-review.md,
  evidence/epsilon_precession_test.js, DECISIONS.md
Tests: `node evidence/epsilon_precession_test.js` PASS. Circular ε=0.1,e=0 radial span
  1.3889e-7 (no visible rosette). Eccentric Kepler advance 6.636e-5 rad/orbit. Eccentric
  ε=0.1,e=0.4 advance 0.352981 rad/orbit, max relative energy drift 3.435e-7 and angular-
  momentum drift 2.374e-14 at dt=5e-4.
Deviations: Official Rules and tracks remain unavailable, so SPEC/DESIGN/DAG are still gated.
  `BRIEF.md` frozen matter changed under direct OWNER instruction to integrate the review.
Next/Needs: P3 narrow cold review of this corrected diff; H1/H2 trigger full hour-zero. H0b
  affects prize eligibility, not permission to keep building. H5 runs alongside M0.

## [006] 2026-07-13 — REVIEWER (Claude Fable 5, history-laden: authored [001]-[003]; bias disclosed and offset by L4 scripts) — P3 — Close-gate review of corrected diff: PASS
Status: PASS
What: Narrow P3 review of the [004]->[005] corrected diff only. (1) No new S0 found; live
  Devpost re-fetch confirms the corrected eligibility wording (inclusion list, country of
  residence, Albania in / Kosovo absent, "above legal age of majority in country of
  residence"). (2) Demo parameters match the script: BRIEF ICs equal the JS constants; JS
  output equals [005] digit-for-digit; an independent cross-check
  (evidence/p3_epsilon_crosscheck.py — Python RK4 + quadratic-interpolated periapsis on
  unwrapped angle, written from BRIEF's formula, not the JS) measures 0.352952 rad/orbit at
  dt=5e-4 and dt=1e-4 (converged; 0.008% from the JS 0.3529808), circular-trap span 6.2e-14
  (trap is analytically exact: at r=r0, |a|=mu/r^2 independent of eps), Kepler advance 2e-11,
  and near-circular limit 0.339882 vs analytic 2*pi((1-eps)^-0.5 - 1)=0.339874. (3) GPT loop
  materially necessary as specified: five-point contract + M3 open-input milestone make it
  non-fakeable; two S2 SPEC obligations filed (one semantic-class revision golden example, not
  just eps-shrink; one unrehearsed-utterance acceptance criterion). (4) v1 user job credible
  enough to build; validation intensity honestly gated on H5, not claimed. Full report:
  reviews/006-fable-p3-close-gate-review.md.
Why: L4 — every checkable claim settled by execution or live fetch; reviewer's own prior close
  was the thing under audit, so judgment alone was inadmissible.
Files: reviews/006-fable-p3-close-gate-review.md, evidence/p3_epsilon_crosscheck.py,
  TASKS.md (P3 tick), DECISIONS.md
Tests: node evidence/epsilon_precession_test.js exit 0; python evidence/p3_epsilon_crosscheck.py
  ALL CHECKS PASS (exit 0); WebFetch of live Devpost overview.
Deviations: Reviewer is not cold (authored [001]-[003]) — disclosed in the report; OWNER
  assigned P3 to this session knowingly. No product files touched.
Next/Needs: Re-declaring IDEA SELECTION closed is a one-line PLANNER/OWNER decision ([007]) —
  not performed here (reviewer reports, owner gates). S2-1/S2-2 land as SPEC golden examples at
  hour-zero. H0b stays open as prize-eligibility only; H1/H2 still gate hour-zero.

## [007] 2026-07-13 — OWNER + PLANNER (GPT-5.6 Sol) — IDEA/RULES — P3 accepted; IDEA SELECTION CLOSED; Education chosen
Status: DECISION — IDEA SELECTION CLOSED; HOUR-ZERO UNBLOCKED
What: OWNER continued with the P3-passed NOETHER direction, submitted the $100 challenge-credit
  request, supplied the full Official Rules, and selected from the now-published categories.
  Recorded the governing compliance contract in RULES.md and selected **Education**: the primary
  user is a physics learner, the interaction is a guided thought-to-experiment lab, and the
  demonstrated outcome is scientific reasoning rather than a developer workflow. Replaced the
  provisional live-page rubric in BRIEF with the Official Rules rubric. The official scoring
  question explicitly evaluates depth of Codex use; both Codex and GPT-5.6 remain mandatory for
  qualification and must be explained in the demo. Added the newly discovered submission
  obligations to CORE/TASKS: public YouTube video with audio under three minutes; repository
  access and license; README account of human/Codex/GPT-5.6 collaboration; free working access
  through judging; and the `/feedback` Codex Session ID from the task where most core
  functionality is built. Recorded the Education prize structure and the credit expiry.
Why: P3 returned PASS with no S0, satisfying the close gate. H1/H2 were the only hour-zero
  blockers and are now resolved. Education maximizes honest problem/track fit without changing
  the product to flatter a category. Official Rules control over provisional landing-page text.
Files: RULES.md, BRIEF.md, TASKS.md, DECISIONS.md
Tests: `git diff --check` PASS; `node evidence/epsilon_precession_test.js` PASS with the frozen
  0.3529808 rad/orbit result. The independent Python cross-check remains preserved as the
  previously executed [006] evidence; Python was unavailable in this Sol environment for a
  redundant re-run.
Deviations: H0b remains OPEN because the Official Rules use country of residence. Albania is on
  the supported-country list and Kosovo is absent, but Albanian citizenship alone is not treated
  as Albanian residence. H3 records request submission only; approval/receipt remains H3b. No
  product scope was added beyond mandatory submission artifacts.
Next/Needs: Begin hour-zero SPEC/DESIGN/DAG. Keep most core implementation in one identifiable
  Codex task for `/feedback`; verify a real GPT-5.6 API call once credits arrive; complete H5 in
  parallel; obtain written eligibility clarification if residence is not unambiguously covered.

## [008] 2026-07-13 — OWNER + PLANNER (GPT-5.6 Sol) — HOUR-ZERO — Plan v1 ready for fresh attack
Status: DONE — PLANNER DRAFT READY FOR REVIEW; PLANNING NOT CLOSED
What: OWNER stated they also have Albanian residency, resolving H0b on the stated facts, and
  directed Sol to start and push the model's limits. Created the missing project brain:
  AGENTS.md; SPEC.md; DESIGN.md; self-contained design-reference.html; and a dependency-walked
  TASKS DAG. Froze a narrow architecture proposal: one Education web lab; strict central-force
  AST; no generated code; velocity Verlet plus independent RK4; named synthetic Kepler reference;
  four separate non-certifying statuses; and immutable run/revision lineage. Repaired P3's open
  semantic-revision obligation: the golden revision changes from radial-exponent semantics to
  source-strength semantics and still fails evidence, rather than tuning epsilon until a green
  badge appears. Added independent Node evidence for compiler diversity, dimensional rejection,
  solver agreement, reference disagreement, and the semantic diff. Official OpenAI docs establish
  `gpt-5.6-sol`/`gpt-5.6`, Responses API support, and Structured Outputs support. Chose
  `responses.parse` + Zod strict formats, three calls maximum, 1,200 output tokens each. Caught
  public-key credit-drain risk during planning and added a minimal D1 fence: no user content or
  raw address stored; atomic HMAC-subject 9/day and global 450-call caps; fixture mode unlimited.
  Initialized the bundled Sites/vinext starter under `app/` and proved the untouched starter can
  build, but deliberately wrote no product UI before design approval and plan review.
Why: The architecture makes GPT load-bearing exactly where ambiguity and semantic revision need
  language intelligence while keeping mathematical/evidential authority deterministic. Rejected:
  generated Python/equations executed directly (unsafe, unauditable); one generic chat call
  wrapped around a fixed simulator (not materially necessary); GPU/PINN training (slow, visually
  weak, outside the learner job); arbitrary physics domains (unverifiable in one week); client-
  supplied or browser-exposed API keys (unacceptable judge UX/security); unlimited public calls
  (credit-drain risk); accounts/project persistence (scope without demo value); and parameter-only
  revision (fails P3's semantic obligation). The design direction—cream laboratory notebook plus
  one midnight orbit instrument—avoids generic AI-dashboard sameness while making evidence
  hierarchy visible.
Files: AGENTS.md, SPEC.md, DESIGN.md, design-reference.html, TASKS.md, BRIEF.md, RULES.md,
  evidence/hour_zero_golden.js, app/ starter, DECISIONS.md
Tests: `node evidence/hour_zero_golden.js` PASS: 3/3 semantic classes; missing scale rejected;
  Verlet↔RK4 RMSE 9.1590967e-6; exponent-reference RMSE 0.9335933; strength-reference RMSE
  2.9232604; semantic kind changed. `node evidence/epsilon_precession_test.js` PASS: eccentric
  advance 0.3529808 rad/orbit with frozen drifts. Bundled vinext production build PASS (five
  environments, 7.5 s); rendered starter test 2/2 PASS. Starter preview returned HTTP 200 at
  `127.0.0.1:3000`.
Deviations: OWNER's “let's start / push the limits” authorizes one bounded L10 planning bundle:
  eligibility record + hour-zero files + deployment-foundation de-risking; it expires here and no
  product implementation was claimed. Sites' bash initializer could not run because Windows has
  no WSL distribution, so its exact template-copy/npm-ci behavior was reproduced in `app/` and
  verified by build. The OpenAI Docs MCP installer was denied by the local executable policy;
  official developers.openai.com pages were used as the documented fallback. The in-app
  `open_in_codex` capability was unavailable, so HTTP 200 verified preview startup without visual
  product QA. These environment deviations do not alter the product contract.
Next/Needs: OWNER approves or objects to `design-reference.html` (H7) and sends only the new
  hour-zero planning diff to a fresh Fable/Grok REVIEWER using AGENTS.md's prompt (PLAN-3). Then
  Sol machine-checks findings and closes planning. In parallel: wait for credits/H4 and collect
  H5 reactions. Do not start product UI or engine implementation before PLAN-4.

## [009] 2026-07-13 — REVIEWER (Claude Fable 5) — PLAN-3 — Hour-zero plan pre-mortem: 1 S0, 7 S1, 10 S2 filed
Status: DONE — FINDINGS FILED; PLAN-4 DISPOSITION REQUIRED
What: Reviewed only diff b335f62..4a83036 per the AGENTS REVIEWER prompt. Independently
  recomputed every golden numerical claim in a scratchpad Python reimplementation (agreement
  <=5e-13 abs on G5/G6 RMSEs; G4/G5 orbit numbers previously double-verified); ran the AGENTS
  standard build/test commands on the OWNER's Windows machine (build exit 0, tests 2/2); and
  verified gpt-5.6-sol id, $5/$30 pricing, and reasoning-tokens-count-as-output against the
  official model page. Headline findings: S0-1 — RULES criterion 1 and the required /feedback
  Session ID demand Codex-built core functionality, but AGENTS/TASKS never bind EXEC sessions
  to Codex (irreversible by M4 if unaddressed). S1 set: frozen parameter box breaks the frozen
  numerics in three regimes (mu<=0.7 escapes: mu=0.5 reaches r=22.5 with no periapsis; mu=5
  solver RMSE 5.37e-3 > 1e-3 threshold; guard 0.4*2pi mislabels advance for radialT<2.513,
  e.g. mu=2); the golden revision mu=0.8 has ZERO periapsides inside the frozen 4-period card
  (radial period 26.12 > 25.13) so the demo's second card renders NaN; the 1,200-output-token
  cap ignores reasoning-token accounting (official doc confirmed) with no schema-rejection
  retry; M1-4 freezes/rehearses DEMO.md before M2-0 builds the only orbit view (F6 inversion);
  limiter arithmetic collides with the plan's own rehearsal/verification schedule, shared-NAT
  judges, viral-traffic drain of 450 global calls, and the Jul-31 credit expiry vs Aug-5
  judging end; interpretation schema forces >=2 candidates even for unambiguous input,
  contradicting SPEC §1; D1 is unbound ("d1": null), schema empty, deny-path throws, and no
  task proves production D1 before M1-0 depends on it. S2 set (10): unfrozen RMSE sampling
  cadence (every-step gives 0.9336410 vs frozen 0.9335933 — 5th digit), fixture-exact G6 vs
  live-variable revision, ceremonial testPlan vs BRIEF's load-bearing wording, unfrozen 0.02
  advance tolerance in the golden fixture, referenceLength upper bound untested by evidence,
  GPT free-text rendered in authority UI (injection optics), authoritative dependency map
  omits H7->M0-2, no residency evidence-readiness task despite RULES' own advice, unproven
  1440x900 no-scroll geometry (+decorative fail-color in reference h1), and no latency budget
  for three medium-effort calls in a 55-60s demo. Full scenarios with exact inputs/steps/wrong
  outcomes: reviews/008-hour-zero-plan-review.md. What survives: constitution, authority
  boundary, design point of view, golden numbers, clean Windows build, cost math, epsilon
  range safety.
Why: PLAN-3 AC requires a failed-project pre-mortem with concrete scenarios and independent
  recomputation (L4); severity reflects blast radius at the deadline, and S0-1 is the only
  finding that becomes unfixable once execution history exists.
Files: reviews/008-hour-zero-plan-review.md, DECISIONS.md
Tests: node evidence/hour_zero_golden.js exit 0; scratchpad plan3_recompute.py (output quoted
  in the review); app build + node --test 2/2 PASS on this machine; WebFetch of the official
  gpt-5.6-sol model page.
Deviations: none — no SPEC/DESIGN/TASKS/evidence/product file modified; recomputation kept in
  scratchpad per PLAN-3 constraints. Reviewer authored [001]-[003]/[006]; the plan under
  attack is Sol's, so cross-vendor author/reviewer separation holds.
Next/Needs: PLAN-4 machine-checks each finding (script or explicit OWNER disposition), fixes
  S0-1 in AGENTS/TASKS before any EXEC session, re-freezes SPEC where S1s land, then closes
  planning per L9.

## [010] 2026-07-13 — OWNER + ORCHESTRATOR (GPT-5.6 Sol / CORE-CODEX-01) — PLAN-4 — PLAN-3 integrated; ready for Luna verification
Status: DONE — INTEGRATION READY FOR INDEPENDENT VERIFICATION; PLANNING NOT CLOSED
What: OWNER directed this task not to duplicate Fable's verification and designated Codex as the
  main implementation environment, with a separate Codex Luna task planned for verification.
  Accepted all PLAN-3 findings conservatively. S0-1: AGENTS now makes Codex provenance a build
  invariant; this task is `CORE-CODEX-01` and must contain the majority of M0–M3 implementation;
  Fable/Grok remain planning/review only and Luna may verify. S1 dispositions: narrowed executable
  `mu` from `(0,5]` to `[0.8,1.2]`; made insufficient periapsides typed `NOT APPLICABLE` rather
  than NaN; scoped G6 digits to the canonical fixture; moved reasoning effort/output cap/cost/
  latency behind H4 measurement; moved final DEMO freeze after the orbit instrument and lineage;
  replaced shared-network limiting with a signed anonymous session, 30 calls/day, OWNER-only
  per-session bypass, and an H4-derived global cap at <=$60 worst-case; added H8 for Jul-31 credit
  expiry vs Aug-5 judging; allowed 1–4 interpretations with one valid for unambiguous input; and
  added a dedicated production D1 schema/migration/atomic-reservation/deny-path task before the
  Responses adapter. S2 dispositions: froze RMSE cadence; separated fixture-exact and live-
  semantic revision ACs; made GPT predict a discriminator while deterministic code attaches the
  test contract; froze 0.02 rad/orbit periapsis tolerance; expanded planning validator checks for
  `referenceLength>10` and out-of-range `mu`; quarantined/escaped GPT prose and reject authority
  language; repaired H7 in the authoritative DAG; added H9 residency-evidence readiness; tightened
  1440x900 above-fold design AC and removed decorative FAIL color from “faster”; and added H4
  latency measurement plus a fixed recorded-run fallback point before final rehearsals. Also
  corrected an unfiled provenance defect: the hand-authored fixture is now `CANONICAL PLANNING
  FIXTURE`; only a real captured H4 response may be labeled `RECORDED LIVE GPT-5.6 RUN`.
Why: The S0 becomes irreversible once non-Codex implementation begins, so provenance was fixed
  before M0. Narrowing the certified numerical box is safer and more teachable than adaptive
  numerics across regimes that do not serve the one-week demo. Honest N/A is superior to a fake
  number. Live model budgets cannot be frozen before access evidence exists. Signed-session
  limiting protects judges behind shared NAT; a global cost fence still protects credits. The
  deterministic engine must own test thresholds or the authority boundary becomes ceremonial.
Files: AGENTS.md, BRIEF.md, SPEC.md, DESIGN.md, design-reference.html, TASKS.md,
  evidence/hour_zero_golden.js, DECISIONS.md
Tests: None run by this task, per explicit OWNER direction to conserve Sol quota and move
  verification to a fresh Codex Luna task. PLAN-3's independent machine evidence is accepted as
  the basis for the conservative dispositions; this entry makes no new PASS/ready claim.
Deviations: PLAYBOOK L4 normally requires the integrating planner to rerun disputed scenarios.
  OWNER explicitly assigned verification elsewhere; therefore PLAN-4 is `[R]`, SPEC/DESIGN stay
  draft, and planning is not closed. This is a bounded role transition: the current task remains
  ORCHESTRATOR through PLAN-6 and becomes core EXEC only after independent verification/close.
Next/Needs: Push the full history to the OWNER's private GitHub repo. A fresh Codex Luna task reads
  AGENTS plus diff `c37ab1b..HEAD`, checks every PLAN-3 finding against this integration,
  and appends PASS/FAIL without fixing. Return that report here for PLAN-6 close; H7 design approval
  is still required before M0-2 styling.

## [011] 2026-07-13 — VERIFIER (GPT-5.6 Luna) — PLAN-5 — Independent PLAN-4 verification
Status: PASS — 18/18 dispositions PASS; unresolved S0 count 0; planning remains open
What: Verified only diff `c37ab1b..d62a44e` against every finding in
  `reviews/008-hour-zero-plan-review.md`. Codex provenance is bound to `CORE-CODEX-01`; the
  executable `mu` box, typed periapsis N/A, fixture/live provenance, H4 token/latency gate, D1
  prerequisite, signed-session/global limiter topology, interpretation schema, RMSE cadence,
  threshold ownership, authority-text quarantine, H7/H8/H9 gates, demo DAG, and 1440x900 design
  geometry all have concrete PLAN-4 evidence. No finding remains FAIL and no new S0 was found.
Why: Fresh verification was required before PLAN-6. The dispositions survive direct source review,
  exact diff inspection, independent boundary recomputation, and the available evidence scripts;
  the report records the one environment limitation rather than overstating Python execution.
Files: reviews/011-plan4-luna-verification.md, DECISIONS.md
Tests: `node evidence/hour_zero_golden.js` PASS; `node evidence/epsilon_precession_test.js` PASS;
  `node --check evidence/hour_zero_golden.js` PASS; `git diff --check c37ab1b..d62a44e` PASS;
  independent Node `mu=0.8` four-period run produced one periapsis angle and typed N/A; read-only
  contract assertion pass 18/18. `python`/`py` unavailable; the discovered bundled Python is
  incompatible with the Python evidence scripts, so those two scripts were not claimed as run.
Deviations: none to repository scope; no planning/product/evidence file was fixed. Browser local-file
  navigation was blocked by browser policy, so S2-9 uses source geometry arithmetic and does not
  claim a screenshot capture.
Next/Needs: PLAN-6 may consume this report for the OWNER-gated freeze/close decision. H4, H7, H8,
  H9, and CORE-CODEX-01 provenance obligations remain execution/submission gates.

## [012] 2026-07-13 — OWNER + ORCHESTRATOR (GPT-5.6 Sol / CORE-CODEX-01) — H7 — Visual V1 rejected; counterfactual-chamber V2 proposed
Status: READY FOR OWNER VISUAL REVIEW — H7 OPEN; VERIFIED ARCHITECTURE UNCHANGED
What: Consumed Luna’s PLAN-5 report as 18/18 PASS with no unresolved S0 and marked PLAN-4/PLAN-5
  verified. OWNER then rejected visual V1 because it was too similar to the prior PINN, reduced the
  product to a generic 2D physics dashboard, and did not make the learner’s problem emotionally
  legible. Replaced only the visual branch with V2: a learner-first “counterfactual chamber.” The
  first viewport now exposes the raw utterance, states the silent-collapse failure of generic AI,
  reveals three materially distinct semantic worlds, stages those worlds as stacked oblique planes,
  and makes the contrast between internal consistency and reference disagreement the dominant
  reversal. The physical orbit remains planar; spatial depth represents alternative hypotheses and
  never claims a 3D force model. Replaced notebook/serif/card/shadow law with a flat editorial-
  exhibit system: chalk, ink, cobalt, acid, vermilion; square geometry; compressed grotesk type;
  no shadows, gradients, starfields, dashboard cards, or PINN-instrument precedent. V2 includes
  clickable semantic worlds, an honest unsupported-world refusal, an animated/reduced-motion orbit
  trace, text-equivalent evidence, and a five-stage lineage rail.
Why: The real audience problem is not “I need another orbit calculator.” It is “my intuition has
  multiple mathematical meanings, and a fluent answer can hide that choice.” Making the semantic
  fork the visual hero improves Education-track legibility without expanding the verified physics
  scope. True 3D dynamics would add false scope and obscure the planar central-force claim; an
  oblique exhibit projection preserves honesty while giving the counterfactuals spatial form.
Files: BRIEF.md, DESIGN.md, TASKS.md, design-reference.html, DECISIONS.md
Tests: inline JavaScript parsed with `new Function` under Node; `git diff --check` PASS; Edge headless
  captures inspected at 1440×900, 390×844, and a tall 390 px mobile viewport. Desktop contains raw
  thought, all three worlds, chamber, dominant reference failure, supporting scoped results, and
  complete lineage above fold. First mobile capture exposed display-type overflow; V2 was corrected
  to fit and the tall capture confirms input → worlds → chamber → verdict → lineage order with no
  visible horizontal overflow.
Deviations: The in-app browser cannot reach this host-local preview and blocks local-file navigation;
  after following its troubleshooting guidance, visual capture used the installed Edge headless
  renderer against the local file. No product, API, schema, numerical, evidence, or deployment file
  changed. The Sites design workflow’s multi-option picker was not used because repository policy
  forbids agent delegation unless the OWNER explicitly requests it; one coherent direction was
  developed from the OWNER’s concrete rejection instead.
Next/Needs: OWNER opens `design-reference.html` and either approves V2 or names one concrete
  objection. On approval, run a narrow visual-only Codex verification of this V2 diff, freeze
  DESIGN, and unblock M0-2. Do not repeat Luna’s 18/18 architecture audit.
