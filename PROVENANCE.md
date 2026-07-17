# PROVENANCE.md — prior work, data, media, and claim ledger

Status: **ACTIVE SHIPPED-ARTIFACT LEDGER.** Artemis MISSION-0 entered at commit `6a3faef`; corrected
PINN CONS-0 entered at `eee5947`; both museum rooms entered at `9c19ac4`. Candidate material not
listed as shipped remains excluded.

## 1. Project-level disclosure

NOETHER itself began during OpenAI Build Week. Two earlier OWNER projects are being meaningfully
extended inside it:

- `C:\dev\BuildWeek\Artemis-Sim` — prior browser Earth–Moon mission simulator.
- `C:\dev\BuildWeek\PINN` — prior physics-informed neural-network experiments and measured exports.

The Devpost story and README must say this plainly. “Built during Build Week” may describe the
NOETHER museum, GPT/MCP compiler, shared Director, React integrations, new evidence comparisons,
tests, accessibility work, and visual systems—not the original simulator, original PINN training, or
their old results.

### Reset-3 prior-work parity amendment

`CURIOSITY-ENGINE.md` supersedes the museum product while preserving this ledger. “Meaningfully
extended” now includes experiential parity, not merely importing an engine and outputs.

`0xLiam0920/Aetherion-Astrophysics-Suite` is currently a named inspiration/precedent only. No code,
shader, asset, or implementation technique has entered NOETHER. If that changes, verify the exact
upstream commit and license first, then record the adapted technique and attribution here.

For Artemis, the new work must distinguish:

- **prior:** 12-phase mission grammar, custom TLI planner, camera interaction, live telemetry,
  deterministic browser simulation, and original UI/claims;
- **Build Week:** typed live runtime, corrected claims, safe React controls, keyboard/touch camera,
  NASA/JSC evidence lane, new workbench integration, tests, and accessibility.

For the PINN, the new work must distinguish:

- **prior:** exported weights, fixed-orbit `t → state` architecture, parametric analytic+residual
  architecture, original interaction grammar, training code, and measured outputs;
- **Build Week:** corrected evidence authority, playable cross-initial-condition comparison,
  benchmark sabotage experiment, and any genuinely new Hamiltonian radial-law learner.

Every new learned model must add to this ledger before product use:

```text
model/training definition:
training data and split:
seeds:
command:
runtime/hardware:
weights/checkpoint hashes:
reference and baseline:
held-out metrics:
browser transformation/inference:
classification:
limitations:
```

The paper PDFs/notes in `PINN/COMMENTS` are reading material and never ship. Cite the original
papers. The unlicensed/unknown prior Artemis media remains excluded.

## 2. Artemis import ledger

| Candidate | Prior status | Build Week treatment | Ship gate |
|---|---|---|---|
| Velocity-Verlet Earth/Moon/spacecraft engine | OWNER prior code | extract to typed pure module; add deterministic regression and evidence interface | source comparison + tests + disclosure |
| Mission phase/tutorial grammar | OWNER prior design | rewrite as Director-compatible React states | no unsafe HTML; cold-walk pass |
| Existing HTML/CSS/JS page | prior UI | **do not port** | n/a |
| `interstellar.mp3`, `notimeforcaution.mp3`, or any commercial soundtrack | unlicensed/unsafe | **delete from product plan** | never ship or use in video |
| Remote Google fonts | third-party network dependency | replace with existing self-hosted NOETHER fonts | build makes no font CDN request |
| Vercel analytics | unrelated external telemetry | remove | no analytics request |
| Existing raster/vector images | ownership/license not yet proven | inventory individually; replace with code-native geometry when uncertain | written source/permission per file |
| NASA Artemis II ephemeris | NASA/JSC flight-derived reference/planning ephemeris | pin archive and selected OEM hashes; parse and downsample reproducibly; show range/speed or labeled projection | source URL, retrieval date, frame/units/span, hashes, attribution, no-endorsement disclaimer |
| NASA logos/insignia/mission marks | protected identifiers | **do not use** | text attribution only |

Required public label:

> **Prior simulator, substantially extended during Build Week. Simplified educational model—not
> flight software, NASA-certified, or endorsed by NASA. Flight reference: NASA Artemis II ephemeris,
> with frame, interval, units, and retrieval date shown.**

