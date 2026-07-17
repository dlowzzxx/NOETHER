# PINN revival — Conservation Landscape

Status: **SUPERSEDED BY THE NEURAL ORBIT LAB CONTRACT IN `CURIOSITY-ENGINE.md`.** The corrected
audit, manifests, analytic references, quarantine, and provenance below remain authoritative. The
static five-screen autopsy is rejected as the complete product.

Reset-3 core question:

> **Did the AI learn gravity, or memorize one movie?**

The comparison is preregistered and may be non-discriminating. The same-data unstructured baseline
is never selected or tuned because it produces a desired failure; every seed is reported. The OOD
dial reveals measured behavior and domain status rather than promising the Hamiltonian lane wins.

The learner drags a new initial state and races the prior `t → state` PINN against a named
reference and a newly trained Hamiltonian radial-law learner. Play, pause, scrub, camera, error
vectors, phase space, conservation lenses, scenario selection, and benchmark sabotage are core.
The old evidence autopsy becomes one experiment inside that playable lab. The Hamiltonian lane is
no longer a depth cut; it requires reproducible training, seeds, splits, weights, hashes, held-out
rollouts, and an unstructured baseline before the name ships.

Historical status: **OWNER-RESET CORE STAGE 1; EVIDENCE MUST BE REGENERATED BEFORE UI.** The prior PINN supplies
selected exported weights and measured outputs, not trustworthy conclusions. A read-only planning
audit found a more valuable story than the old dashboard: attack the model, then attack the benchmark.

## 1. Honest architecture audit

The fixed per-scenario networks map time through Fourier features and a tanh network directly to one
orbit `[x,y,vx,vy]`. ODE residual, initial conditions, energy, and angular momentum are soft loss
terms. The architecture is not Hamiltonian or symplectic, and it cannot accept a changed initial
condition. It approximates a trained trajectory; it is not a learned evolution law.

The parametric hybrid embeds an analytic Kepler solver and learns a bounded residual. Good pure-
Kepler performance is therefore not evidence that a network discovered gravity. Its residual and
domain behavior can still be audited honestly.

The old four “training stages” are synthetic diagnostic reconstructions, not separately measured
ablation runs. They stay in provenance or are omitted from the main lesson. The old x-y plot called a
“phase plane” is not a true phase portrait; the new room uses `(r,p_r)` and effective potential.

## 2. Planning audit — legacy headline quarantined

The legacy `parametric_ood_extreme_e` case (`e=0.87`, `a=24.414 Mm`) has a nominal periapsis about
3,197 km inside Earth. Its coarse fixed-step Verlet reference also accumulates severe phase error.
At one nominal orbit:

| Trace | Position (km) |
|---|---|
| Analytic Kepler | `[3173.820, 0]` |
| Exported hybrid | `[3173.726, -1.012]` |
| Legacy coarse Verlet “truth” | `[2995.167, -1452.810]` |

The exported hybrid is about 1.02 km from analytic Kepler; the legacy reference is about 1,463.75 km
away. The stored `1,462.74 km model error` is therefore **BENCHMARK/DOMAIN FAILURE**, not evidence of
catastrophic model failure. It cannot produce a public `MODEL FAILURE` verdict.

The fixed-model evidence builder also copied stored summary metrics instead of recomputing the
displayed samples. `CONS-0` must regenerate every shipped reference and metric from exact inputs.

## 3. Canonical examples to regenerate

These planning-audit values guide `CONS-0`; they are not frozen product numbers until a checked-in
generator and tests reproduce them.

| Example | Authority | Mean / max position error | Honest lesson |
|---|---|---:|---|
| fixed circular export | analytic Kepler | 0.327 / 1.010 km | prior weights approximate one trained orbit well |
| fixed elliptical export | analytic Kepler | 0.374 / 1.156 km | same; still a time-to-trajectory approximator |
| fixed high-e export | analytic Kepler | 7.080 / 18.159 km | real degradation near the fast periapsis return |
| hybrid in-domain `e=.72, a=24.414 Mm` | embedded/independent analytic Kepler | 2.29 / 5.43 km | exact baseline dominates; residual adds modest error |
| physical OOD `e=.85, a=45 Mm` | analytic Kepler | 5.06 / 11.80 km | bounded OOD degradation; periapsis altitude remains ~379 km |
| legacy `e=.87, a=24.414 Mm` | analytic + converged KDK audit | old 173.01 / 1,462.74 km invalid | physical-domain and numerical-authority failure |

Pinned prior weight hashes:

```text
highly_elliptical.json  73ccfbc5b053f6ad35a7fe6b8f931d138515a952af644233491e78de7d1cef2c
parametric_kepler.json  a50785ad9044d3eb3a61031e7e59b35cdd6f6807a47c4d31ebb3ddfd5168c8b7
```

## 4. Stage 1 room — prediction-first evidence autopsy

1. **Orient:** “A physics-aware model and its benchmark both make claims. Which one breaks?”
2. **Model prediction:** reveal only the fixed high-e architecture and soft loss tethers. The learner
   predicts where error will peak.
3. **Model reveal:** compare the measured exported weights with analytic Kepler and show error
   vectors. State the scope: one trained trajectory, not a general law.
