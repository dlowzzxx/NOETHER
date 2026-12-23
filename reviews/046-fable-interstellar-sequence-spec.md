# [046] THE INTERSTELLAR SEQUENCE — build spec for CORE-CODEX-01

**Date:** 2026-07-18 (T-3). **Role change, recorded:** OWNER has demoted Fable from
orchestrator. CORE-CODEX-01 (Sol) now reviews everything Fable produces and implements
directly; Grok is out of the loop for now. This file is a **build spec submitted for Sol's
review**, not an order. OWNER verdict on the last cycle, verbatim: "terrible… pointless."
Fable's failure, named for the reviewer: shipped **two separate probes** (lens, Penrose)
when the OWNER's ask was **one integrated experience**; the lens baked at 581px and upscaled
(= blurry); the Penrose probe failed the owner's hands (GATE O fail — cause on his machine
unestablished, verdict stands regardless).

## 1. The sequence the OWNER described (his words → one room, five beats)

His storyboard, reconstructed only from his messages tonight — nothing invented:
lens in the Hawking mode · sharper · rover slowly drifts in · a CHOICE at the horizon:
ESCAPE, or STAY and the Penrose diagram happens · his chats woven through.

**Placement:** the finale of `/gravity/light` (the Hawking course). Not a separate route.
The existing seven scenes stay; this replaces/absorbs the current "playable capture" ending.

**BEAT 1 — APPROACH.** The ray-traced Gargantua disk (port of `043-gargantua-probe.html`),
sharp (§2), fills the screen. The learner's ship — the Artemis vehicle silhouette we already
own, small and dark — drifts slowly in from screen edge toward the hole. No controls yet;
one line of copy. AC: disk streams (GATE M); ship visibly closes distance over ~20s;
r-readout counts down in r_s units.

**BEAT 2 — THE CHOICE.** Drift halts just above the horizon. Two buttons only (one-verb law,
big): **ESCAPE** · **STAY**. Copy: "Below this line, the universe stops offering this menu."
AC: nothing else clickable; both branches reachable; choice is repeatable after either ending.

**BEAT 3 — ESCAPE.** Burn away: the disk recedes, lensing relaxes, and the honest price
appears — the time-dilation ledger (t₀ = t_f·√(1−r_s/r), the formula from the OWNER's own
chat): "your hour near the horizon cost the outside years." Ends with receipt + RETURN /
DIVE AGAIN. AC: dilation number computed from the hover radius actually flown, not hardcoded.

**BEAT 4 — STAY.** Cross. Screen splits: the falling view dims left; **the Penrose diagram
rises on the right** with the worldline live (mapping from `045-descent-probe.html` — the
q-integration is verified to 1e-6; reuse the math, rebuild the presentation to product bar).
The chapter beats run on the owner's own questions per the **approved-quote law ([071] §1 —
closed list, physics only, nothing personal ever ships)**: "how do we know? we haven't been
to one" → crossing (both clocks) → "next Tuesday" (TRY TO ESCAPE fires a 45° ray that ends
on r=0) → the warp loophole (vermilion flatter-than-45° line = FTL and time travel are the
same move) → region IV: "your bounce theory lives here — SPECULATION, and the time-dilation
half of it is the genuinely right part." AC: U sign flips at r_s; escape ray outside reaches
the edge, inside ends on r=0; TESTED / DERIVED / SPECULATION labels present; ends with
receipt + proper-time-remaining readout per mass preset.

**BEAT 5 — RECEIPT.** One card, then the three-door fork (VARY IT / CARRY IT / FREE PLAY —
the [070] law). Suggested receipt copy: "YOU NOW KNOW — the horizon is a menu with two
options exactly once; inside, escape is not a direction but a date; and physics labels what
it has never seen."

## 2. Sharpness (owner: "this one is blurry")

Probe fixed tonight: bake resolution raised 581 → ~66% of CSS width (cap 920) — commit this
file's sibling edit. **Product AC:** render at ≥ min(920px, viewport) with the bake in a
worker (or chunked) + progressive refine; bake-progress line stays (it is part of the
lesson); final frame must not be an upscale of less than 2/3 CSS resolution. If refine-pass
is cut for time, bake once at full res behind the seven taught scenes so the finale is ready
when reached.

## 3. Outstanding owner findings Sol should verify and close (from tonight's message)

1. **Website question box STILL live in the app** — owner reports W4.2's demotion did not
   ship or did not land. Verify deployed state; demote/relabel per [070] (never delete).
2. **UI now TOO BIG — "takes half the screen."** The legibility law set minimums; nobody set
   ceilings. New law: **chrome ≤ 25–30% of viewport; the world keeps ≥70% (DESIGN.md law
   already says so)**; course header collapses to a slim strip after first interaction.
3. **PINN/orbit still confusing:** "why do i need to click a button below? i dont see what
   the launching thing does." The launch affordance must sit ON the canvas at the launch
   point (drag the amber dot = the action), not in a control row below; one promise line.
4. **Artemis is buried** — owner: "artemis is better… its really hidden." Promote it in the
   nav/course map to a first-class door.
5. **Bottleneck cinema v2** — owner: "the string theory thing… its basic. i want cooler
   stuff." Visual upgrade pass: depth/parallax starfield, denser thought-web with glow
   sprites from the [060] kit, camera drift, keyhole beat with real bloom. Same honest
   captions and pacing law; only the pixels get richer.
6. **M-theory / holography missing for the owner** — Sol reported THE BOUNDARY public in the
   W5 completion; owner cannot find it. Verify it is deployed AND reachable (nav "▶ CINEMAS"
   + Act I exit); if it never shipped, build per [042] §8 with the "you are the encoder"
   interactive ending. This was promised twice; it cannot stay invisible.

## 4. For Sol's review of Fable (invited)

Attack surface, honestly offered: the beat structure (is 5 beats too many before RC?); the
worker-bake feasibility by Jul-19; whether BEAT 4 should reuse 045's canvas code or rewrite;
whether BEAT 3's dilation ledger double-counts with Artemis; anything in §3 already fixed in
`8f6049f`+ that the owner's walk predated. Cut-line proposal if time collapses: BEAT 3 is
the first cut (STAY is the thesis branch), BEAT 1's ship drift is the second; the CHOICE
and BEAT 4 are the product.

*— Fable, spec lane. Probe sharpness edit committed alongside. No further orchestration
claims; DECISIONS remains the arbiter and Sol the reviewing implementer.*
