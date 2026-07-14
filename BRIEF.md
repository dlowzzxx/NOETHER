# BRIEF.md — NOETHER

OpenAI Build Week · July 13–21, 2026 · participant count is volatile · $100k pool

Submissions close **2026-07-21 17:00 PT** = **2026-07-22 02:00 CEST**. The last 10% of the
clock belongs to polish and pitch (PLAYBOOK §5.9).

Current state: **IDEA SELECTION is closed; PLAN-4 passed independent Codex Luna verification
18/18 with zero unresolved S0.** The Official Rules are captured in `RULES.md`, Education is
selected, and the $100 credit grant was received 2026-07-14 but is labeled Codex-only rather than
API credit. `CORE-CODEX-01` is designated to build the
majority of core functionality. The OWNER states Albanian residency, so the residence gate is
resolved. Visual V1 was rejected as too close to the prior PINN; counterfactual-chamber V2 was a
material improvement but exposed a deeper gap: it showed the pipeline without yet creating a new
way to learn. `EDUCATION.md` and the V3 interactive Evidence Shutter reference now encode an OWNER-
directed expansion—source-linked thought review, prediction before reveal, circular-vs-eccentric
experiment discrimination, belief revision, and transfer. PLAN-5R found zero S0 but seven S1 and
five S2 defects. PLAN-5R2 passed ten and returned two bounded failures: empty learner explanations
could complete, and the mobile action was not actually viewport-resident. PLAN-5F2 repaired both and
PLAN-5R3 passed the focused recheck with zero new S0. **PLAN-6 is closed for implementation:** the
Education interaction, contracts, evidence semantics, authority boundary, cost fence, provenance,
and DAG are frozen. M0 is pushed and privately deployed as Sites version 1. H7 keeps only final
visual expression open; ChatGPT Developer Mode availability, the live GPT-5.6 hosted trace, final
interaction/design approval, and audience validation remain open.

---

## Product definition (selected direction; frozen for implementation)

NOETHER is an interactive apprenticeship in scientific thinking. A learner enters a messy,
half-formed physical intuition before they know the equation. GPT-5.6 preserves the thought as an
inspectable map, separates bundled meanings, and proposes explicit assumptions and a constrained
model—but it does not finish the thought for the learner. The learner chooses the meaning, commits
to a prediction, and decides which experiment should distinguish the competing worlds before any
result is revealed. Deterministic machinery then attacks the model with validation, independent
solvers, derived invariants, experiment-discrimination checks, and a named reference comparison.
The learner, not GPT, closes the loop by explaining what changed.

The bounded v1 laboratory is nondimensional central-force mechanics. Inside it, learners practice
and make visible six model-building moves: **separate meanings, name assumptions, predict, select
and justify a test, read scoped evidence, and revise.** One session does not establish general
scientific literacy or cross-domain transfer.

## Constitution (FROZEN)

> **“Intuition proposes. GPT-5.6 formalizes. Computation attacks. Evidence decides what survives.”**

- The user's intuition generates candidate explanations; it is never treated as truth.
- GPT-5.6 is never treated as truth. The deterministic engine accepts only schema-valid ASTs,
  never generated executable code.
- No plotted result appears before the learner commits a qualitative prediction and experiment
  choice. GPT may reveal a competing prediction only after that commitment.
- Internal mathematical consistency is **not** empirical truth. `evidence/mu_test.py` proves
  that a wrong universe can conserve its own invariants beautifully.
- A baseline model is not nature. Matching or disagreeing with a synthetic Kepler trajectory
  establishes only **agreement with that named reference model**. It is not an empirical
  validation of gravity.
- Every dataset result must name the source, synthetic/observational status, tested domain,
  tolerance or uncertainty, error metric, fitted-vs-held-out status, and whether it actually
  discriminates the candidate from alternatives.
- The maximum claim is: **“consistent with this named evidence within stated uncertainty over
  this tested domain.”** Never “correct,” “true,” or “matches reality.”
- The system never congratulates a user for “discovering” established or incorrect physics.

## Audience and concrete v1 job

Primary user: a physics learner or autodidact whose intuition outruns their ability to turn a
question into equations, hold all the variables in working memory, and design a falsifiable test.
Current workarounds are a generic LLM that answers too early, a hand-built notebook that assumes the
equation is already known, or a fixed simulation that cannot express the learner's meaning.
NOETHER's v1 job is:

> Given a messy physical “what if?”, help me preserve what I meant, separate the possible models,
> predict what each would do, select and justify a test that can tell them apart, and revise my own
> understanding after the evidence—without surrendering judgment to the AI.

An educator can inspect the session's on-screen reasoning trail and transfer probe rather than merely
a final answer.
Research prototyping and measured learning-gain claims remain future work. TASKS H5 observes the
specific learner transformation without inventing impact.

## Judging criteria (Official Rules; captured 2026-07-13)