4. **Benchmark prediction:** show the sealed legacy `1,462.74 km` claim. The learner commits
   `MODEL / REFERENCE / DOMAIN / MORE THAN ONE` plus a reason.
5. **Benchmark reveal:** show analytic, hybrid, and coarse-Verlet endpoints plus the inside-Earth
   periapsis. Stamp the legacy headline `QUARANTINED`.
6. **What remains real:** compare the in-domain `.72` and physically valid OOD `.85, a=45 Mm` cases.
   OOD is a domain relation, not a verdict.
7. **Conservation landscape:** orbit, error vectors, true radial phase portrait `(r,p_r)`, effective
   potential, energy, and angular momentum with scoped caveats.
8. **Belief diff:** learner explains what changed about low loss, structure preservation, valid
   domains, and benchmark trust.
9. **Sandbox:** `e/a` exploration unlocks after the guided result; every new case needs a lightweight
   prediction before reveal.

No retraining, Python, PyTorch, GPU, API, or network is required. Selected weights lazy-load after
commitment and inference runs in a Worker; checked-in canonical traces are the instant fallback.

## 5. File and evidence map

```text
app/app/conservation/
  page.tsx
  conservation-lab.tsx
  conservation-figure.tsx
  conservation.module.css
app/lib/conservation/
  contracts.ts
  analytic-kepler.ts
  fixed-pinn.ts
  parametric-pinn.ts
  reference-audit.ts
  conservation-session.ts
  conservation-worker.ts
  evidence-loader.ts
app/public/data/pinn/
  models/highly_elliptical.v1.json
  models/parametric_kepler.v1.json
  evidence/manifest.v1.json
  evidence/fixed-high-e-analytic.v1.json
  evidence/hybrid-in-domain-analytic.v1.json
  evidence/hybrid-ood-e085-a45m-analytic.v1.json
  evidence/quarantined-legacy-ood-e087-a24m.v1.json
app/scripts/
  import-conservation-artifacts.mjs
  recompute-conservation-evidence.mjs
  check-conservation-evidence.mjs
```

The manifest records source path/hash, prior-vs-new classification, architecture/input contract,
training domain, available command/seed status, scenario physical validity, fitted/held-out/OOD
status, reference authority, interval, samples, recomputed metrics, generator/hash, limitations, and
quarantine reasons.

Required tests prove anchor inference, analytic closure/invariants, KDK convergence, physical
periapsis gates, metric regeneration, measured/reconstruction separation, quarantine enforcement,
prediction-before-reveal, new sandbox prediction, SSR/static assets, and real-browser accessibility.

## 6. Allowed and forbidden claims

Allowed:

- `physics-informed direct trajectory surrogate`
- `soft ODE and invariant penalties`
- `analytic Kepler reference`
- `fixed-step Velocity Verlet is a symplectic integrator`
- `measured exported model` and `diagnostic reconstruction` when correctly classified

Forbidden until separately earned:

- Hamiltonian neural network; symplectic PINN; learned dynamical law
- discovered gravity; exact conservation; validated truth
- live training/retraining; measured ablation for reconstructed stages
- catastrophic OOD failure from the quarantined `.87` case

## 7. Stage 2 — Hamiltonian residual depth

Only after Stage 1, the hosted GPT trace, and the integrated tour are green, learn a small scalar
radial correction for an explicitly synthetic altered force:

\[
H_\theta(q,p)=\frac12\lVert p\rVert^2-\frac1r+\Delta V_\theta(r).
\]

Derive dynamics through Hamilton's equations, integrate with fixed-step kick-drift-kick
Störmer-Verlet, and compare against a same-data unstructured baseline across held-out initial
conditions and multiple seeds. Report long-horizon RMSE, energy-error envelope, angular-momentum
drift, and recovered potential. Symplectic integration does not imply exact energy conservation, and
the mode is not called SympNet unless that compositional architecture actually exists.

Stage 2 is the first depth cut. Full paper reproduction, live browser training, general N-body/
relativity, and claims linking Hamiltonian learning to AGI are outside Build Week.

### Stage 2 execution record — 2026-07-17

The protocol was frozen at normalized SHA-256
`72d06f5b3ebd0cdd4f0da6717c134b5ef6a6cc01b58ced262cba64cde97f0d2d`, then executed once for
structured and baseline lanes at seeds 17/29/43. The symmetric classifier returned
`STRUCTURED_ADVANTAGE`; every structured rollout remained finite through 20 periods, while every
baseline seed escaped on 6/24 launches under the preregistered no-drop policy. Training,
evaluation, exporter recovery, checkpoint, and result hashes are preserved in
`app/training/pinn-h3/artifacts/pinn-h3.v1/RUN-EVIDENCE.md`.

`/orbit` now runs the six best weights in-browser for a direct three-period learner-authored launch
and lazily replays every real fixed checkpoint. That JavaScript Number preview is explicitly not the
scientific classifier; the full CPU-float64 20-period evidence remains visible per seed. The public
bundle is manifest `909525a26c0e86291244a6c8efb459711942979f5e780822b640e4068cd222b3`.
