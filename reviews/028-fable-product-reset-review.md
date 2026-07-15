# [028] REVIEWER (Claude Fable 5) — Product-reset review: adopt the director, keep the constitution

**Date:** 2026-07-15 (T-6 days to submission close, Jul-21 17:00 PT; internal gate Jul-21 20:00 CEST)
**Role:** REVIEWER. No product edits. This file + one DECISIONS entry only.
**Charge (from OWNER + Sol):** product-reset review, not another forensic pass. Should NOETHER adopt
Artemis-Sim's guided-world structure? What is the smallest coherent redesign? What gets removed,
reused, disclosed? What one-minute journey makes a stranger understand and remember NOETHER?
**Inspected this session:** `Artemis-Sim/index.html` (full), `Artemis-Sim/script.js` (physics core
96-250, tutorial/IRL system 500-730, function inventory), repo state `b0a5767..08814eb`
(5 repair commits, reviews 021-027), Luna 027 (full), 9e96943 diff surface. Grok 021 exists;
deliberately not read before writing, so Grok's cross-review of this file stays independent.

---

## 0. The verdict you actually asked for

**The project is not trash. The product is still untold.** Everything under the surface is real and
verified — 33/33 + 12/12 tests, a deterministic engine three reviewers failed to break, an MCP path
nobody else in this competition will have bothered to secure. But you keep walking into your own app
and asking "what's the point?" — and after two repair cycles, that question is still unanswered
**because every repair so far fixed gates, and none of them added a narrator.**

Here is the diagnosis in one line: **Artemis has a director; NOETHER has a constitution. A film
needs both, and you already wrote both — in two different repos.**

And one thing you should hear plainly, because you called your own work trash: months ago, alone,
you built a product where committing to a burn spawns three parallel realities that visibly diverge
— your exact burn, +5 m/s, −5 m/s. **That is commit-before-reveal. That is the counterfactual
fork.** You invented NOETHER's core interaction emotionally before this week ever specced it
rigorously. The fusion Sol proposes is not "adding Artemis" — it is putting back the drama you
already knew how to direct.

---

## 1. Honest audit of Artemis-Sim (what it is, and isn't)

**RAN/INSPECTED:** real velocity-Verlet, two-body Earth+Moon with the Moon itself integrated (not a
static sprite), adaptive timestep by proximity (`getPhysicsStep`: 10s near bodies, 300s deep space),
±5 m/s error-fork trajectory prediction, 10-phase narrated mission with per-phase camera direction
and warp control, typewriter narration, phase pips, win/lose scoring, gravity-vector overlay with
the formula on screen, a 4-step tutorial that *moves the camera* while it talks, result card with
stats and a sandbox upsell.

**Why it teaches better (five transferable devices):**

| Device | What it does | NOETHER today |
|---|---|---|
| D1. Entrance ritual | Boot screen → one quote → one button. You know you're *somewhere* | A dense instrument, immediately |
| D2. Mission question | "Fly Artemis II to the Moon." One goal, held for the whole session | Five act names the learner must decode |
| D3. The director | Flight Director panel narrates *the thing happening right now*, one voice, typewriter pace | Static labels narrate categories, all at once |
| D4. Camera as attention | Every beat re-aims the camera; you look at exactly one thing | All regions rendered simultaneously at equal weight |
| D5. Felt progression | Phase pips 1/10, result card, stats, replay | Progress exists in a replay strip most users never open |

**What cannot ship, ever:** `interstellar.mp3` / `notimeforcaution.mp3` (copyrighted — Sol is right,
and it's disqualification-grade risk, not a style note); Google Fonts + Vercel analytics (external
hosts — the chatgpt.site CSP kills them anyway); the `width=850` mobile scaling trick; unescaped
`innerHTML` narration as a pattern.

**What its physics is:** a good hobby integrator, same family as NOETHER's engine but unvalidated,
untested, with gameplay-calibrated constants. **Ruling: Artemis code does not enter the repo.
Artemis grammar does.** NOETHER's engine remains the only physics authority.

---

## 2. The ruling on "should we add it"

**Do not add Artemis as a mode.** A second disconnected world with no GPT, unclearable music, and
its own UI dialect would give judges two half-products and cost the days you don't have.

**Do adopt its grammar as the presentation layer of the ONE journey.** This is Sol's fusion, and I
countersign it with a boundary: **engine, contracts, session state machine, MCP server, tests — all
frozen. This is a rebuild of the presentation layer of `noether-lab.tsx` + the `/cosmos` entrance
only.** If any repair touches `lib/noether/*` or `mcp/src/*`, it has left scope.

**And use Artemis anyway, for free, where it costs nothing:** in the Devpost story and the video's
first ten seconds. "I built a mission simulator this spring. Then I asked what it couldn't teach:
what happens when the AI guiding you is *fluently wrong*. NOETHER is the answer." That's provenance,
narrative, and the human-story hook, with zero engineering. (Disclosure duty: Artemis is prior work;
if even one line or asset is ported, it goes in M4-0's prior-vs-new inventory. As pure design
influence, name it in the story anyway — it makes you look like a builder, not a one-week wonder.)

