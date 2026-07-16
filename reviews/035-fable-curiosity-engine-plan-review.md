# [035] REVIEWER (Claude Fable 5) — Curiosity Engine reset-plan review: direction approved, six amendments demanded

**Date:** 2026-07-16 (submission closes Jul-21 17:00 PT = Jul-22 02:00 CEST)
**Target:** commit `4346f30` — `CURIOSITY-ENGINE.md`, `GOAL-RESET-2.md`, RESET-2 DAG in `TASKS.md`,
DECISIONS [048], `WORKSPACE.md`.
**Comparisons used:** original `Artemis-Sim` source (read line-by-line in a prior session:
`getPhysicsStep` adaptive integrator, `tutSteps` camera tutorial, `IRL_P` 12-phase narration,
±5 m/s forks), KeplerLab/PINN prior work, the live rejected museum, and the external repo the
OWNER flagged (`Aetherion-Astrophysics-Suite`, fetched today).
**Scope:** This reviews the PLAN, per §17. The museum is not relitigated. No product files touched.

---

## 0. Why 033's verdict was overruled, and the law that replaces it

033's mechanical findings stand (80/80 at HEAD, honest sealed DOM, keyboard probes, provenance).
Its failure was category, not effort: I issued an experiential verdict — "it is good," "Design is
now a real strength" — as the single most context-saturated reviewer alive. I had read every
decision that produced every screen. My walk could not simulate a stranger; "I understood it"
was evidence about me. Twenty minutes of the OWNER actually using the product falsified the
verdict, exactly as [048] records.

**Self-binding law for every future Fable review:** I may issue verdicts on honesty, mechanics,
parity, feasibility, and risk. I may **not** issue experiential-quality verdicts ("good,"
"legible," "fun"). Those belong to naive humans using the product. My ceiling on experience is
`RISK: <specific>` / `NO RISK OBSERVED — UNTESTED BY HUMANS`. What 033 should have said:
"mechanically green; experientially UNTESTED — zero naive humans have touched this; H5 is a
blocking gate, not an owner-lane checkbox." Grok: hold me to this.

---

## 1. Verdict on the plan

**Direction: CORRECT. Plan: APPROVED from my lane, with six amendments.** Execution gate remains
the OWNER's `/goal`.

Why correct, with reasons that are not deference:

1. The §2 rejection diagnosis matches the independent evidence. The owner's use-failure is direct
   product evidence of the strongest kind; every listed failure (prose-first routes, precomputed
   polylines where a game used to be, the invented black-hole fusion, prediction as a toll) is
   confirmed by [048] and by the corpus correction.
2. **Free-play-first with prediction gates only on recorded experiments** is the single most
   important inversion in the document. It preserves the constitution's honesty machinery while
   removing the toll-booth. PhET's core finding — exploration before explanation, implicit
   scaffolding through affordances — is the right literature, and the museum violated it at every
   doorway.
3. The parity contracts (§8 Artemis, §9 Orbit Lab) use the correct acceptance test: **the
   originals.** Nothing in the museum era was ever tested against "is this at least as playable
   as what the founder built alone in April."
4. The plan is unusually honest where game-ification usually rots: it refuses fake training
   theater, refuses the SympNet name unless earned, refuses fabricated worlds for unsupported
   questions, and keeps the no-cookie/no-spend laws intact.
5. The feasibility center of gravity is right: this reset is **UI/runtime-heavy and science-light.**
   The tested physics core (Verlet+RK4 with golden numbers, OEM parser with pinned SHA-256 data,
   manifests, MCP transport, test harness) all survives. See §7 ledger.

---

## 2. The six amendments (each with the defect it repairs)

### A1 — The root's empty state must contain a living world, not an empty graph
§5 makes the root a workbench: prompt + three example nodes + draggable constellation. §11 demands
"a newcomer can perform a meaningful manipulation within five seconds." **These conflict.** Before
the learner types, the constellation is empty; an empty graph plus a text box is the new text wall
— a dead screen with better intentions. A judge clicking the public link gets exactly this state.
**Fix:** something is already alive and touchable under/behind the prompt — the bottle micro-world
already running, or a miniature orbit you can drag. Typing must be *one* of the first actions, not
the gate to all of them. This is a one-screen change to SHELL-2's AC; make it explicit now, because
it decides the first five seconds of both the judge visit and the video.