Stage 1 is pass/fail: reasonable fit with the selected theme and use of the required APIs/SDKs.
Stage 2 contains four equally weighted criteria:

1. **Technological Implementation** — how thoroughly and skillfully the project uses Codex,
   and whether the code reflects genuine effort and a working, non-trivial implementation.
2. **Design** — a complete, coherent, working/runnable product experience, not merely a
   technical proof of concept.
3. **Potential Impact** — a credible, specific real problem and audience, with a demonstrated
   solution that actually addresses that problem.
4. **Quality of the Idea** — creativity, novelty, and differentiation.

Ties break in that order, so Technological Implementation has strategic priority. A qualifying
project must still use **both Codex and GPT-5.6**, and the under-three-minute demo must explain
both. `RULES.md` is the complete repo-local compliance contract. The earlier live-page wording
is historical and does not override the Official Rules.

## Why GPT-5.6 is load-bearing

GPT-5.6 is not decorative narration over a simulator. In the golden path it must:

1. preserve a frozen raw thought as typed observations, questions, analogies, claims, and
   uncertainties while retaining exact request-anchored source phrases and premise links;
2. turn that thought plus dataset context into **multiple materially different, typed candidate
   hypotheses** and ask the minimum ambiguity-changing question;
3. compile the learner-selected/edited meaning into a schema-valid model AST, assumptions, and one
   qualitative prediction for each frozen experiment; the engine—not GPT—attaches thresholds;
4. reveal those predictions only after the learner commits theirs;
5. consume structured formal/numerical/data-fit failures and emit a semantically revised AST; and
6. explain the proposed revision only after the learner commits the evidence reflection and belief
   diff; the learner then accepts/runs or declines before transfer appears.

Without GPT-5.6, this product collapses from open-language interpretation to pre-authored forms that
require the learner to select or encode the model. The demo and repository must expose the structured
model/tool trace so judges can see this is a non-trivial compiler-and-agent loop, not a thin chat
front door.

Transport is not the intelligence role. The primary live surface is an official ChatGPT App: with
GPT-5.6 Sol visibly selected, the host model creates the typed interpretation/compile/revise tool
arguments and NOETHER validates and executes them through MCP. The standalone Sites app remains the
unrestricted judge surface. A separately billed Responses adapter is a last-resort transport only;
neither “Sign in with ChatGPT” nor a ChatGPT subscription is treated as API authorization.

## Scope fence (FROZEN; changes require an OWNER-approved DECISIONS entry)

**CORE (lose without it):**

- Messy text input. Voice is optional unless time remains.
- One constrained domain: nondimensional 2D central-force mechanics.
- Bounded Thought Buffer → GPT-5.6 thought map/ambiguity → candidate hypotheses → learner prediction
  → selected DSL AST/GPT prediction → deterministic-test loop.
- Learner chooses between neutrally labeled near-circular and eccentric setups before reveal; only
  afterward may the interface name their teaching roles as trap/probe.
- Explicit assumptions ledger, including reference length when a force exponent changes.
- Formal/schema and dimensional validation.
- Applicable symmetry consequences/invariants derived from the candidate model, never assumed.
- Two numerically independent solution paths or a primary solver plus convergence cross-check;
  exact implementation is frozen in SPEC, not here.
- One named, supplied, held-out benchmark dataset with source/model status and error metric.
- Side-by-side candidate and reference visualization.
- Scoped result report using the status semantics below.
- One GPT-guided revision driven by typed test failures.
- Learner-authored nondiscrimination/coherence explanations, belief diff, explicit revision decision,
  and one unrehearsed qualitative transfer probe in enforced order.
- Complete runnable golden path; public deployment; a public YouTube demo under three minutes;
  licensed repository access; Codex-collaboration README; and preserved `/feedback` Session ID.

**STRONG (clearly helps placing):**

- Beautiful claim-lineage visualization.
- Limiting-case tests.
- Parameter sensitivity around ε.
- Educator export/report.

**LUXURY (cut first):**

- Oscillator family as a second domain.
- FALSIFY game mode.
- SympNet training or distillation.
- Arbitrary audience-generated systems or research datasets.
- Accounts/auth, multiple challenge modes, broad dissipative/control support.

**NOT building:** research-grade claims, certification language, arbitrary generated code,
physics domains beyond the fence, mobile apps.

## Status semantics (names frozen; thresholds wait for SPEC golden examples)

There is **no overall green “valid/correct” badge** and no undefined “Stability ✓” stamp.

- **Formal validity** — schema, type, domain, units, and explicit scales/reference lengths pass.
  This says the candidate is executable, not that it is physically true.
- **Structural consequences** — symmetries and resulting invariants that actually apply are
  listed, with measured numerical drift. This is descriptive, not a truth score.