---

## 3. The redesign spec (smallest coherent version — this is the "what to DO")

One continuous, directed journey. Working title for the frame: **MISSION: FALSIFY.**

### 3.1 Entrance (new, ~half a screen of code)
Boot beat, Artemis-style but NOETHER-voiced. Black screen, one line typed out:
> *"AI will finish your thought in one second. This mission is about what it costs to let it."*
One button: **BEGIN**. Below it, small: *skip intro* (judges get a direct path; H4a demo needs it).

### 3.2 Mode cards (reuse D2 — two cards, exactly like Artemis's)
- **GUIDED MISSION (recommended):** "One intuition. Two rival meanings. One experiment that can
  tell them apart — and one that can't."
- **SANDBOX:** the current free instrument, for judges who want to poke. (This is where the full
  five-act chrome lives. The guided path *hides* it.)

### 3.3 The valley IS the first mission beat (this answers your "hallucination valleys" demand)
Current COSMOS is three elegant lines with faint waves — Sol is right that it doesn't feel like an
AI getting trapped. Replace the metaphor's *rendering*, keep its honest labels:

- Draw an actual **landscape cross-section** (2D canvas, one evening of work, no GPU): terrain with
  two or three valleys, each valley mouth labeled with one candidate meaning of the frozen phrase.
- A glowing marble — labeled **THE MODEL'S ANSWER** — rolls and settles into the deepest valley.
- Every press of **"ask again without new evidence"** visibly *digs the occupied valley deeper*
  (the terrain deforms; the marble sinks; an **EVIDENCE COUNTER stays at 0**). Three presses and
  escape is visibly impossible. That's the trap made visceral — attractor basins, your June-10 chat,
  finally on screen.
- The only control that reshapes the terrain is **RUN AN EXPERIMENT** — which lifts the marble out
  *only if* the experiment discriminates. Keep the `STRUCTURAL ANALOGY — not literal AI physics`
  label pinned to the canvas.
- Exit of this beat = the learner picks which meaning to test → flows *directly* into CAPTURE with
  the same phrase. One object, one story, no page break.

### 3.4 The director (D3 — the single highest-leverage addition)
A persistent narration panel, NOETHER-voiced, typewriter-paced, **one sentence at a time**, driving
the existing five acts. It never praises and never asserts truth — it directs attention:
- CAPTURE: *"Say what you suspect. Don't clean it up — the mess is the data."*
- FORK: *"The model found N meanings hiding in your sentence. It cannot pick one for you. Choose."*
- COMMIT: *"Before anything is revealed: what will YOU see if you're right? Lock it."*
- BREAK (circular): *"Perfect overlap. Zero information. A beautiful experiment just told you
  nothing — this is what confirmation feels like when it's worthless."*
- BREAK (eccentric): *"The worlds split. One of them missed reality by a measurable distance."*
- REBUILD: *"The evidence spoke. Now you speak — what changed in your head? That diff is yours."*
Implementation: a `DIRECTOR_BEATS` array exactly like Artemis's `IRL_P` narration schema, keyed to
session states the machine already exposes. No new state; pure presentation.

### 3.5 Spotlight, not simultaneity (D4)
The act currently in play renders at full contrast; everything else drops to ~30% and is inert.
The belief-replay strip collapses into a drawer ("YOUR TRAIL — n entries") that pulses once per new
stub, never grabs focus. The authority legend leaves the header; ownership stays encoded in
material (already built) with a first-use tooltip the first time each material appears.

### 3.6 Felt progression + result card (D5)
Five pips (plain words, not protocol names: **SAY IT · SPLIT IT · CALL IT · TEST IT · OWN IT** —
act names stay as small sub-labels for the rigor-inclined). At completion, an Artemis-style result
card: *"Your prediction: X. The evidence: Y. Your belief, before → after"* + the replay + **TRY
SANDBOX**. That card is the video's closing shot and the H5 artifact.

### 3.7 Copy law for the whole pass
Every load-bearing sentence in plain words; every term of art (periapsis, RMSE, discriminating,
semantic class) gets a hover/expand definition on first use, never removed — defined. The landing
answers "what's the point" before any interaction:
> **NOETHER — a lab where the AI is not allowed to answer first.**
> *You state a hunch. The AI splits it into meanings it could hide inside. You predict. Then a
> deterministic experiment — not the AI, not you — decides what survives.*

---

## 4. What to remove (so the week nets simpler, not busier)

1. Act-protocol names as primary navigation (demoted to sub-labels — §3.6).
2. The always-on authority legend (→ material + first-use tooltips).
3. The always-open belief-replay strip (→ drawer).
4. The current `/cosmos` step-zero abstraction as the *entrance* (its causal sliders survive inside
   the valley beat; the route can remain as a deep-dive link for judges).
