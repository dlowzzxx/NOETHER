# PROVENANCE.md — prior work, data, media, and claim ledger

Status: **REQUIRED BEFORE PORTING ARTEMIS OR PINN MATERIAL.** This is a planning ledger, not a claim
that every candidate asset is cleared. An item enters the shipped product only after its source,
license/permission, transformation, and public label are recorded here.

## 1. Project-level disclosure

NOETHER itself began during OpenAI Build Week. Two earlier OWNER projects are being meaningfully
extended inside it:

- `C:\dev\BuildWeek\Artemis-Sim` — prior browser Earth–Moon mission simulator.
- `C:\dev\BuildWeek\PINN` — prior physics-informed neural-network experiments and measured exports.

The Devpost story and README must say this plainly. “Built during Build Week” may describe the
NOETHER museum, GPT/MCP compiler, shared Director, React integrations, new evidence comparisons,
tests, accessibility work, and visual systems—not the original simulator, original PINN training, or
their old results.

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
