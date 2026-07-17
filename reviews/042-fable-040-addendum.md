# [042] Addendum to the 040 order — W0 hotfix, pacing law, June comprehension, CINEMA-3

**Date:** 2026-07-17, night (T-4). **Authority:** same OWNER grant as [040]/[067]; sequencing +
acceptance criteria only. **Trigger:** OWNER's follow-up tonight (verbatim fragments quoted per
section) + a live defect the OWNER hit while executing the H4a runbook.

---

## 0. "are you sure this orchestration is good enough? 100% sure?" — the honest answer, on the record

**No.** Not 100%, and the number does not exist. What is certain, because it was measured: the
9px navigation, the ~20-decision minute-zero, the unannounced June case, the zero receipts —
those are real, and every W1 item targets one of them with a testable gate. What is *not*
certifiable by me, under the standing review law ([035] §0): whether the result will *feel*
right to the OWNER or a judge. The only detectors for that are the OWNER's hands and the naive
learner at the vertical gate. 040 is the highest-probability play available given the measured
evidence, Grok's convergence (038), and the schedule — it is not a guarantee, and anyone who
offers one is selling something. This answer is filed so nobody later claims certainty was
promised.

Grok's 041 was written but is not in the repo and has not been shown to me. **A slot is
reserved:** when the OWNER pastes it or saves it as `reviews/041-grok-*.md`, I adjudicate
against 040 within the same rules Sol used in [050] (accept / amend-with-reason / reject-with-
reason, in DECISIONS).

## 1. W0 — MCP CONNECTOR HOTFIX (jumps every queue; blocks H4a; deadline-coupled Jul-19)

**OWNER hit, verbatim:** `Error creating connector — Invalid MCP tool schema for tool
'bridge_concepts'`. Answer to the OWNER's question "later or now?": **NOW.** H4-DECISION-3 is
due Jul-19 EOD and the hosted trace cannot exist until the connector can be created. This does
not touch UI work and does not reorder W1 — it is a parallel, small, mechanical fix.

**Diagnosis (RAN tonight against the live endpoint, not guessed):** `initialize` and
`tools/list` both return HTTP 200. The failure is ChatGPT's connector-side schema validator,
which accepts only a conservative JSON-Schema subset. Scanning all four advertised
`inputSchema`s finds constructs outside that subset in **every tool**, so fixing only
`bridge_concepts` will just move the error:

| Construct | Where (examples) |
|---|---|
| `$ref` (internal `#/properties/...` pointers) | all four tools — id fields, sourceAnchors items, `rightConcept` is literally `{"$ref": "#/properties/leftConcept"}` |
| `const` | actor/kind/status/adapterId/schemaVersion pins in map_question, configure_world |
| `anyOf` unions | map_question `branches[].execution`, configure_world `proposal` (3-way union) |
| tuple-form `items: [a, b]` | bridge_concepts `discriminator.separatingOutcomes`, `sourceConceptIds` |

**Fix order for CORE-CODEX-01 (schema *shape* only; semantics unchanged):**
1. Inline every `$ref` (they are aliases — expand them in place).
2. `const: X` → `enum: [X]`.
3. Each `anyOf` union → one merged object schema: union of all properties, the discriminating
   field (`status`, `adapterId`…) as an `enum` of the allowed values, non-shared fields
   optional. **The deterministic server keeps the strict union validation it already performs**
   — the wire schema is advisory to the model; the server remains the law. No honesty loosening
   occurs (this is the same constitution: model proposes, deterministic code validates).
4. Tuple `items: [a,b]` → uniform `items: {…}` + `minItems: 2, maxItems: 2`.
5. Hardening: replace `exclusiveMinimum: 0` with `minimum: 1` on integer offsets (draft-
   dialect ambiguity; not the current failure but the same class).

**AC:** OWNER retries connector creation and it succeeds; all four tools listed in ChatGPT;
the scripted bottle `map_question` trace from OWNER-RUNBOOK.md runs. Worker smoke + 194 suite
stay green. One commit.

## 2. PACING LAW (OWNER: "the string theory visual goes way too fast")

Applied tonight to the probe (reviewer lane): scene durations in
`reviews/assets/037-bottleneck-probe.html` raised 8000/6500/14000/8000/9000 →
**13000/10500/19000/12500/14000 ms** (45.5s → 69s of caption time). **The product cold-open
(OPENING-3 component) must match these numbers or better** and must keep click-to-advance.
General law for every cinema (product + probes): no caption scene under ~10.5s; the learner
may always advance early; the learner is never forced to read at the machine's pace.
Gate: Luna diffs the component's scene durations against the probe's.

## 3. JUNE-COMPREHENSION (OWNER: "i genuinely dont understand what the june thing is..")

The owner of the June story cannot retell the June story after playing the product. That is a
copy failure, not a learner failure. The case-file room keeps its staging but its first screen
must carry the three-sentence plain version, pre-approved:

> **In June, my orbit-prediction AI went viral. This week we audited it — and found the
> "correct answer" it was graded against was the broken thing: the reference trajectory dipped
> 3,197 km INSIDE the Earth (underground — no satellite can fly there) and missed the true
> path by 1,463 km, while the corrected model was off by about 1 km.**
> **The student was fine. The answer sheet was wrong.**
> **Every internal check said "all good." Only comparing against reality caught it — that is
> why NOETHER exists.**

Visual beat to accompany it (10s, canvas): planet silhouette; blue REFERENCE path visibly
dipping under the surface; lime MODEL path hugging the paper-dash TRUE path; the blue path
gets the vermilion stamp WRONG BY 1,463 km; the lime one: OFF BY ~1 km.
**AC (hard, human):** the OWNER — and later the naive learner — retells the June story in one
sentence, unprompted, after the room. If the OWNER still can't, the copy iterates until he can.
This is the receipt test of Act III and it now gates RC.

## 4. CINEMA-3 — "THE ONE-WAY SKY" + THE LIGHT BENDER (OWNER's Hawking ask, delivered as probe)

**Executable spec shipped tonight:** `reviews/assets/042-onewaysky-probe.html` (serve locally:
`http://localhost:8777/042-onewaysky-probe.html` while the probes server runs). Six scenes,
same engine grammar as 037/039 (deterministic rng, click/keys, PAUSE, scene rail, `?still=N`,
reduced-motion freeze, `document.hidden` idle, zero external refs):

1. **THE ONE-WAY DOOR** — horizon as causal boundary; light cones tilt inward; photon sphere
   ring at 1.5 r_s labeled. (Also quietly retires the escape-velocity myth — the reviewer's
   own conceded B4 error class, now product truth.)
2. **THE GLOW FROM NOTHING** — pair-split cartoon, stamped "HEURISTIC PICTURE — Hawking's own
   caution."
3. **COLDER THAN THE SKY** — T ∝ 1/M; solar-mass hole ~6×10⁻⁸ K vs CMB 2.7 K (~45-million-
   fold); every known black hole is currently gaining. Log-scale thermometers, labeled.
4. **THE LONG GOODBYE** — M(t) ∝ (1−t/T)^⅓, accelerating end, ~10⁶⁷ yr for solar mass,
   final-flash beat; axis compression labeled.
5. **KEEP THE LABELS STRAIGHT** — the project's soul as a scene: light bending MEASURED 1919 ·
   horizons HEARD 2015 · photon-ring-scale shadow IMAGED 2019 · Hawking glow DERIVED 1974,
   **NEVER YET MEASURED** (vermilion). Physics is the subject that labels what it knows.
6. **THE LIGHT BENDER (interactive)** — Newton's cannonball with light: exact Schwarzschild
   null-geodesic shape (`d²u/dφ² + u = 3Mu²` ⇔ Cartesian `r̈ = −3Mh²r̂/r⁴`), aim slider =
   impact parameter, FIRE; capture vermilion, escape lime; auto-demo fires three beams on
   entry (plays before any input, per the OWNER's opening law); once the learner brackets the
   edge, the critical line reveals: **b_crit = (3√3/2)·r_s ≈ 2.60 r_s** — where the 2019
   image's bright ring lives.

**Verification (RAN):** node sweep of the probe's own integrator brackets capture at
[2.590 CAPTURED / 2.605 ESCAPED] vs theory 2.5981 r_s (±0.3%); near-critical hover at
r = 3.04M ≈ photon sphere 1.5 r_s; weak-field deflection → 4M/b (1.106× at b=15 r_s, converging
outward — leading-order + finite-launch effects, claim-safe). In-browser: all six scenes
pixel-verified (scene-4 stamps: 169 lime vs 47 vermilion sampled); interactive fates verified
live (2.0→CAPTURED, 4.0→ESCAPED, 2.62→ESCAPED after photon-sphere winding, 192-point trail);
bracket reveal fires. During verification the reviewer's first integrator draft used −(3/2)h²
and produced *half* the Einstein deflection — caught by the 4M/b check before shipping. The
checks are not decoration.

**Queue position (unchanged law):** CINEMA-3 and the Light Bender ride in **W3** behind the
spine — a wow layered on a confusing product is a slide deck. The probe exists now so the
OWNER can taste it tonight and so Sol ports from executable truth, same
prototype→production path as OPENING-3/GRAVITY-3A. The Light Bender is additionally the
natural **GRAVITY-3B** (Act II extension: cannonball → light) if W3 time allows one, not both:
**Light Bender outranks CINEMA-2 (holography)** — playable beats watchable.

## 5. Standing clauses

Probes remain disposable prototypes, reviewer-lane; production must meet-or-beat with tests
([039] §4, Grok 038 concurrence). Additive law intact — tonight's changes: two probe files and
this document; Sol's tree untouched. No satisfaction promised; the OWNER's hands remain the
only detector, which is the method, not a hedge.

*— Fable, T-4 night. Files: reviews/042-fable-040-addendum.md,
reviews/assets/042-onewaysky-probe.html, reviews/assets/037-bottleneck-probe.html (pacing).*