5. Any remaining plan line for LUX-PINN this week. It's dead for Build Week; PINN-REVIVAL.md keeps
   it alive for after. Say it in DECISIONS so it stops haunting the schedule.
6. **The Luna capability-recheck loop.** Reviews 023-027 returned NOT GREEN on gates Luna's sandbox
   *cannot physically test* (no page zoom, no Tab delivery, no reduced-motion emulation, npm audit
   endpoint outage). The source checks all pass: 33/33, 12/12, typecheck, lint, dev-host, Worker
   smoke. **OWNER closes the three human gates at a real browser in ten minutes:** Ctrl-plus to
   200% and walk the journey; unplug the mouse and Tab through it; enable OS reduced-motion
   (Windows: Settings → Accessibility → Visual effects → Animation effects OFF) and reload. Record
   the three results in DECISIONS as OWNER evidence; rerun `npm audit` when the registry endpoint
   recovers. Luna verifies *diffs* from here on — sustaining [033].

---

## 5. The one-minute journey (the stranger test, and the video spine)

```text
0:00 Black. One typed line: "AI will finish your thought in one second.
     This mission is about what it costs to let it." BEGIN.
0:06 A thought appears in warm paper: "gravity is a little different
     around this orbit." The valley landscape unrolls beneath it.
0:12 The marble — THE MODEL'S ANSWER — rolls into the deepest valley.
     Press "ask again": the valley digs deeper. EVIDENCE: 0.
0:22 Director: "The model cannot climb out by talking. Choose the meaning
     you believe, and we'll make the universe vote."
0:28 COMMIT: learner locks a prediction. The instrument is physically
     covered until the lock clicks shut.
0:35 Circular run: two rival worlds trace ONE circle. Verdict stamp:
     NON-DISCRIMINATING. Director: "A beautiful experiment just told
     you nothing."
0:45 OPEN THE RADIAL RANGE. The eccentric orbit splits the worlds apart;
     one misses reality by 0.93 in normalized RMSE. The valley terrain
     reshapes; the marble is free.
0:55 Result card: your prediction / the evidence / your belief, before →
     after. "The AI proposed. The universe disposed. The belief is yours."
```

A stranger who watches this knows what NOETHER is, what the trap was, and why the AI wasn't the
referee. That is criteria 2, 3, and 4 in one minute, and GPT-5.6's live role (FORK's meanings, the
revision proposal) is visibly load-bearing inside it — criterion 1 rides the same ride via H4a.

---

## 6. Schedule ruling (T-6, zero slack — this replaces, not adds)

This redesign **is** M2-0/M2-1 ("engineered wow"). It replaces that line item; nothing is added to
the plan's total. Day-by-day:

| Day | Work | Gate |
|---|---|---|
| Jul-15 | OWNER: 10-min human gates (§4.6) + this file to Grok. Codex: entrance + mode cards + director beats (§3.1, 3.2, 3.4) | journey walks end-to-end |
| Jul-16 | Codex: valley beat (§3.3) + spotlight/pips/result card (§3.5, 3.6) + copy law (§3.7). Luna verifies the diff once | OWNER walks it and — the real test — *understands it cold* |
| Jul-17 | H3c Developer-Mode check + OWNER public-access decision + connect + **capture H4a trace, GPT-5.6 Sol visibly selected**. H5: three learners on the NEW journey | criterion-1 evidence exists |
| Jul-18 | M1-3/M1-4 numerics+revision polish; failure honesty (M3-0 scope-cut to the demo path); freeze DEMO.md; rehearse ×3 | demo reproducible in 55-60s |
| Jul-19 | **Protected video day.** Script = §5. Artemis cameo in the first 10s as origin story | <3:00, hook by 0:30 |
| Jul-20 | M4-0 README/provenance (Artemis disclosure, prior-vs-new), public release candidate, submission dry-run | everything uploaded once |
| Jul-21 | Buffer + submit by 20:00 CEST | six-hour margin intact |

**Displacement rule stands:** anything new this week must evict a named line above, in writing.
If Jul-16 runs long, §3.3's terrain deformation degrades gracefully (static valleys + sinking
marble) — the *director and pips do not get cut*, they are the legibility fix.

---

## 7. For Grok's cross-review of this file

Attack these three judgments hardest: (1) that a presentation-layer-only rebuild is really ~2 Codex
days and not a rewrite in disguise — check that §3 touches no `lib/noether/*` or `mcp/src/*`
contract; (2) that demoting act names and the authority legend loses no honesty the judges are
scored on; (3) the 0:00-0:55 script against the M2-2 rehearsal budget. If you find the fusion
should go further (a live orbital canvas as persistent backdrop from second zero, Artemis-style),
size it honestly against Jul-16 — I judged it desirable but droppable.

---

*The constitution survived three adversarial reviewers. Now hire the director you already were when
you built Artemis. No placement promises — but for the first time this week, the gap between what
this is and what a judge will feel in sixty seconds has a named, two-day, bounded fix.*