## 3. PINN import ledger

Allowed source candidates are selected measured exports and the scripts necessary to prove their
meaning, not the old website:

| Candidate | Classification | Build Week treatment |
|---|---|---|
| `models/*.json` | prior exported model weights/config | copy only if the browser must recompute a result; record original hash |
| `web/data/traces/*` | mixed measured model outputs and reconstructions | whitelist exact files; label each `MEASURED EXPORT` or `DIAGNOSTIC RECONSTRUCTION` |
| `web/data/experiments.json`, `surrogate.json` | prior evidence metadata | normalize into a versioned manifest without improving old claims |
| evidence builders/checkers | prior verification code | port the minimum deterministic logic and independently test it |
| old HTML/CSS/boot flow | prior UI | **do not port** |
| paper notes in `COMMENTS/` | reading material, not product evidence | cite original papers; do not present notes as reproduced results |

Quarantined at planning reset:

- `parametric_ood_extreme_e` may not be described as a model OOD failure. Its configured orbit has a
  periapsis inside Earth, and the stored ~1,463 km discrepancy is dominated by a coarse reference
  phase error while the exported model is near the analytic periapsis.
- fixed-model stored summary metrics may not be displayed until recomputed from the exact shipped
  traces; the evidence builder copied stored model metrics rather than proving trace consistency.

Pinned prior model candidates (recheck at import):

```text
highly_elliptical.json  sha256 73ccfbc5b053f6ad35a7fe6b8f931d138515a952af644233491e78de7d1cef2c
parametric_kepler.json  sha256 a50785ad9044d3eb3a61031e7e59b35cdd6f6807a47c4d31ebb3ddfd5168c8b7
```

Required public label:

> **Measured traces from a prior OWNER-built PINN experiment, re-audited and turned into a new
> prediction-before-reveal lesson during Build Week. Diagnostic reconstructions are labeled and are
> not represented as contemporaneous training runs.**

Stage 2 creates new Build Week results only if its training command, seed, data split, model
definition, metrics, hardware/runtime, and output hashes are preserved. “Hamiltonian,” “symplectic,”
or “SympNet” is not used as a vibe; the implementation must earn the term.

### PINN-H-3 preregistration ledger (frozen before outcomes)

```text
model/training definition: structured 1-32-32-1 tanh scalar radial correction-potential MLP
  (1,153 parameters) versus 2-31-31-2 tanh direct Cartesian acceleration-correction baseline
  (1,149 parameters); same inverse-square base, exact correction labels, Adam schedule, and KDK-style
  rollout schedule. Only the structured lane derives force from Hθ(q,p)=|p|²/2-1/r+ΔVθ(r).
training data and split: deterministic four-dimensional Latin hypercube; 4,096 train, 1,024
  validation, 2,048 ID test, 2,048 inner-OOD, 2,048 outer-OOD; exact radii and sampler seeds frozen
  in app/training/pinn-h3/preregistration.v1.json.
seeds: model seeds 17, 29, 43; split seeds 1601–1605.
command: bounded commands in app/training/pinn-h3/README.md; the six frozen model/seed runs were
  executed once after the data stage and OWNER-authorized CPU Torch environment install.
runtime/hardware: frozen Python 3.12.13, NumPy 2.3.5, Torch 2.7.0 CPU-only, float64, one thread.
weights/checkpoint hashes: all 36 fixed/best checkpoints are recorded in six training manifests;
  their manifest self-hashes and best steps are listed in
  app/training/pinn-h3/artifacts/pinn-h3.v1/RUN-EVIDENCE.md.
reference and baseline: synthetic target a*(q)=-q/||q||^3.1; target KDK references at 2π/32768 and
  2π/65536; parameter-matched unstructured baseline is not required to fail.
held-out metrics: raw-results SHA-256
  8bb384bcbfe0e2ca5d77c6acef881b9a01ef79b56b825b140c2a46e705bd0693; includes force/potential,
  1/5/20-period position, target-energy envelope, angular-momentum drift, event status, and
  reference convergence for all seeds and 24 ID/OOD launches per seed.
browser transformation/inference: all 36 provenance-bound JSON exports exist at export-manifest
  self-hash 9392ca84e95c6660df6c05d6756641046c228caa33ae6f88742a74ff6c312229;
  browser integration remains pending. NumPy and Torch evaluators agreed within 1e-12.
classification: STRUCTURED_ADVANTAGE under the frozen symmetric rule. All structured launches
  remained finite; every baseline seed escaped on 6/24 launches, so its primary aggregates are
  null under the preregistered no-drop policy. No surviving-subset median replaces a failure.
limitations: synthetic altered central force; planar nondimensional data; no real-gravity discovery,
  SympNet, exact-conservation, N-body, or relativity claim.
preregistration normalized sha256: 72d06f5b3ebd0cdd4f0da6717c134b5ef6a6cc01b58ced262cba64cde97f0d2d
source manifest sha256: ce9370277c5a6c5ccfdbcdf97635443de53ef2d59fd5e31c686c7ac74099a8c9
dataset manifest sha256: a6d5e366551c56f0553b4c3cf191728b0d39bd7a8fe0bf56e3557a1bb6168c27
dataset materialization: 2026-07-17, bundled Python 3.12.13 + NumPy 2.3.5 CPU float64;
  nine hashed artifacts (five static splits, 26 frozen rollout ICs, and identical per-seed batch
  schedules shared by both architectures). No Torch/model/checkpoint/evaluation/export existed at
  that stage.
evaluation manifest sha256: 3e40691a45820ec2dabbf80a0e9a3b387f3cb083e0866572a111708f9a81f266
export manifest sha256: 9392ca84e95c6660df6c05d6756641046c228caa33ae6f88742a74ff6c312229
export incident: frozen export.py used lowercase JSON `false` in Python and failed before writing an
  artifact. The frozen source stayed unchanged; a separately hashed, empty-directory-only wrapper
  supplied False and delegated to it. No training/evaluation rerun occurred; full detail is in
  RUN-EVIDENCE.md.
```