- **Numerical credibility** — independent-solver/convergence disagreement is below the frozen
  tolerance on the tested interval. This says the reported trajectory is probably not a solver
  artifact.
- **Dataset agreement** — error against the named held-out dataset is reported with metric,
  tolerance/uncertainty, interval, and provenance. This is the visually dominant outcome.
- **Reference-model agreement** — used instead of “dataset agreement” when the reference is
  synthetic output from a baseline model. It cannot be described as empirical validation.

## The 60-second demo (corrected shape; DEMO.md freezes after the M2 instrument/lineage exists)

Controlled benchmark facts: nondimensional Kepler reference with μ=1, semi-major axis a=1,
eccentricity e=0.4, periapsis initial state **r=(0.6, 0)** and
**v=(0, √(7/3)) ≈ (0, 1.527525)**. The candidate exponent is ε=0.1 with explicit r₀=1:

`a(r) = -μ (r₀/|r|)^ε r / |r|³`.

The supplied orbit dataset is generated from the analytic Kepler reference and clearly labeled
**synthetic reference-model evidence**, not nature. `evidence/epsilon_precession_test.js`
machine-verifies the planned visual: eccentric ε=0.1 advances periapsis by approximately
**0.353 rad/orbit** while conserving its own energy to **<3.5×10⁻⁷** and angular momentum to
**<2.4×10⁻¹⁴** at the test step size. It also proves the trap: circular e=0 input has radial
span only **1.39×10⁻⁷** and would not show the rosette.

1. **0:00–0:08** — Enter: *“I have this eccentric orbit dataset. What if gravity is a little
   different around this orbit?”* GPT-5.6 preserves the source phrases and refuses to answer yet.
2. **0:08–0:17** — Three plausible meanings split from the sentence: source strength, radial
   falloff, and environmental correction. The learner approves the map, selects radial falloff,
   and states what changes versus what stays fixed.
3. **0:17–0:27** — An opaque evidence shutter blocks the lab. Using neutral labels, the learner
   predicts `CLOSES`, chooses the near-circular orbit, writes one reason, sets confidence 4/5, and
   locks the commitment. Only then does the independent GPT prediction and typed model appear.
4. **0:27–0:39** — Both circular traces overlap. NOETHER refuses a green victory and stamps
   **NON-DISCRIMINATING**: at `r=r₀`, this experiment cannot tell the worlds apart.
5. **0:39–0:51** — The learner opens the radial range and runs the eccentric probe. The candidate
   precesses ~20.2°/orbit while remaining numerically credible and internally coherent; it disagrees
   with the named synthetic reference (RMSE 0.934 > 0.050).
6. **0:51–1:00** — The learner records why the first test could not discriminate and why invariant
   conservation is not reference agreement, then commits: “I meant weaker everywhere, not faster
   falloff.” Only now does GPT propose the semantic revision; the learner accepts linked Run 002,
   which remains a new hypothesis, not an automatic pass. The replay closes on the lesson:

   > **“The first experiment could not decide between the worlds. The second could.”**

## Application draft — Education

> A learner can feel that a physical explanation is incomplete long before they can turn that
> intuition into equations, code, and a falsifiable test. NOETHER is a thought-to-experiment
> compiler: GPT-5.6 separates the competing meanings inside a messy “what if?”, compiles the
> chosen meaning and its predicted consequence into a constrained physics DSL, then deterministic solvers
> attack it against named evidence and return typed failures for revision. The result is a
> complete, visual learning lab that never declares an idea true—it shows the exact chain from
> intuition to model to evidence, what survived, and over which domain.

## Hard constraints

- `C:\dev\BuildWeek\chats\` and `C:\dev\BuildWeek\PINN\` never enter this repository
  (PLAYBOOK F11). The PINN is reference-only.
- Evidence honesty everywhere: measured, observational, analytic, and reconstructed inputs are
  always distinguished.
- Submission identity/residence must remain truthful. OWNER states Albanian residency and
  citizenship; this resolves the repository eligibility gate without inventing a different
  residence claim or pre-empting the Sponsor's final determination.
- Winning means placing in the prize pool. The independent outcome is a public follow-up to the
  viral KeplerLab post whether or not the project places.

## Open slots (owned by TASKS `[H]` items)

- Official Rules: **CAPTURED** in `RULES.md`; required artifacts are now acceptance criteria.
- Track/category: **EDUCATION SELECTED**.
- $100 credit request: **RECEIVED 2026-07-14 AS CODEX-ONLY CREDIT**. No API balance or key inferred.
  Successful GPT-5.6 hosted Apps SDK/MCP trace: **PENDING DEVELOPER MODE CHECK**. A separately
  funded API trace is conditional, not the primary plan.
- Eligibility: **RESOLVED on stated facts**. OWNER states age 18 and Albanian residency;
  Albania is listed as supported. Registration details must remain truthful and consistent.
- Lightweight audience/problem evidence: **PENDING**.
