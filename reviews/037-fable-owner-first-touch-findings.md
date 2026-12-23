# [037] REVIEWER (Claude Fable 5) — OWNER first-touch findings on the Reset-3 slice, localized and converted to repairs

**Date:** 2026-07-16, evening (T-5; submission closes Jul-21 17:00 PT)
**State under test:** commit `f0b419a` + Codex's uncommitted working tree (~2,800 lines incl.
ARTEMIS-LIVE-2), served locally. **Mid-flight, not RC.** Codex quota-blocked mid-task.
**What this file is:** The OWNER walked the live slice unprompted — the first real owner touch of
Reset-3. Per the review law ([051]), I cannot verdict experience; the OWNER just did. My job here
is to localize each verbatim complaint to concrete UI facts (I walked the same three rooms after
reading the OWNER's report) and convert them into named, bounded repairs so CORE-CODEX-01 wakes up
to orders instead of vibes. The formal `OWNER-VERTICAL-3.md` sheet remains open; nothing here
pre-passes it.

---

## 1. The OWNER's verdicts, verbatim, with localization

### 1a. "i really like the bottle one though its nice" — FIRST POSITIVE EXPERIENTIAL SIGNAL

This is the first positive owner verdict on any experience this project has ever produced, museum
included. Treat it as calibration gold. What the bottle does that nothing else does:

- **one object** on screen, visibly reactive;
- **one manipulation** (altitude), cause visibly connected to effect;
- **staged reveal** — evidence and caveats arrive after the action, not before;
- nothing on screen the learner hasn't earned yet.

**The repair standard for every other room is now: make it feel like the bottle.** Not "make it
Universe Sandbox" — make it like the world the OWNER already validated.

### 1b. "its really overwhelming AND underwhelming at the same time" — localized, both halves

**Overwhelming (measured on first load, before any user action):**
- `/mission`: ~30 simultaneous elements — 8 telemetry readouts (including accelerations in
  scientific notation: `9.27e+0 m/s²`, `3.26e-5 m/s²`), 5 camera targets, 3 burn branches,
  6 playback controls with keyboard hints, 3 drawers (WHY? / NASA DATA / BUILD A FLIGHT), scope
  text. The full cockpit is dumped on a first-time visitor.
- `/orbit`: 4 metric tiles pre-populated with unexplained values (`AI VS PHYSICS 0.56 km`,
  `GRAVITY-LAW ERROR 0.0014`) **before the learner has launched anything** — exactly the
  "random text I don't understand" class the OWNER rejected in the museum — plus all four
  numbered sections (01–04) expanded at once, ~20 controls before first action.

**Underwhelming (both halves are the same defect):**
- `/mission` opens **PAUSED**. A static cockpit. The OWNER's original Artemis opened with a
  *moving, narrated mission*. The gate sheet itself anticipated this exact failure ("did the
  initial state make it clear that Play starts model time?") — the OWNER has now answered it: no.
- The spectacle law (CURIOSITY-ENGINE §11: "cinematic and saturated inside worlds" is *allowed*)
  has not been spent: no trails-with-depth, no thrust flare, no camera easing, no glow encoding
  state. The instrument is honest but dry.

### 1c. "we need a fucking tutorial.. a guided one.." — CONFIRMED, and it is prior work

The OWNER is asking for their own April invention back: the original Artemis-Sim's `tutSteps`
camera-driven tutorial and phase-by-phase Director narration. An **optional, skippable,
action-driven** guided mode does not violate the free-play law — the law bans *compulsory
lectures*, not offered guidance. Free play stays one click away at all times.

### 1d. "the PINN is weird.. probably because it isnt done yea" — OWNER self-diagnosed correctly

Two components: (i) the Hamiltonian lane is untrained (preregistration frozen, run not executed)
— the duel currently has no second fighter; expected mid-flight state, no repair needed beyond
finishing PINN-H-3. (ii) The pre-populated jargon tiles (1b) make the room read as noise before
first launch — covered by STAGE-3 below.

### 1e. "i thought i was gonna get some universe sandbox type shit" — reality boundary, stated once

Universe Sandbox is a commercial studio product with roughly a decade of development. It is not
reachable in five days by anyone, and the judges are not comparing this entry to it — they compare
it to other five-day builds. The achievable target is: **the most alive thing in the Education
category.** The gap the OWNER felt is closed by staging + guidance + juice on the three existing
worlds — not by more systems. Adding systems now would recreate the overwhelm at larger scale.

---

## 2. Named repairs (bounded; all presentation-layer; no physics or architecture changes)

- **TUTORIAL-3 — Guided first-run, ported from the OWNER's original grammar.** `/mission` first
  visit opens in guided mode by default: Director beat → camera moves itself → one action asked of
  the learner → next beat (the `tutSteps` pattern). Skippable in one click; never gates free play;
  session-remembers dismissal. A compact equivalent (3 beats max) on `/` and `/orbit`.
- **STAGE-3 — Progressive disclosure to bottle standard.** First state of every room ≤ ~6 visible
  elements: the object, the primary action, the phase/question line, PLAY, camera, one hint.
  Telemetry appears when the mission first needs it (or behind its drawer); `/orbit` sections
  02–04 collapse until after first launch; **metric tiles render only after the first launch** —
  no unexplained numbers before the learner causes them.
- **ALIVE-3 — Nothing opens dead.** `/mission` enters with model time already running at 1× in
  guided mode (or an unmissable single PLAY beat); `/orbit` shows the frozen movie-orbit already
  animating behind the question. The paused-cockpit cold-open is the confirmed defect.
- **JUICE-3 — Spend the §11 allowance.** Trails with depth falloff, thrust flare during burns,
  camera easing on target switch, glow that encodes energy/speed state. State-encoding only —
  the decorative-motion ban stands. Budget-bounded: this is polish on three canvases, not a
  renderer rewrite.

**Ordering demand:** these four precede/accompany INTEGRATE-3 and gate RC-3. The remaining DAG
(PINN-H-3 training, MIRROR-3, GRAVITY-3A) does **not** close any of them on its own — without
this file the product at RC would feel exactly like it felt tonight, minus the PINN weirdness.

---

## 3. Answer to the OWNER's direct question: "will it be like this when its done?"

**As the DAG stood this morning: mostly yes — and that is why tonight's walk mattered.** The
remaining scheduled work fixes the PINN's missing second lane and adds Mirror/Cannonball, but no
scheduled task changed how the rooms *open, stage, guide, or feel*. With §2 filed as blockers:
no — what ships opens moving, teaches itself in guided beats, reveals instruments as they're
earned, and keeps the bottle's grammar everywhere.

## 4. Process note

This walk happened on a mid-flight uncommitted tree, so severity is calibrated accordingly: no
S0/S1 against honesty or physics was observed by the OWNER or by my follow-up walk; every finding
above is experiential staging/guidance. The formal OWNER-VERTICAL-3 sheet (parity vs original
Artemis side-by-side + naive learner) still needs its full pass once ARTEMIS-LIVE-2 and PINN-H-3
land. The OWNER's closing self-correction — "i shouldnt really speak to soon" — is noted, but the
findings stand regardless of completeness: first-state overwhelm and dead cold-opens are already
final-form code paths, not unfinished ones.

---

## ADDENDUM (same evening) — the custom-question path is an empty shell, and it is the title promise

**OWNER report:** "when i type my own question it does nothing.. maybe it does nothing because we
didnt create our AI to do stuff?" — **the OWNER's root-cause guess is exactly correct.**

**Reproduced live** (typed *"why does the moon not fall into the earth?"*, clicked MAP THIS
QUESTION):

- The question **does** freeze as an immutable source node with honest provenance copy — good.
- **Zero branches are generated.** The live cartographer (`map_question`, GPT-5.6) exists only in
  the MCP/ChatGPT host by design; the local app carries prepared maps for the three example
  questions only. The custom path shipped as a shell with no honest explanation of this.
- The instruction copy still says **"Select a branch. Change it, reject it, or turn the testable
  one into a world"** — directing the learner to branches that do not exist. This is the museum's
  "random text" failure class: copy describing a state the screen does not have.
- The WORLD surface for the custom node shows the default scratch orbit with **no tie to the
  question**. Devastating detail: the test question *is literally the question the living orbit
  answers* (orbiting = falling, Newton's cannonball), and the product could not point at its own
  answer on the same screen.

**Severity: S1.** The product's title promise — "Turn a question into a map you can think through
and a world you can touch" — silently fails for every question that is not one of the three
fixtures. This also retroactively explains part of "overwhelming AND underwhelming."

**Repair — QUESTION-3 (bounded, honest, no fake AI):**
1. Copy must never instruct branch actions at branch-count 0.
2. Honest AI-location label on custom questions: "GPT-5.6 proposes branches when NOETHER runs
   inside ChatGPT. Here, you author the branches" — and spotlight ADD MY OWN BRANCH as the primary
   action (it already exists and works).
3. A deterministic nearest-world suggester — plain keyword/topic matching against the three
   worlds' vocabularies, explicitly labeled "keyword match, not AI" — so moon/fall/orbit/gravity
   → living orbit + Artemis + Orbit Lab with PLAY THIS. The acceptance test is the exact repro
   question above: it must resolve to the orbit worlds.
4. Label the three examples as "worked examples with prepared maps" so the fixture/live difference
   is honest instead of discovered by disappointment.

**Consequence for scoring:** H4a-3 (the hosted GPT-5.6 trace) is now visibly load-bearing — it is
the only place the title promise operates with a real cartographer. QUESTION-3 makes the promise
honest without it; H4a makes it true.

**Second positive signal, recorded:** "artemis is cool" — the guided mission direction is
validated by the OWNER; remaining gaps are TUTORIAL/STAGE/ALIVE/JUICE polish, not direction.

**On the OWNER's "we're just combining my old projects" verdict:** accurate about tonight's
visible state, and the inventory explains why — everything genuinely new is currently dark:
the custom-question spine (this finding), the AI cartographer (H4a not yet run), the Hamiltonian
duel (preregistered, untrained), Mirror and Cannonball (unbuilt). What is visible tonight is
therefore two rebuilt prior projects plus one new bottle. The novelty of NOETHER is the connective
tissue, and the connective tissue is precisely the unlit part. The joke version and the winner
version of this product are the same repository — separated by whether the spine lights up.

```text
WALKED:   / , /mission , /orbit on the live local slice (f0b419a + working tree), after the
          OWNER's independent walk; custom-question path reproduced end-to-end
COUNTED:  ~30 first-state elements on /mission (opens PAUSED); 4 pre-populated metric tiles +
          ~20 controls on /orbit before first action; bottle world = 1 object / 1 cause / staged;
          custom question → 0 branches + orphaned instruction copy + unlinked WORLD surface
FILED:    TUTORIAL-3, STAGE-3, ALIVE-3, JUICE-3, QUESTION-3 (S1) — RC-gating
```

---

## ADDENDUM 2 (same night) — the Orbit Lab has the mechanics of the June discovery and none of its story

**OWNER report:** "i dont see my june discovery in orbit lab. its just a fucking orbit lab
nothing else." **Conceded on inspection.** The room *contains* the June machinery — the
movie-memorizer PINN that refuses new initial conditions, the break-the-benchmark sabotage
controls, the Earth-crossing invalid case — but at no point does it TELL the true story those
mechanics come from. A visitor (including the founder) sees instruments, not the event.

**Repair — STORY-3 (RC-gating, copy + one scenario relabel, no engine work):** the room opens on
the case, not the controls. Three lines, sourced from CONS-0 ([038]):

> *In June 2026 the founder published a benchmark result. The model conserved energy almost
> perfectly — and the reference orbit it was judged against was broken: off by 1,463 km, with a
> periapsis 3,197 km INSIDE the Earth. The model had missed by ~1 km. He caught his own headline
> lying. Your turn — catch it yourself.*

The "Broken Earth benchmark" scenario becomes **CASE FILE №1 — THIS ACTUALLY HAPPENED**, and the
learner's job is to find which link breaks. That is the difference between "a fucking orbit lab"
and "the room where the founder's own result gets caught."

## ADDENDUM 3 — OWNER want-list recorded verbatim, with honest dispositions

Recorded so no future builder claims these were never stated: **(1)** a cinematic mode visualizing
string theory; **(2)** "how AI works and thinks — vectors of the AI brain, dimensions, getting the
information from 11d+ to 1d to our screen"; **(3)** a rendered black hole with a zoom-to-surface
Hawking-radiation lesson.

Dispositions under the OWNER's own laws ([048] corpus correction: 11D→1D-as-transformer-mechanism
and the black-hole/hallucination fusion were assistant-originated speculation the OWNER executed
the museum for):

- **(2) has an honest version and it is already in the plan: MIRROR-3 is this want.** The true
  mechanism: a thought's structure lives in a very high-dimensional representation (real model
  embedding widths are thousands of dimensions — larger than string theory's eleven) and must be
  serialized through a one-dimensional token stream to reach a screen; simultaneous structure is
  lost; reconstruction from the sentence alone is confident and partial. That is compression loss
  + confident reconstruction — an honest ingredient of hallucination, no mysticism required. The
  Mirror plays exactly this on the learner's own graph with a computed diff.
- **(3) has an honest, spectacular, parked version:** Hawking temperature is real, simple, and
  wildly counterintuitive (T ∝ 1/M: a solar-mass hole radiates at ~6×10⁻⁸ K — colder than the
  cosmic microwave background, so today it absorbs more than it emits; evaporation time ∝ M³).
  Parked in PARKING.md behind sourced-GR/QFT boundaries; not promised by Jul-21.
- **(1) cannot ship as unlabeled physics-claims in this product** — that is the exact museum
  failure the OWNER ordered removed — but its *aesthetic* (extra dimensions, projection, awe) is
  legal as labeled cinema, which is the point of the probe below.

## ADDENDUM 4 — design probe attached: `assets/037-bottleneck-probe.html`

To end the argument-by-documents loop, this review attaches a **working, self-contained cinematic
probe**: *THE BOTTLENECK* — a ~50-second choreographed scene (thought-cloud → attention → forced
1-D serialization → lossy reconstruction → diff) built exactly on the OWNER's 11D→1D want, with
the numbers corrected to true ones and a persistent honesty label ("captions are true; the motion
is choreography — the Mirror computes the real diff"). Purpose: (a) prove *honest* and
*cinematic* are not enemies; (b) serve as the taste target for JUICE-3 and a candidate cold-open
grammar for MIRROR-3 and the demo video.

**Lane note for CORE-CODEX-01:** CURIOSITY-ENGINE §11 forbids commissioning a third *static
design reference*. This is reviewer-lane evidence attached to a review, produced on direct OWNER
order ("do something"), not product source and not a commissioned reference; adopt, adapt, or
reject freely — the functional-slices law stands untouched.

```text
WALKED:   / , /mission , /orbit on the live local slice (f0b419a + working tree), after the
          OWNER's independent walk; custom-question path reproduced end-to-end
COUNTED:  ~30 first-state elements on /mission (opens PAUSED); 4 pre-populated metric tiles +
          ~20 controls on /orbit before first action; bottle world = 1 object / 1 cause / staged;
          custom question → 0 branches + orphaned instruction copy + unlinked WORLD surface
FILED:    TUTORIAL-3, STAGE-3, ALIVE-3, JUICE-3, QUESTION-3 (S1), STORY-3 — RC-gating
ATTACHED: reviews/assets/037-bottleneck-probe.html (honest-cinema taste probe, reviewer lane)
```

*End of review. No product files modified. Committed as review-lane files only, keeping Codex's
uncommitted working tree untouched.*
