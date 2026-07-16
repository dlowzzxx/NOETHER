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

```text
WALKED:   / , /mission , /orbit on the live local slice (f0b419a + working tree), after the
          OWNER's independent walk
COUNTED:  ~30 first-state elements on /mission (opens PAUSED); 4 pre-populated metric tiles +
          ~20 controls on /orbit before first action; bottle world = 1 object / 1 cause / staged
FILED:    TUTORIAL-3, STAGE-3, ALIVE-3, JUICE-3 — presentation-layer, RC-gating
```

*End of review. No product files modified. Committed as a single file to keep Codex's uncommitted
working tree untouched.*
