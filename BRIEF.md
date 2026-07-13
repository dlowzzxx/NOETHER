# BRIEF.md — NOETHER

OpenAI Build Week · July 13–21, 2026 · participant count is volatile · $100k pool

Submissions close **2026-07-21 17:00 PT** = **2026-07-22 02:00 CEST**. The last 10% of the
clock belongs to polish and pitch (PLAYBOOK §5.9).

Current state: **IDEA SELECTION is closed; PLAN-4 passed independent Codex Luna verification
18/18 with zero unresolved S0.** The Official Rules are captured in `RULES.md`, Education is
selected, and the $100 credit request is submitted. `CORE-CODEX-01` is designated to build the
majority of core functionality. The OWNER states Albanian residency, so the residence gate is
resolved. Visual V1 was rejected as too close to the prior PINN; the counterfactual-chamber V2 is
now the H7 approval candidate. Credit approval, API benchmarking, design approval, and audience
validation remain open facts. None requires restarting broad ideation or the verified architecture.

---

## Product definition (selected direction)

NOETHER is a thought-to-experiment compiler for physical intuition. A learner speaks a messy,
half-formed hypothesis about a supplied orbit or lab dataset. GPT-5.6 makes the thought
executable: it separates bundled interpretations, exposes assumptions, emits a chosen
interpretation in a constrained dynamical DSL, and states the consequence it predicts will
discriminate that interpretation. Deterministic machinery attaches the fixed benchmark contract,
then attacks that model with formal and dimensional checks, consequences
derived from its own symmetries, independent numerical solvers, and comparison with a named
dataset under a stated metric and tolerance. Typed failures return to GPT-5.6 for one semantic
revision. NOETHER reports what survived, what failed, and the exact domain of that result.

## Constitution (FROZEN)

> **“Intuition proposes. GPT-5.6 formalizes. Computation attacks. Evidence decides what survives.”**

- The user's intuition generates candidate explanations; it is never treated as truth.
- GPT-5.6 is never treated as truth. The deterministic engine accepts only schema-valid ASTs,
  never generated executable code.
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
question into equations, code, and a falsifiable comparison. Current workarounds are a generic
LLM answer, a hand-built notebook, or a fixed simulation that cannot express the learner's own
question. NOETHER's v1 job is:

> Given a messy “what if?” and a supplied central-force orbit dataset, help me see the different
> models my words could mean, choose one, and run an auditable experiment showing how that model
> behaves and whether it explains the supplied data.

An educator can use the same flow as a guided what-if lab and export the assumptions/evidence
report. Research prototyping is future vision, **not** a Build Week claim. Audience intensity
has not yet been validated; TASKS H5 records the required lightweight evidence rather than
pretending it exists.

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

1. turn one ambiguous utterance plus dataset context into **multiple materially different,
   typed candidate hypotheses**;
2. identify the ambiguity that changes the experiment and ask the minimum useful question;
3. compile the selected meaning into a schema-valid model AST, assumptions, and a predicted
   discriminating consequence; the deterministic engine—not GPT—attaches metrics and thresholds;
4. consume structured formal/numerical/data-fit failures and emit a semantically revised AST;
5. explain the revision with claim lineage: user words → interpretation → equation → test →
   result, with no authority over the deterministic verdict.

Without GPT-5.6, the user must already know the equation, parameters, units, and test design—the
very gap NOETHER addresses. The demo and repository must expose the structured model/tool trace
so judges can see this is a non-trivial compiler-and-agent loop, not a thin chat front door.

## Scope fence (FROZEN; changes require an OWNER-approved DECISIONS entry)

**CORE (lose without it):**

- Messy text input. Voice is optional unless time remains.
- One constrained domain: nondimensional 2D central-force mechanics.
- GPT-5.6 ambiguity → candidate hypotheses → selected DSL AST/prediction → deterministic-test loop.
- Explicit assumptions ledger, including reference length when a force exponent changes.
- Formal/schema and dimensional validation.
- Applicable symmetry consequences/invariants derived from the candidate model, never assumed.
- Two numerically independent solution paths or a primary solver plus convergence cross-check;
  exact implementation is frozen in SPEC, not here.
- One named, supplied, held-out benchmark dataset with source/model status and error metric.
- Side-by-side candidate and reference visualization.
- Scoped result report using the status semantics below.
- One GPT-guided revision driven by typed test failures.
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

1. **0:00–0:10** — Speak: *“I have this eccentric orbit dataset. What if gravity weakens
   slightly faster than inverse-square?”*
2. **0:10–0:22** — GPT-5.6 refuses to silently choose. It separates exponent change, strength
   change, and environment-dependent correction, then identifies the exponent interpretation
   as the user's choice.
3. **0:22–0:32** — The trace shows the typed model, r₀ assumption, ε=0.1, observables, and test
   plan. Formal validity passes; central/time-independent structure implies its own L/E.
4. **0:32–0:48** — Candidate and reference run side by side. Both are internally coherent;
   the candidate visibly precesses by ~20.2°/orbit and diverges from the held-out synthetic
   benchmark while the reference closes.
5. **0:48–0:60** — The report shows Formal validity, Structural consequences, Numerical
   credibility, and dominant **Reference-model agreement: FAIL**, each scoped. Typed failure
   returns to GPT-5.6. The learner clarifies “weaker everywhere, not faster falloff,” producing
   an interpretation-level revision from exponent change to source-strength change—not epsilon
   tuning and not an automatic pass. The full demo reruns it; the 60-second hook closes:

   > **“Both universes obey their own laws. Only one survives this benchmark.”**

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
- $100 credit request: **SUBMITTED 2026-07-13; approval/receipt pending**. Credits expire
  2026-07-31. Successful GPT-5.6 API call: **PENDING**.
- Eligibility: **RESOLVED on stated facts**. OWNER states age 18 and Albanian residency;
  Albania is listed as supported. Registration details must remain truthful and consistent.
- Lightweight audience/problem evidence: **PENDING**.