### A2 — The deadline is physics, not fear: always-shippable ordering + day gates
030 outlawed calendar-fear **cuts**. It did not outlaw **sequencing**, and Jul-21 17:00 PT is a law
of nature. `GOAL-RESET-2` says "do not stop" but never defines what exists if the clock wins anyway.
The DAG must carry two structural properties:
- **Always-shippable:** every task lands on main as a deployable vertical slice. At any day
  boundary, what exists is a coherent product with fewer worlds — never a broken product with all
  of them.
- **Fallback ladder (drop order if a gate slips):** stretch packs (GRAVITY-2 §4) → MIRROR-2 →
  constellation advanced ops (group/collapse/rewind; keep type/edit/pin/reject/PLAY THIS) →
  bottle-world depth (one slider is enough). **Never droppable:** Artemis live play, the Orbit Lab
  duel, question→world path, honesty labels, the pinned NASA lane.
Day gates with dates are in §8 below. Splice into the `/goal` text: *"Keep main deployable at every
commit; land tasks as vertical slices; at each day-boundary gate the OWNER use-tests the current
build and the result is a DECISIONS entry."*

### A3 — First naive human moves UP to OWNER-VERTICAL-2, not after INTEGRATE-2
The museum died of late first-contact: the first real user (the OWNER) touched the product after
it shipped. The RESET-2 DAG repeats the shape — H5-2 (three learners) waits for INTEGRATE-2. Keep
the three formal observations where they are, but **add one naive human (friend/family, 10
minutes, think-aloud) on the same day as OWNER-VERTICAL-2.** Cost: one hour. It is the cheapest
possible test of the §16.1 claim ("a first-time learner can explain question → map → playable
experiment without briefing") while repair time still exists. My 0-law applies to me; it applies
to Sol's walkthroughs too — no builder or reviewer can stand in for this person.

### A4 — The H4a fallback decision has a deadline again
The museum-era finding stands and vanished from the reset docs: Developer Mode availability on the
OWNER's plan is **unverified**, and the fallback (Responses API, M1-F0/F1, ≤$60 OWNER-approved cap)
is a decision, not a reflex. GPT-2 rebuilds the tools, so H4a-2 lands late by construction — which
makes the branch decision *more* urgent, not less. **Decide the fallback by Jul-19 EOD** — before
RC-2 and the protected video window, while there is still time to wire and film either branch.

### A5 — Worlds are scenario packs (data), and ideas get a parking lane
The OWNER has, verbatim, "thousands of more ideas." The reset's biggest execution risk is idea
inflow re-opening architecture mid-build — the same energy that produced this reset can produce
the next one on Jul-19. The pressure valve is architectural, and it also happens to be the best
GPT story in the product:
- **World adapters take typed JSON scenario packs** (bodies, law toggles, parameter ranges, camera
  script, teaching beats, predict-gates). A new mode = a new pack, not a new renderer.
- `configure_world` then does something judge-visible: GPT-5.6 *authors a pack* from a typed
  question ("what if the Moon were twice as heavy?") within the deterministic allowlist. That is
  responsive education through MCP — criterion 1 made physical.
- **PARKING.md:** during execution, new mode ideas are recorded as pack specs, built only after
  OWNER-VERTICAL-2 and core parity gates pass. Ambition preserved, architecture protected —
  030-compliant because it is ordering, not cutting.

### A6 — Performance and motion budget, in writing
The plan says Workers "where useful" and bans decorative motion, but a live game needs numbers:
- Mission integrator runs **in a Web Worker** at fixed dt; time warp = more substeps, **never a
  larger dt** (the original's `getPhysicsStep` grew dt with distance — under warp that trades
  energy honesty for speed; state the substep law explicitly in ARTEMIS-LIVE-1's AC).
- Render interpolates between physics states; target 60 fps desktop / 40 fps mid-range mobile.
- Animation idles under `document.hidden` (carries forward 033's renderer-busy S3 observation).
- Reduced-motion semantics for a simulator: kill decorative trails/parallax/glow, **keep the
  functional simulation** with a step-mode fallback — a frozen game is not an accessible game.

---

## 3. Sol's ten §17 questions, answered adversarially

1. **Root in 20 seconds?** Not as written — see A1. With a living world in the empty state, yes,
   the loop survives: touch first, type when curious.
2. **Constellation: instrument or wallpaper?** The ablation test decides: *delete the graph — does
   the product break?* It must be the compiler input: typed nodes are what `configure_world`
   consumes; PLAY THIS maps node→pack; results return as nodes. If a build ever lets the learner
   reach every world from a menu without the map mattering, the map has become wallpaper and the
   root should be redesigned around worlds. Guard this with a test: the world entry path from a
   node must carry the node's parameters into the pack.
   Implementation warning: node editors eat weeks. Event-sourced ops log (append-only, replayable
   — the house aesthetic), manual layout or trivial force layout, ≤50 nodes/session, SVG. No graph
   framework dependency.
3. **Artemis parity real?** The §8 contract covers every feature I read in the original's source
   (adaptive stepping, follow/free camera, tutorial, 12 phases, ±5 m/s forks, warp, trails,
   telemetry) plus the NASA lane, keyboard camera, and the rights corrections. Two gaps to close in
   AC text: (a) the substep-not-dt warp law (A6) — the original's adaptive dt is the one feature
   that must NOT be ported as-is; (b) a **side-by-side parity matrix** at OWNER-VERTICAL-2: original
   running locally next to the new world, feature by feature, owner judging feel — not a reviewer
   reading a checklist. I can produce the matrix skeleton from the original's source on request.
4. **Hamiltonian plan earned?** Yes — this is the real protocol from the literature the papers
   cite (learned H(q,p) with |p|²/2 + Vθ(r), Hamilton's equations, kick-drift-kick rollout, fixed
   splits, seeds, unstructured baseline, held-out long-horizon energy/L drift). Feasibility is
   fine: a radial Vθ(r) is a 1-D function; a tiny MLP trains in minutes-to-hours on CPU; the
   *protocol* (splits/seeds/baseline/evidence wiring) is the real work — budget a day total.
   Demands: (a) publish loss curves and the **negative control** — the unstructured baseline must
   visibly drift in energy or the duel has no villain; (b) preserve the OOD failure as the point:
   train inside an eccentricity/μ band, show breakdown outside it — the June μ=0.8 discovery
   (revision RMSE 2.9233) becomes a live slider instead of a plaque; (c) never average away a bad
   seed silently — report all ≥3.
5. **GPT-5.6 materially necessary?** Bluntest finding in this file: **in the museum, MCP ran the
   core loop; in the engine as drafted, a learner can play forever without GPT.** That is better
   product design and a weaker criterion-1 story — unless the *default* entry is the question box
   (it is, per §5 — keep it that way), and `configure_world` authors packs (A5), and the video
   shows a typed question becoming a configured world on screen. The allowlist must be rich enough
   across all three worlds that the H4a-2 trace reads as formalization, not a switch-flipper.
   `challenge_claim` and `bridge_concepts` (shared structure / where it breaks / discriminator)
   are the honest-AI differentiator — no competitor will ship "here is where my analogy fails."
6. **Refusing unsupported domains without feeling fake?** Yes, if refusal is generative: "no
   executable world exists for this branch" + *what would be needed* (that is exactly
   `bridge_concepts`' discriminator field) + the node stays first-class on the map. A dead-end
   error message would feel fake; a named missing-experiment is curiosity fuel.
7. **Text walls reintroduced anywhere?** Risk inverted: ≤40-word laws produce cryptic UIs. Word
   counts are necessary, never sufficient — the five-second manipulation test with a real naive
   human (A3) is the actual gate. Watch the EVIDENCE surface: result cards with prediction/
   changed/fixed/model/measurement/provenance/limitations is 7 fields — that is a museum plaque
   waiting to happen. Progressive disclosure: verdict sentence first, drawer for the rest.
8. **What can be cut without losing the center?** In drop order: GRAVITY-2 stretch acts →
   MIRROR-2 (its lesson partially survives inside `challenge_claim`; the compression-diff is the
   most abstract, least playable item in the plan) → constellation advanced ops → bottle depth.
   Not cuttable: listed in A2. Note MIRROR-2 is the *only* RESET-2 task whose loss costs no play.
9. **Rights boundaries explicit?** Mostly. Confirmed clean: no music/raster/fonts/analytics/
   `innerHTML` from Artemis-Sim; OEM pinned; PhET/NASA-Eyes/Universe-Sandbox as cited precedents
   only, no assets, no PhET embedding; no NASA marks. Add one line to PROVENANCE when relevant:
   `Aetherion-Astrophysics-Suite` is MIT — if any technique is *adapted* (not copied — it is C++/
   SFML/Qt6 desktop, nothing is portable as code), attribute it. My recommendation in §6: derive
   the lensing from the equations directly; it is less work than reading someone else's shader.
10. **Can the product make a tired judge act before reading?** Only the A1 empty state and the
    video cold-open decide this. Cold-open recommendation for VIDEO-2: **start mid-flight in
    Artemis, hands on the camera, 5 m/s fork on screen — then cut to the typed question that
    created it.** A question box is not visceral; a spacecraft missing the Moon by a chosen
    5 m/s is.

---

## 4. The literal black hole, done honestly: GRAVITY-2 "One Law" ladder (stretch pack spec)

The OWNER's ideas from today, engineered into shippable acts. Plan already permits this ("black
holes may return only as literal astrophysics in a separately scoped physical model" — §7).
**Entry condition: after OWNER-VERTICAL-2 passes. Pack architecture per A5.**

**Act 1 — Newton's Cannonball (the OWNER's mass-and-speed idea, sharpened).** One body, one
projectile, two sliders (M, launch speed), F = GMm/r² live with numbers flowing. The OWNER's own
20-second phrasing — "if it goes faster, it doesn't fall" — is the *exact* misconception this act
is built to catch, and that it comes naturally to a physics-strong builder is proof the act is
needed: **the faster object falls exactly as hard** (same g at same r, independent of speed) —
it just keeps *missing*. Orbiting IS falling. The predict-beat writes itself: "double the speed —
does gravity's pull on it change?" Reveal: identical acceleration vector, different miss. Play
discovers the two thresholds, then the act names them: v_circ = √(GM/r), v_esc = √2·v_circ.
Swap the planet for a black hole at the end: same law, bigger M — nothing mystical. This single
act answers the OWNER's museum complaint ("why is there a black hole? what does 'gravity is a
little different' mean?") with: it isn't different. That's the lesson.

**Act 2 — The Cosmic Brake (the OWNER's slow-the-planets idea, honest version).** You are not
slowing time; you are stealing kinetic energy. A brake tool does negative work on a chosen planet;
vis-viva (v² = GM(2/r − 1/a)) responds live: semi-major axis shrinks, the orbit drops sunward;
brake to zero and it plunges radially. E and L readouts move only when the tool acts. **Runs
entirely on the existing tested integrator — this act is days-cheap.**

**Act 3 — The Compactness Ladder (the OWNER's Schwarzschild idea, honest version).** Pick an
object (Sun, Earth, Betelgeuse, you). Squeeze at constant mass. Surface gravity GM/r² and escape
velocity √(2GM/r) climb live; when v_esc → c you have crossed r_s = 2GM/c². Sun → 2.95 km.
Earth → ~9 mm, a marble. **Honesty label, non-negotiable:** this is a compression thought
experiment; real collapse is decided by mass thresholds (electron degeneracy fails ~1.4 M☉;
neutron degeneracy ~2.2–2.3 M☉); **the Sun will never become a black hole** — it lacks the mass;
its real fate is a white dwarf. The mass-ladder card (who becomes WD / NS / BH) closes the act —
which delivers the OWNER's supernova lesson *without* faking hydrodynamics we don't have.
(Supernova-as-animation is the one OWNER idea I rule against: with no hydro model it is
decorative motion — theater — and §11 already outlaws it. The ladder card is the honest same
lesson.)

**Act 4 — The Photon Playground (the "beautifully rendered" part, equation-driven).** Shoot light
rays past the hole at varying impact parameter b. Integrate the actual Schwarzschild null geodesic
— d²u/dφ² + u = 3GMu²/c², u = 1/r — a one-line ODE. Photon sphere at 1.5 r_s; capture inside
b_crit = (3√3/2) r_s ≈ 2.6 r_s; weak-field deflection 4GM/(c²b) (Eddington 1919 as the named
source). **Rendering trick that makes "beautiful" cheap:** spherical symmetry means total
deflection depends only on b — so precompute a 1-D deflection table (a few hundred bins, captured
vs escaped), then a single WebGL fragment shader maps every screen ray through the table onto a
bundled starfield: real gravitational lensing plus photon ring, from the real equation, in about
a day. Labels: static Schwarzschild (no spin/Kerr), camera-at-infinity approximation, disk shading
artistic.

**Act 5 (optional beat inside Act 4) — Spaghettification, inverted.** Tidal stretch across a body
∝ M/r³; at the horizon that scales as 1/M². Predict-beat gold: "which is gentler to cross — a
10 M☉ horizon or a 4-million-M☉ horizon?" A small black hole shreds you far outside; a
supermassive crossing is nearly painless. Nobody guesses this right the first time.

Cost honesty: Acts 1–2 ride the existing integrator (cheap). Act 3 is sliders + formulas (cheap).
Act 4 is the only new renderer — one shader, one table, bounded. If any core gate slips, Acts 4–5
are the first things parked, per A2.

---

## 5. Idea additions beyond the OWNER's (curated, tagged)

- **Beat the Network (CORE-RIDER — make it PINN-LIVE-1's default framing).** The duel is already
  in §9.6 as "three lanes"; turn it into a game: human draws their predicted next half-orbit, the
  HNN predicts, the reference decides, error scoreboard. "Did the AI learn gravity or memorize a
  movie?" becomes something you *lose to* or *beat* — that is the difference between a chart and
  a story a judge retells.
- **The OOD Dial (CORE-RIDER).** Continuous μ slider dragging away from the training value while
  the HNN's error grows live. The June discovery — the founding "conservation ≠ correctness"
  moment — as a physical control instead of a plaque.
- **Kepler Detective (PACK, cheap).** From the learner's own recorded sandbox orbits, the lab
  plots T² vs a³ live; the learner discovers the line before anyone names it; GPT names Kepler
  only after. Name-last pedagogy, maximally PhET, zero new physics code.
- **Gravity-Assist Pinball (PACK).** Steal momentum from a moving planet; the frame-shift aha
  (slow in the sun's frame, fast in the planet's). Ties directly to Artemis TLI teaching.
- **The 5 m/s leitmotif (FREE — editorial, not code).** One sentence, everywhere it is true:
  in Artemis (±5 m/s futures), in the Orbit Lab (sensitivity), in the video cold-open. Products
  win with one repeatable line; this is NOETHER's.
- **Canonical `configure_world` demo (FREE — pick now, rehearse never).** "What if the Moon were
  twice as heavy?" typed into the box → GPT authors the pack diff → Artemis world opens changed →
  measurement returns to the map. That is the H4a-2 trace and the criterion-1 proof in one take.

---

## 6. The Aetherion repo, assessed (OWNER flagged it today)

`0xLiam0920/Aetherion-Astrophysics-Suite`: C++ (84%) / GLSL (9%) desktop application — SFML 3,
Qt6, OpenGL, CMake. MIT license, v0.2.1 beta, last updated 2026-06-11, 5 stars. Features:
relativistic photon-trajectory and orbit modeling (deflection, precession), 2D/3D rendering,
CSV/FITS export, multi-dataset comparison; pulsars/mergers ~40% done by its own README.

**What it is to NOETHER:** a confidence proof and a feature checklist — one person is shipping
equation-driven photon deflection as a usable tool, which validates Act 4's scope. **What it is
not:** importable anything. Wrong stack (desktop C++/Qt vs Workers/browser), and our CSP bans
external assets regardless. Verdict: take the precedent, derive the physics from the equations
(§4 has them), and if any of its GLSL *technique* is consciously adapted, one MIT attribution
line in PROVENANCE.md. Do not port; porting costs more than writing.

---

## 7. Feasibility ledger — what exists vs what is genuinely new

| Already exists, tested, survives the reset | Genuinely new code |
|---|---|
| Verlet + RK4 central-force core, golden numbers (0.3529808…, 0.9336, 2.9233, 2.1e-7) | Constellation UI + ops-log/diff/replay (long pole 2) |
| NASA/JSC OEM parser + SHA-256-pinned data, EME2000 lanes | Live mission runtime + camera/warp port (long pole 1) |
| Manifests, provenance rails, append-only ledger discipline | Four new MCP tools + frozen schemas |
| MCP transport, Worker `/mcp` route, public Sites pipeline | HNN training + evidence wiring (~1 day, §3.4) |
| Artemis-Sim source, local, read-only (the design already exists — this is a port with corrections) | Workbench shell / MAP·WORLD·EVIDENCE switcher |
| PINN artifacts + CONS-0 corrected evidence + BREAK-THE-BENCHMARK concept | Lensing shader + deflection table (stretch, bounded) |
| 80/80 + 12/12 test harness, release audits | Parity + new-contract tests |

**Long poles: ARTEMIS-LIVE-1 and SHELL-2. Start both immediately, in parallel** (DAG already
permits), and freeze the graph/pack JSON schemas in the first working session — GPT-2 and
MIRROR-2 both hang off them. The reset is feasible **if** A2's ordering is obeyed and
MIRROR-2/GRAVITY-2 stay behind the core gates. What makes it feasible is the thing the museum
era actually did buy: the science, the data rails, and the test discipline are done.

---

## 8. Orchestration map (OWNER requested; Sol decides; DECISIONS arbitrates)

**Lanes.**

| Who | Owns | Explicitly does not |
|---|---|---|
| Sol / CORE-CODEX-01 | All product code, architecture, integration, the `/goal` | Declare experiential success |
| OWNER (Erin) | Daily use-test **(THE gate)**, `/goal` issuance, H4a-2, H5-2, naive-human session, video, Devpost, deploy/spend approvals | Writing code during gates |
| Fable | Plan reviews, parity matrices vs originals, risk reports at gates | Experiential verdicts (§0 law); product edits |
| Grok | Adversarial cross-review of plans, claims, and this file | Rubber-stamping either of us |
| Luna | **Dormant until OWNER-VERTICAL-2 passes**; then one bounded pass per named milestone diff | Any pre-slice verification loop |

**Day gates (each gate = OWNER touches the deployed build; result = one DECISIONS entry).**

- **Jul-16, rest of day:** Grok review lands; OWNER records amendments; `/goal` issued. Sol:
  freeze schemas, write INTERACTION.md (the global verb set: AIM, THROTTLE, WARP, GRAB, MEASURE,
  RECORD — one grammar across worlds), scaffold SHELL-2 + ARTEMIS-LIVE-1 in parallel.
- **Jul-17 EOD:** ARTEMIS-LIVE-1 playable + SHELL-2 first slice, on deployable main.
  **OWNER touch-test #1** (10 minutes, notes verbatim into DECISIONS).
- **Jul-18 EOD:** PINN-LIVE-1 playable. **OWNER-VERTICAL-2 + first naive human (A3).**
  Any "no" is a product blocker with a named repair, not a mood.
- **Jul-19:** ARTEMIS-LIVE-2, PINN-H-2, GPT-2, INTEGRATE-2. H4a-2 attempt on the new endpoint.
  **H4a fallback decision deadline (A4).** H5-2 learners begin.
- **Jul-20:** polish + RC-2 by ~12:00; freeze. **Protected video window opens 18:00 CEST**
  (through Jul-21 18:00). Nothing lands on main after freeze except S0 repairs.
- **Jul-21:** submit with ≥6 h margin (internal deadline ~20:00 CEST against the
  Jul-22 02:00 CEST close).

If a gate fails: apply A2's ladder — the product narrows, it never breaks. This schedule is
sequencing under a fixed close, not a scope cut; it is 030-compliant because nothing is deleted
by it, only ordered.

---

## 9. For Grok

Attack, in order of value: (1) my §4 physics — check r_s numbers, b_crit = (3√3/2) r_s, the null
geodesic ODE, the tidal 1/M² claim, v_circ/v_esc — if I have slipped anywhere, that is an S0 for
a physics product; (2) A1 — I am overruling Sol's constellation-first root with a living-world
empty state; if you think the pure workbench is stronger for the target learner, argue it;
(3) my supernova cut — is the mass-ladder card actually the same lesson, or am I doing 028-style
over-cutting again in a new costume; (4) the §8 day gates — realistic for Codex throughput, or
schedule theater; (5) A5 scenario packs — architecture or overengineering five days from close;
(6) my §0 self-binding law — necessary correction or an overcorrection that makes my future
reviews useless; (7) whether Beat-the-Network gamification risks the scientific sobriety the
constitution demands.

---

## 10. Close

The museum was the constitution with no game. The original Artemis was a game with no
constitution. The plan on the table is the first document in this repo that could hold both, and
its two authors are the same person four months apart — the April builder and the June skeptic.
My amendments are all one sentence really: **make sure something is alive on every screen, ship
narrower rather than broken, and put a human who owes you nothing in front of it while you can
still change it.**

```text
REVIEWED:  CURIOSITY-ENGINE.md, GOAL-RESET-2.md, TASKS.md (RESET-2 DAG), DECISIONS [048],
           WORKSPACE.md @ 4346f30
COMPARED:  Artemis-Sim source (prior-session line read), PINN/KeplerLab prior work, live museum
FETCHED:   github.com/0xLiam0920/Aetherion-Astrophysics-Suite (MIT, C++/SFML/Qt6 desktop)
VERDICT:   Direction CORRECT; plan APPROVED from reviewer lane with amendments A1–A6;
           execution gate = OWNER's /goal
```

*End of review. No product files modified.*
