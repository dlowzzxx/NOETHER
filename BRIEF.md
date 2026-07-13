# BRIEF.md — NOETHER

OpenAI Build Week · July 13–21, 2026 · participant count is volatile · $100k pool

Submissions close **2026-07-21 17:00 PT** = **2026-07-22 02:00 CEST**. The last 10% of the
clock belongs to polish and pitch (PLAYBOOK §5.9).

Current state: **NOETHER remains the selected build direction, but IDEA SELECTION closure is
reopened by DECISIONS [004].** The corrections below are OWNER-authorized in [005]. This is not
an invitation to restart broad ideation; it is a precise close-gate repair.

---

## Product definition (selected direction)

NOETHER is a thought-to-experiment compiler for physical intuition. A learner speaks a messy,
half-formed hypothesis about a supplied orbit or lab dataset. GPT-5.6 makes the thought
executable: it separates bundled interpretations, exposes assumptions, emits a chosen
interpretation in a constrained dynamical DSL, and proposes a discriminating test plan.
Deterministic machinery then attacks that model with formal and dimensional checks, consequences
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

## Judging criteria (verbatim live Devpost text, captured 2026-07-13)

1. **Technological Implementation** — “How thoroughly and skillfully does the project use
   GPT-5.6? Does the code reflect genuine effort and a working, non-trivial implementation?”
2. **Design** — “Does the project deliver a working or runnable project that has a complete,
   coherent product experience — not just a technical proof of concept?”
3. **Potential Impact** — “Does the project make a credible, specific case for solving a real
   problem for a real audience — and does the solution actually address that problem based on
   what's demonstrated?”
4. **Quality of the Idea** — “Is this a creative, non-obvious use of GPT-5.6 — and does the
   team demonstrate genuine understanding of the problem space they're working in?”

Official Rules remain unpublished. Re-verify all text when they post.

## Why GPT-5.6 is load-bearing

GPT-5.6 is not decorative narration over a simulator. In the golden path it must:

1. turn one ambiguous utterance plus dataset context into **multiple materially different,
   typed candidate hypotheses**;
2. identify the ambiguity that changes the experiment and ask the minimum useful question;
3. compile the selected meaning into a schema-valid model AST **and** a falsification plan
   naming observables, assumptions, and a discriminating dataset slice;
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
- GPT-5.6 ambiguity → candidate hypotheses → selected DSL AST → falsification-plan loop.
- Explicit assumptions ledger, including reference length when a force exponent changes.
- Formal/schema and dimensional validation.
- Applicable symmetry consequences/invariants derived from the candidate model, never assumed.
- Two numerically independent solution paths or a primary solver plus convergence cross-check;
  exact implementation is frozen in SPEC, not here.
- One named, supplied, held-out benchmark dataset with source/model status and error metric.
- Side-by-side candidate and reference visualization.
- Scoped result report using the status semantics below.
- One GPT-guided revision driven by typed test failures.
- Complete runnable golden path, fallback demo video, and public-code readiness if rules require.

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

## The 60-second demo (corrected shape; DEMO.md at M1 freezes exact frames)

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
   returns to GPT-5.6, which revises ε toward the inverse-square limit and explains the lineage.
   Closing line:

   > **“Both universes obey their own laws. Only one survives this benchmark.”**

## Application draft (track to be inserted)

> A learner can feel that a physical explanation is incomplete long before they can turn that
> intuition into equations, code, and a falsifiable test. NOETHER is a thought-to-experiment
> compiler: GPT-5.6 separates the competing meanings inside a messy “what if?”, compiles the
> chosen meaning and a test plan into a constrained physics DSL, then deterministic solvers
> attack it against named evidence and return typed failures for revision. The result is a
> complete, visual learning lab that never declares an idea true—it shows the exact chain from
> intuition to model to evidence, what survived, and over which domain.

## Hard constraints

- `C:\dev\BuildWeek\chats\` and `C:\dev\BuildWeek\PINN\` never enter this repository
  (PLAYBOOK F11). The PINN is reference-only.
- Evidence honesty everywhere: measured, observational, analytic, and reconstructed inputs are
  always distinguished.
- Build proceeds regardless of prize-eligibility uncertainty. Submission identity/residence
  must remain truthful; Albanian citizenship does not by itself answer a rule written in terms
  of country of residence.
- Winning means placing in the prize pool. The independent outcome is a public follow-up to the
  viral KeplerLab post whether or not the project places.

## Open slots (owned by TASKS `[H]` items)

- Official Rules verbatim: **PENDING**; current page is a placeholder.
- Track/category list and chosen track: **PENDING**.
- Token grant terms and successful GPT-5.6 API call: **PENDING**.
- Eligibility: age-of-majority fact resolved; country-of-residence inclusion **OPEN**. The live
  overview says “Only specific countries/territories included”; Albania is listed and Kosovo is
  not. OWNER stated Albanian citizenship, but residence has not been established by the rules.
- Lightweight audience/problem evidence: **PENDING**.