## 4. NASA data/media rules

NASA says the published Artemis II ephemeris may be used in physics models, visualizations, and
tracking applications. NASA science data from NASA-led missions is generally CC0 when not marked
otherwise, while media and protected identifiers follow separate usage rules. Therefore:

- inspect the downloaded archive for its own notice before copying it;
- cite the exact landing page and retrieval date;
- preserve the original archive hash outside the runtime bundle and the derived-file hash in git;
- record every frame, unit, time conversion, filter, and downsampling step;
- attribute the data factually and include a no-endorsement disclaimer;
- do not use the NASA insignia, worm, seal, or “official/approved/certified” language;
- do not attribute NOETHER's model output or AI text to NASA.

Pinned planning source:

```text
archive URL: https://www.nasa.gov/wp-content/uploads/2026/03/all-artemis-ii-oem-files.zip
archive sha256: 93DA0CBEBEA35A40D233CFB48F24ABBF096C0E5C3DDA4FD07B36293E964497F1
selected OEM: Artemis_II_OEM_2026_04_10_Post-ICPS-Sep-to-EI.asc
selected OEM sha256: 9DEF718E2AEFE3205E0FF4E2546DB0E06763C07A8FCCCAD8DC01929B9D9C5859
format/frame/time: CCSDS OEM 2.0 / Earth-centered EME2000 / UTC
units: position km / velocity km/s
span: 2026-04-02T01:57:37.084Z through 2026-04-10T23:53:16.723Z
```

The later OEM samples include prediction informed by the flight solution; public copy calls the file
NASA/JSC flight-derived ephemeris/reference, not raw telemetry at every sample.

Sources:

- https://www.nasa.gov/missions/artemis/artemis-2/track-nasas-artemis-ii-mission-in-real-time/
- https://svs.gsfc.nasa.gov/5632/
- https://science.data.nasa.gov/about/license
- https://www.nasa.gov/nasa-brand-center/images-and-media/

## 5. Import manifest template

Every copied/generated data or media file gets an entry before commit:

```text
runtime path:
original path or URL:
owner/author:
license or permission:
retrieved/created:
original sha256:
derived sha256:
transformation command:
classification: measured | reconstructed | synthetic | decorative
public attribution:
limitations:
```

## 6. Submission wording

The final README/Devpost provenance paragraph should use this shape, updated with actual commit ids:

> NOETHER was built during OpenAI Build Week with Codex and GPT-5.6. It meaningfully extends two
> earlier OWNER experiments: an Earth–Moon browser simulator and a PINN orbit study. During the week,
> those artifacts were re-engineered into typed, tested museum rooms with new prediction-before-
> reveal pedagogy, named evidence comparisons, shared provenance, accessible interaction, and a
> unified guided tour. Prior code/data and new work are identified in `PROVENANCE.md`.

## 7. Shipped runtime manifest

The following is the complete non-code artifact inventory for the release candidate. The JSON
manifests beside the data remain the machine-readable authority when this summary and a hash differ.

### Project-authored interface asset

```text
runtime path: app/public/favicon.svg
original path or URL: n/a; authored for NOETHER during Build Week
owner/author: OWNER + Codex implementation task
license or permission: OWNER-authored project asset
created: 2026-07-15
classification: decorative
public attribution: none required
limitations: project mark only; not a NASA, OpenAI, or third-party logo
```

No raster image, audio, video, remote font, analytics script, NASA logo/insignia, or asset from either
prior project's interface ships in `app/public`; the only shipped raster is the new project-authored
social preview ledgered below.

### Project-authored social preview

```text
runtime path: app/public/og.png
source: one built-in OpenAI image-generation pass directed by CORE-CODEX-01
owner/author: OWNER project direction + Codex prompt/art direction + generated raster
use basis: project-authored promotional asset; no third-party logo, mark, or source image
created: 2026-07-15
sha256: DF76FC5D17258828E5B46DE3A2849A2FB10AC4D4AF2F65E4241BB655ADD15DC3
dimensions: 1731 × 909 PNG
classification: decorative / social preview
public attribution: none required
limitations: conceptual authorship diagram, not a scientific result, measured loss landscape, or
  product screenshot; exact title/tagline text was visually inspected before shipping
```

### Artemis II reference

```text
runtime paths:
  app/public/data/artemis-ii/manifest.json
  app/public/data/artemis-ii/artemis-ii-eme2000.v1.json
original URL: https://www.nasa.gov/wp-content/uploads/2026/03/all-artemis-ii-oem-files.zip
owner/author: NASA/JSC/FOD/FDO; published by NASA
use basis: NASA-published data; factual attribution and no-endorsement language preserved
retrieved: 2026-07-15
outer archive sha256: 93DA0CBEBEA35A40D233CFB48F24ABBF096C0E5C3DDA4FD07B36293E964497F1
selected OEM sha256: 9DEF718E2AEFE3205E0FF4E2546DB0E06763C07A8FCCCAD8DC01929B9D9C5859
derived JSON sha256: C112F8DEF7DAA84E022C848FC2527802FF3776D6EECF4C26F88F0BA49D2DA120
transformation: parsed CCSDS OEM 2.0; retained every 16th source record plus final,
  maximum-range, and maximum-speed records; no interpolation; UTC, km, and km/s preserved
classification: flight-derived reference
public attribution: Artemis II flight-derived reference ephemeris, NASA/JSC/FOD/FDO
limitations: later samples include prediction informed by the flight solution; this is not raw
  telemetry at every timestamp. The three-dimensional Earth-centered EME2000 reference is not a
  naive trajectory-error target for NOETHER's planar educational model. NASA does not endorse,
  certify, or approve NOETHER.
```

### Prior frozen PINN exports

```text
runtime path: app/public/data/pinn/models/highly_elliptical.v1.json
original path: C:\dev\BuildWeek\PINN\models\highly_elliptical.json
owner/author: OWNER
license or permission: OWNER-authorized reuse with prior-work disclosure
original and runtime sha256: 73CCFBC5B053F6AD35A7FE6B8F931D138515A952AF644233491E78DE7D1CEF2C
transformation: byte-for-byte copy; no weights or values changed
classification: measured export / prior frozen weights
limitations: browser inference only; not trained or retrained during Build Week

runtime path: app/public/data/pinn/models/parametric_kepler.v1.json
original path: C:\dev\BuildWeek\PINN\models\parametric_kepler.json
owner/author: OWNER
license or permission: OWNER-authorized reuse with prior-work disclosure
original and runtime sha256: A50785AD9044D3EB3A61031E7E59B35CDD6F6807A47C4D31EBB3DDFD5168C8B7
transformation: byte-for-byte copy; no weights or values changed
classification: measured export / prior frozen hybrid weights
limitations: browser inference only; not trained or retrained during Build Week
```

