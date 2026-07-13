# BRIEF.md — NOETHER

OpenAI Build Week · July 13–21, 2026 · ~7,900 registered participants · $100k pool
Submissions close **2026-07-21 17:00 PT** = **2026-07-22 02:00 CEST (Prishtina)**.
The last 10% of the clock belongs to polish + pitch and is defended like frozen law (PLAYBOOK §5.9).

---

## Product definition (FROZEN)

NOETHER is a thought-to-experiment compiler for physical intuition. You speak a messy,
half-formed hypothesis about how the world might work; GPT-5.6 makes it explicit — claims,
assumptions, units, and the competing interpretations you didn't notice you were bundling —
then emits one chosen interpretation as a formal model in a constrained dynamical DSL.
Deterministic machinery attacks that model: dimensional and formal checks, invariants derived
from the model's own symmetries, independent solver cross-checks, and comparison against named
reference evidence with stated tolerance and tested domain. NOETHER never declares a theory
true; it reports exactly what survived, what failed, and over what domain.

## Constitution (FROZEN)

> **"Intuition proposes. GPT-5.6 formalizes. Computation attacks. Evidence decides what survives."**

- The user's intuition is never treated as truth. Its value is generating unusual candidate
  explanations quickly and noticing where existing explanations feel incomplete.
- GPT-5.6 is never treated as truth either.
- Internal mathematical consistency is **not** empirical truth. (Proof lives in
  `evidence/mu_test.py`: a wrong universe conserves its own invariants beautifully.)
- Reference data is **evidence, not "reality."** Every empirical status must name: the reference
  source, the tested domain, uncertainty/tolerance, the error metric, whether parameters were
  fitted on that same data or held out, and whether the evidence discriminates the candidate
  from alternatives.
- The maximum possible claim is: **"consistent with named evidence within stated uncertainty
  over this tested domain."** Never "correct," "true," or "matches reality."
- The system must never congratulate a user for "discovering" established or incorrect physics.

## Audience (v1 — FROZEN)

Physics learners, educators, autodidacts, and technically curious builders whose intuitions
outrun their mathematical formalism. Research prototyping is future vision, **not** a Build
Week claim.

## Judging criteria (fetched from openai.devpost.com on 2026-07-13 — re-verify when Official Rules post)

1. **Technological Implementation** — "How thoroughly and skillfully does the project use GPT-5.6?"
2. **Design** — "Does the project deliver a working or runnable project that has a complete, coherent product experience?"
3. **Potential Impact** — "Does the project make a credible, specific case for solving a real problem?"
4. **Quality of the Idea** — "Is this a creative, non-obvious use of GPT-5.6?"

## Scope fence (FROZEN — changing any tier requires a DECISIONS entry approved by OWNER)

**CORE (lose without it):**
- Voice or messy-text input → assumptions & ambiguity ledger
- One constrained domain: 2D central-force mechanics (nondimensionalized)
- GPT-5.6 emits candidate model in the constrained DSL **plus** surfaces at least one competing
  interpretation before formalizing
- Dimensional / formal validation
- Applicable invariants **derived from the model's own symmetries** (never assumed)
- Dual independent solver cross-check (e.g., velocity-Verlet vs adaptive RK)
- Comparison against **one named reference**: the analytic Kepler trajectory, with stated
  tolerance, error metric, and tested domain
- Side-by-side universes visualization
- Scoped evidence report (formal / structural / stability / reference agreement — each with domain)
- One GPT-guided revision loop

**STRONG (clearly helps placing):**
- Oscillator family as second domain
- Limiting-case tests
- Parameter sensitivity analysis
- Beautiful claim-lineage visualization

**LUXURY (cut first):**
- FALSIFY game mode (great separate idea / future onboarding — must not steal the week)
- SympNet training / distillation
- Arbitrary audience-generated systems
- Research datasets
- Broad dissipative / control support
- Multiple live challenge modes

**NOT building:** research-grade platform claims, certification language of any kind,
physics domains beyond the fence, accounts/auth, mobile apps.

## The 60-second demo (FROZEN shape — DEMO.md at M1 pins exact data)

1. **0:00–0:10** — Speak, live: *"What if gravity doesn't weaken exactly with inverse-square distance?"*
2. **0:10–0:20** — NOETHER refuses to silently choose. Three interpretations surface: change the
   force-law exponent (1/r^(2+ε))? change gravitational strength (μ)? add an
   environment-dependent correction? Operator picks the exponent.
3. **0:20–0:30** — Assumptions ledger + formal model appear. Dimensional and formal checks pass.
   Applicable invariants derived: force is still central ⇒ angular momentum conserved;
   time-independent ⇒ its own energy conserved.
4. **0:30–0:45** — Two universes side by side. The proposed universe conserves its own E and L
   to ~1e-8 on live meters — **and visibly precesses into a rosette** while the named Kepler
   reference stays a closed ellipse. (This is honest physics: by Bertrand's theorem only the
   inverse-square and harmonic potentials close all bound orbits — precession IS the true
   signature of ε ≠ 0.)
5. **0:45–0:60** — Evidence report stamps: Formal ✓ · Structural ✓ · Stability ✓ ·
   **Reference agreement ✗** (source, domain, tolerance shown). GPT-5.6 explains why and
   proposes the revision. Closing line on screen:
   > **"Both universes obey their own laws. Only one survives our evidence."**

## Application (2–3 sentences; submit with track when list posts)

> Ideas die in the gap between intuition and mathematics — and LLMs make it worse by turning
> half-formed hunches into confident, beautiful, wrong equations. NOETHER is a
> thought-to-experiment compiler: speak a messy physical hypothesis and GPT-5.6 surfaces its
> hidden assumptions and competing interpretations, formalizes one into an explicit dynamical
> model, and hands it to deterministic machinery that attacks it — dimensional checks, derived
> invariants, independent solvers, and comparison against named reference evidence. It never
> declares an idea true; it shows what survived, what failed, and over what tested domain —
> because, as our demo proves live, a universe can obey its own laws perfectly and still not
> survive the evidence.

## Hard constraints

- `C:\dev\BuildWeek\chats\` and `C:\dev\BuildWeek\PINN\` **never enter this repository**
  (PLAYBOOK F11) — this repo may become public at submission. PINN is reference-only
  (note: its `web/js/metrics.js` fails syntax check; nothing is drop-in).
- Evidence honesty everywhere: measured vs reconstructed always labeled (KeplerLab ethos).
- What "winning" means: place in the prize pool; independent secondary win: public launch as
  the follow-up chapter to the viral KeplerLab post — this happens regardless of placement.

## Open slots (filled by [H] tasks — see TASKS.md)

- Official Rules verbatim: **PENDING** (page currently a placeholder)
- Track/category list: **PENDING** (revealed when submissions open)
- Chosen track: **PENDING**
- Token grant terms: **PENDING**
