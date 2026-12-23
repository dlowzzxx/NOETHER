# [043] THE FINAL ROAD — elite orchestration for the last three build days

**Date:** 2026-07-17/18 night boundary (T-3.5). **Authority:** OWNER, tonight, verbatim: "youll
act as an orchestrator for the next fixes that CODEX will implement.. an ELITE orchestrator" +
"ORCHESTRATE. PAVE THE ROAD." Scope unchanged: **sequencing, acceptance criteria, probes.**
CORE-CODEX-01 implements. DECISIONS arbitrates. Note recorded honestly: Sol wrote earlier
tonight "you don't need another orchestration cycle right now" — the OWNER then ordered one.
OWNER order wins; no ill will is implied, and §1 adopts most of Sol's own directive.
**Deadline math:** RC freeze Jul-20 12:00 CEST · video Jul-20 18:00 → Jul-21 18:00 · submit
Jul-21 20:00 CEST. Roughly 2.5 build days remain.

---

## 0. The regression vow (OWNER: "i dont want you to say afterwards 'oh i did bad'")

Last cycle the OWNER found frozen animations, a case file that didn't auto-play, and a Mirror
he couldn't use — *after* deployment. That class of discovery is now structurally impossible to
ship, because **nothing reaches the OWNER's hands until it passes two machine gates plus Luna**:

**GATE M — MOTION.** Every scene/room must visibly change within 1.5 s of appearing, unforced.
Runnable check (Luna, on every route and scene, headless-safe):
```js
// paint twice 700ms apart, hash pixels — hashes MUST differ on any scene claiming animation
const h=(c)=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
let x=0;for(let i=0;i<d.length;i+=97)x=(x*31+d[i])>>>0;return x};
const c=document.querySelector('canvas');const a=h(c);
await new Promise(r=>setTimeout(r,700));const b=h(c);
({animates:a!==b})
```
Corollary fixed tonight in probe 043 and binding on all ports: **hidden-tab/RAF-throttled
environments must not brick first paint or bake** (guard `innerWidth||fallback`, provide a
synchronous still path). The 042 port froze precisely because idle logic was ported without
its wake logic.

**GATE L — LEGIBILITY** (from [067], unchanged): clickable ≥16px, primary verb ≥20px,
contrast ≥4.5:1 — the [040] §1 console snippet, `under16: 0` on every route.

**GATE O — OWNER.** Only after M+L+tests are green does the OWNER touch it, and his checks are
scripted: play with zero briefing, then (1) retell June in one sentence, (2) state one receipt
in his own words, (3) name what any room is *for*. Failing GATE O reopens the item — it does
not generate a new room.

## 1. Adjudication of CORE-CODEX-01's directive (the MCP-trace S0 — Sol is right)

Sol's finding stands and is filed: the hosted trace **proved compliance and delivered no
learner value** (1:43 for interpretations vanilla ChatGPT could write, ending in
"unsupported"). Adjudication of its five proposals:

1. **Two named surfaces — ACCEPTED.** Website = **LEARN THE METHOD** (the four-act course).
   ChatGPT app = **APPLY IT — the Question Lab**. Both surfaces state this split on their face:
   the site's hero says "Learn the method here. Apply it to any question in the Question Lab
   (ChatGPT app)"; the MCP instructions say the inverse. This closes the design-coherence hole
   in the rubric (§2).
2. **Demote/relabel the website question box — ACCEPTED, additive form.** The box leaves the
   hero position and gets the honest label "keyword doors — for real AI on your question, open
   the Question Lab." Nothing is deleted ([055] law). The keyword matcher keeps working
   offline; it stops impersonating the product's AI promise.
3. **`design_learning_probe` tool + the NEVER-DEAD-END LAW — ACCEPTED, this is W4's core.**
   Every selected branch ends in exactly one of: (a) a supported playable world, or (b) a
   bounded Learning Probe: what to change · what to hold fixed · what to measure · two
   separating outcomes · what the probe cannot establish · prediction-before-reveal ·
   reflection line. "Unsupported" may appear only as a *label on a limitation inside a probe*,
   never as the final screen. Sol's Prefix Fork Lab exemplar is pre-approved content.
   **AC:** ten diverse questions (owner writes five, I wrote five below) all end in (a) or (b):
   moon-fall · bottle · "why is the sky dark at night" · "do heavier things fall faster" ·
   "could an LLM's hallucination be a compression effect" — zero dead ends, each ≤3 turns to
   an activity.