### Build Week conservation evidence

The evidence files below were generated deterministically from the two pinned prior exports and the
Build Week analytic-Kepler authority. They are synthetic scenario audits, not observational data or
new training runs:

| Runtime artifact | SHA-256 | Classification |
|---|---|---|
| `fixed-high-e-analytic.v1.json` | `2ab5c95afb93c7041a0ea0ced2462c75bd00c523271e80fff293efba698db710` | measured export + regenerated reference + synthetic |
| `hybrid-in-domain-analytic.v1.json` | `d67713263cccb50919d360a55cd5e7cf97be0b9a2f5392acc60309d0b0aa2435` | measured export + regenerated reference + synthetic |
| `hybrid-ood-e085-a45m-analytic.v1.json` | `722b0a565398a228b493a56e20b81eb38b599d4df17936dc9f8eaf0840a65806` | measured export + regenerated reference + synthetic |
| `quarantined-legacy-ood-e087-a24m.v1.json` | `a796f8b86668835f8e3f1a87859adf5f2ef8dc27b85d7aacfd787618b9ec44aa` | measured export + regenerated reference + synthetic |
| `legacy-diagnostic-reconstructions.v1.json` | `9866538ad5caad30de9701579d0804338a3404479824aea8602e94341bf443df` | diagnostic reconstruction + synthetic |

The authoritative manifest is
`app/public/data/pinn/evidence/manifest.v1.json`. Its generator is
`app/lib/conservation/generate-evidence.node.ts`. Analytic Kepler, rather than a numerical
integrator, is the pure two-body reference; Velocity Verlet is a convergence cross-check only. The
legacy e=0.87 case crosses inside Earth and is quarantined from any `MODEL_FAILURE` verdict.

### Build Week PINN-H-3 browser bundle

```text
runtime paths:
  app/public/data/pinn-h3/manifest.v1.json
  app/public/data/pinn-h3/models/{structured,baseline}-seed-{17,29,43}.{step-0000,step-0250,
    step-1000,step-2000,step-4000,best}.json
  app/public/data/pinn-h3/evidence/raw-results.v1.json
source: app/training/pinn-h3/artifacts/pinn-h3.v1/{exports,evaluation}
owner/author: OWNER + CORE-CODEX-01 Build Week preregistered training run
license or permission: project-authored synthetic model/evidence artifacts
transformation: exact byte copies of all 36 provenance-bound browser exports and the complete raw
  evaluation record; generated by app/scripts/build-pinn-h3-browser-bundle.mjs
browser bundle manifest self-hash: 909525a26c0e86291244a6c8efb459711942979f5e780822b640e4068cd222b3
upstream export manifest self-hash: 9392ca84e95c6660df6c05d6756641046c228caa33ae6f88742a74ff6c312229
upstream evaluation manifest self-hash: 3e40691a45820ec2dabbf80a0e9a3b387f3cb083e0866572a111708f9a81f266
classification: measured synthetic training/evaluation output
limitations: altered planar nondimensional central force; no discovered gravity, exact conservation,
  SympNet, N-body, relativity, or observational claim. Three-period browser previews use JavaScript
  Number inference and do not replace the sealed CPU-float64 20-period classification.
```

## 8. Build Week One-Way Sky runtime

```text
runtime source:
  app/app/gravity/light/*
  app/lib/gravity/light-bending.ts
  app/components/course/*
owner/author: OWNER direction + Fable orchestration/probes + CORE-CODEX-01 implementation
created: 2026-07-17 during Build Week
classification: project-authored code-native illustration + deterministic educational instrument
third-party assets: none; no copied image, shader, texture, simulation code, or audio
computed result: bounded Schwarzschild null-geodesic spatial shape in G=c=M=1
visual approximation: accretion particles, colors, qualitative Doppler asymmetry, far-side warp,
  starfield lensing, and inclination; explicitly not radiative transfer
analytic check: b_crit=(3 sqrt(3)/2) r_s; captured at 2.590 r_s and escaped at 2.605 r_s
limitations: non-rotating Schwarzschild hole; no Kerr spin, plasma, spectra, polarization,
  coordinate-time result, backreaction, endpoint physics, or observed Hawking-radiation claim
scientific contract and sources: BLACK-HOLE.md
```
