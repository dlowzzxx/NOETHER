# REVIEWER report — Claude Fable 5 — P3 narrow close-gate review of the corrected diff

Reviewed: 2026-07-13

Role: REVIEWER, per TASKS P3. Scope: the [004]→[005] corrected diff only (BRIEF.md, TASKS.md,
evidence/epsilon_precession_test.js, DECISIONS [004]/[005]). No new broad ideation performed.

**Independence disclosure:** this reviewer is not cold — it authored DECISIONS [001]–[003],
including the close that [004] overturned. Its incentive bias runs toward defending [003];
compensation is L4 discipline: every checkable claim below was settled by script or live fetch,
not judgment. Where the evidence sided against [003] (eligibility, demo ICs), that is recorded
without qualification.

Corpus order: BRIEF → DECISIONS → TASKS → reviews/004 → both evidence scripts → git log.

## Method

1. Ran `node evidence/epsilon_precession_test.js` (exit 0).
2. Wrote and ran an independent cross-check, `evidence/p3_epsilon_crosscheck.py`, built from
   the force-law formula in BRIEF.md rather than from the JS code: Python vs JS, classical RK4
   vs velocity-Verlet, quadratic-interpolated periapsis detection on an unwrapped angle vs
   discrete three-sample detection on a wrapped angle.
3. Re-fetched the live Devpost overview for the eligibility wording.
4. Line-checked BRIEF's frozen demo parameters against the script constants.

## P3 check 1 — no new S0: **PASS**

Swept the corrected BRIEF (constitution, status semantics, demo, scope fence, hard
constraints), TASKS, and [005]. No finding of S0 grade.

- Eligibility wording in TASKS H0b / BRIEF open-slots verified against the live page:
  inclusion list ("Only specific countries/territories included"), tied to **country of
  residence** ("Above legal age of majority in country of residence"); Albania listed; Kosovo
  absent. The corrected posture — build regardless, truthful registration, written
  confirmation if residence is not unambiguously included — matches the facts.
- The r₀ reference-length repair is dimensionally sound: `a = -μ(r₀/|r|)^ε r/|r|³` with V(r) =
  -μ r₀^ε /((1+ε) r^(1+ε)); the JS potential/force pair is consistent (F = -dV/dr checked).
- The synthetic-benchmark honesty split ("Reference-model agreement," never empirical
  validation) is applied consistently in the demo script and status taxonomy.

## P3 check 2 — demo parameters match script: **PASS**

- BRIEF ICs (μ=1, a=1, e=0.4, r=(0.6,0), v=(0,√(7/3))≈(0,1.527525), ε=0.1, r₀=1) match the JS
  constants exactly (periapsisRadius = a(1−e) = 0.6; vy = √(μ(1+e)/(a(1−e))) = √(7/3)).
- JS output matches DECISIONS [005] digit-for-digit: advance 0.3529808 rad/orbit, circular
  radial span 1.3889e-7, max |dE/E| 3.4349e-7, max |dL/L| 2.3743e-14, Kepler advance 6.636e-5.
- Independent cross-check agrees: **0.352952 rad/orbit** at dt=5e-4 and dt=1e-4 (converged;
  the 2.9e-5 gap to the JS value is the JS detector's step-quantized periapsis angle), i.e.
  0.008% agreement. BRIEF's "~0.353 rad/orbit" and "~20.2°/orbit" (20.223°) are accurate.
- The circular trap is **exact**, not approximate: at r=r₀, |a| = μ/r² independently of ε, so
  v=√μ is an exact circular solution for every ε. RK4 measures radial span 6.2e-14; the JS
  span 1.39e-7 is Verlet noise. Grok's S1 and the [005] repair are both verified.
- Physics coherence: near-circular limit measured 0.339882 vs analytic apsidal formula
  2π((1−ε)^(−1/2) −1) = 0.339874 (Δ = 8e-6); advance grows with eccentricity to 0.3530 at
  e=0.4. Kepler (ε=0) advance measures 2.07e-11 with interpolated detection.
- Non-finding, recorded so nobody misreads it later: the JS output's
  `circularModified.meanPeriapsisAdvanceRad ≈ 0.33981` is the detector picking periapsides out
  of noise-level (1.4e-7) radial oscillation — harmless (radialSpan is the load-bearing
  number), and it accidentally corroborates the analytic near-circular rate.

## P3 check 3 — GPT compiler/revision loop materially necessary: **PASS, with two S2 notes**

The five-point contract (BRIEF "Why GPT-5.6 is load-bearing") assigns GPT work that no form or
template reproduces: typing materially different interpretations of unrehearsed utterances,
compiling the chosen meaning to a schema-valid AST plus a falsification plan, consuming typed
failures into semantic revision, and lineage explanation with no authority over verdicts. The
M3 milestone (malformed hypotheses, out-of-domain refusal) forces open input, which is what
makes the loop non-fakeable. Sufficient as specified; durability now depends on SPEC encoding
it. Hence:

- **S2-1 (SPEC obligation):** the demo's only shown revision is "ε toward the inverse-square
  limit," which a judge can read as parameter tuning. SPEC must include at least one golden
  example where the revision is semantic — interpretation-level retyping, not a smaller ε.
- **S2-2 (SPEC obligation):** add an explicit acceptance criterion with an **unrehearsed**
  in-domain utterance (not from the demo script) that must yield ≥2 materially different typed
  candidates and a schema-valid AST. This is the machine-checkable form of "load-bearing."

## P3 check 4 — user job credible enough to build: **PASS, gated evidence honest**

The v1 job is concrete (messy "what if?" + supplied central-force dataset → separated
meanings → auditable experiment → exportable assumptions/evidence report), names its current
workarounds, and produces a nameable artifact. Validation intensity is not claimed — H5 tracks
it as required evidence. That is exactly what "credible enough to build" requires at this
stage; nothing further asserted.

## Verdict

**PASS — the close gate is satisfied.** No new S0; all four P3 criteria verified with
executable or fetched evidence; two S2 obligations recorded for SPEC (golden examples at
hour-zero). Re-declaring IDEA SELECTION closed is a one-line PLANNER/OWNER action and is
deliberately not performed here — the reviewer reports, the owner gates. H0b remains open as a
prize-eligibility question only; H1/H2 still gate hour-zero.

Reviewer file actions: this report; evidence/p3_epsilon_crosscheck.py; DECISIONS [006];
TASKS P3 tick. No product files touched.