4. **Apps SDK visual components in-chat — TIMEBOXED, not load-bearing.** One slot (Jul-18
   afternoon, ≤4h): branch cards + one-tap choice + prediction gate as an Apps SDK component.
   If the timebox bursts, the locked fallback ships: numbered branches + single-line choice
   protocol + the site's Question Lab explainer page with a real screenshotted trace in
   EVIDENCE. The rubric rewards a working loop over a half-working widget.
5. **THE BOUNDARY — ACCEPTED as W5,** with Sol's interactive ending ("you are the encoder:
   choose what crosses; reconstruct from the boundary alone") — that ending is what makes it a
   lesson instead of a lecture. Content per [042] §8 (AdS/CFT honest, M-theory cameo honest,
   "labels straight" discipline).

## 2. What it takes to WIN (the OWNER's question, answered against the actual rubric)

Judging (RULES.md, recorded in [008]): (1) **Technological Implementation — depth of GPT-5.6
use — first tie-breaker**; (2) Design — complete, coherent experience; (3) Potential Impact —
credible real problem; (4) Quality of Idea. ~20,000 entrants. The judge's real exposure is the
**3-minute video first**, product second, repo third.

Cold ranking of NOETHER *tonight*: criterion 4 top-percentile; criterion 1 **paradox** — deep
engineering (MCP, preregistered PINN, receipts) but the *visible* GPT-5.6 moment is a 1:43
trace that ends in "unsupported"; criterion 2 much improved, still two products taped
together; criterion 3 asserted, not yet human-evidenced.

**Therefore the win-order is exactly this, and nothing else jumps it:**
1. **W4 — make the AI loop worth filming** (Question Lab + never-dead-end + two-surface
   naming). Fixes criterion 1, the tie-breaker.
2. **W5 — make it unforgettable** (THE REAL LENS port + BOUNDARY). Fixes criterion 2's
   "would a judge screenshot this?" and feeds the video's beauty shots.
3. **W6 — make it evidenced** (H5 naive learners on record, receipts retold on camera, June
   case, PINN result). Fixes criterion 3 with humans, not adjectives.
4. **The video executes the same order:** cold-open THE REAL LENS (0:00–0:20) → Erin + June
   story (0:20–0:50) → course in four beats with receipts (0:50–1:50) → live Question Lab
   trace reaching a Learning Probe (1:50–2:35) → thesis + "harder to fool" (2:35–3:00).

## 3. THE REAL LENS — delivered tonight, verified, ready to port (OWNER's Gargantua order)

`reviews/assets/043-gargantua-probe.html` — a real **Schwarzschild ray tracer**: every pixel
is an integrated null geodesic (the exact `d²u/dφ² + u = 3Mu²` Cartesian form verified in
[042]), thin disk r>6M (ISCO), per-pixel Doppler `δ` from the exact local circular speed
`β=√(M/(r−2M))` (0.5c at ISCO), gravitational redshift, `g⁴` beaming, blackbody ramp,
Kepler-differential-rotation streaming disk, procedurally lensed star sky, three camera
tilts, exposure control, and a bake progress bar that narrates the honesty: "TRACING 189,000
GEODESICS." Interstellar's Gargantua was rendered by the same method class (geodesic ray
tracing); ours is the non-spinning exact case and says so on screen.

**Verification (RAN in-pane tonight):**
| Check | Result |
|---|---|
| Shadow radius in the rendered image vs theory `b_crit=√27 M` projected | **100.5 px vs 101.3 px — −0.76%** (the shadow is emergent, not painted) |
| Beaming asymmetry (approaching/receding mean intensity) | **5.41×**, correct side |
| Lensed far-side halo above the hole (the Interstellar signature) | **1,827 px** of disk-type hits directly above the shadow |
| Ray census at 581×326 | 25,688 captured · 83,828 sky · 79,890 disk |
| Animates (frame hashes at t=0/2.5s/5s) / deterministic (t=0 repeats) | **true / true** |
| Bake wall-clock (throttled hidden pane) | 12.8 s — with visible progress; faster in a real tab |

**Port order (W5.1):** becomes the finale of the black-hole lesson — "THE REAL THING" — after
the six taught scenes. Port constraints, all mandatory: chunked/worker bake with the progress
line (the bake **is** part of the lesson: "no shader fake — watch it solve"), honesty labels
verbatim, `?still` + reduced-motion path, hidden-tab guard (§0), tilt presets, 256 KiB budget
respected (the probe is one file, zero deps — measure before adding). GATE M applies: the disk
must stream on arrival.

## 4. The waves

**W4 — THE LOOP (Jul-18, S0, uncuttable).**
- W4.1 `design_learning_probe` tool + never-dead-end law (§1.3) with the 10-question AC.
- W4.2 Two-surface naming on both faces (§1.1) + question-box relabel/demote (§1.2).
- W4.3 MCP instructions v0.3.1: after mapping, the model *must* end with either PLAY THIS
  (supported) or a designed probe — mirror of the product law.
- W4.4 Regression sweep behind GATE M+L on: all six black-hole scenes, case auto-play (11s
  beat), Mirror 3-step, keyhole auto-start → cannonball handoff. (Sol reports these fixed in
  f70b5e6 — the gates are how "fixed" becomes "verified.")
- W4.5 OWNER records one exemplar Question Lab trace end-to-end (this is also the H4a
  evidence; **H4-DECISION-3 is due Jul-19 EOD** and this satisfies it if the trace lands).

**W5 — THE SPECTACLE (Jul-18 night → Jul-19).** Order inside the wave is fixed:
- W5.1 THE REAL LENS port (§3) — the OWNER's explicit ask tonight.
- W5.2 Apps SDK widget timebox (§1.4).
- W5.3 THE BOUNDARY (§1.5) — only after 5.1 lands; if Jul-19 ends before it starts, it goes
  to PARKING with the honor it deserves.

**W6 — THE EVIDENCE (Jul-19 → RC Jul-20 12:00).**
- W6.1 H5: **two or three naive learners** run the course on camera-capturable record; pass =
  each retells June or one receipt unprompted. (OWNER recruits — this has been open since
  [050] and is now the scarcest resource on the board.)
- W6.2 EVIDENCE room binds: PINN sealed result, June audit, the recorded trace, H5 notes.
- W6.3 RC freeze discipline; then the video owns the machine.

**Cut line:** W4 never cuts. W5 cuts bottom-up (BOUNDARY → widget → **the LENS port cuts
last**). W6.1 outranks all of W5 if a body is available — a judge believes one real learner
over any animation. Time pressure speaks only through this paragraph ([039] refusal classes
unchanged).

## 5. Owner lane (nobody else can)

1. Answer the **bottle** one-liner (still open from [068]).
2. Paste or commit **Grok's 041** — the slot from [042] §0 is still empty.
3. Recruit the **H5 learners** for Jul-19 — the board's scarcest resource.
4. Record the exemplar trace (W4.5) — it is simultaneously your H4a evidence.
5. Touch each build only after Sol posts "GATES M+L GREEN" — that's the vow in §0 working.

## 6. Honesty clauses (unchanged, restated because enthusiasm is high)

No one promises the OWNER satisfaction or a win; §2 is a model of judges, not a forecast.
Probes are disposable prototypes; production must meet-or-beat with tests. Every spectacle
keeps its labels (Schwarzschild ≠ Kerr; derived ≠ observed; heuristic ≠ mechanism; staged ≠
measured). The additive law holds — tonight's work adds files and demotes nothing except by
relabel. The OWNER's hands remain the only satisfaction detector, and GATE O now says so in
procedure rather than apology.

*— Fable, T-3.5. Files: reviews/043-fable-final-road.md,
reviews/assets/043-gargantua-probe.html.*
