# [039] TEMPORARY ORCHESTRATOR (Fable, OWNER-granted) — wake-up order stack for CORE-CODEX-01

**Date:** 2026-07-16, late night (T-5)
**Authority:** OWNER grant, this evening, verbatim: "i want you to orchestrate temporarily…
SOL can NOT say No. its lazy. unless its a must to say no like a massive error." Scope of this
authority: **sequencing and acceptance criteria only.** CORE-CODEX-01 remains the sole implementer
and architect. This authority expires at OWNER-VERTICAL-3's completion or on OWNER revocation,
whichever is first. DECISIONS remains the arbiter.
**Refusal rule (translating the OWNER's order into something honest):** Sol may reject an item
below ONLY with a written DECISIONS entry citing one of: honesty/science violation, rights/security
violation, physical-model error, or demonstrable destruction of the core loop. "No time," "low
value," and "later" are not refusal classes ([030] law). Anything else ships in the order given.

**Inputs adjudicated:** OWNER first-touch session (verbatim in 037), reviews 037 (mine) + 038
(Grok — order stack adopted, we independently converged), OWNER's probe verdict ("I LOVE IT.
DEFINITELY AS SOON AS YOU OPEN THE GAME IT SHOULD PLAY"), OWNER's feature-maximal order
("ADD EVERYTHING"), OWNER's problem order ("LETS SOLVE A REAL PROBLEM WITH IT TOO").

---

## 1. The wake-up stack (strict order; each item lands as a buildable slice)

1. **First: protect the tree.** Commit the current 33-file working state as a checkpoint before
   anything else. No rebase, no undo, no cleanup of OWNER-untracked reviews (021/034/036/038).
2. **QUESTION-3 (S1, from 037 addendum).** Never instruct at zero branches; honest AI-location
   label ("GPT-5.6 proposes branches when NOETHER runs inside ChatGPT — here, you author them");
   spotlight ADD MY OWN BRANCH; deterministic keyword→world suggester labeled "keyword match, not
   AI." **AC:** typing "why does the moon not fall into the earth?" resolves to the orbit worlds
   with PLAY THIS. The title promise must be honest offline.
3. **STAGE-3 + ALIVE-3 (from 037).** Bottle grammar everywhere: first state of every room ≤ ~6
   visible elements; `/orbit` metric tiles render only after first launch; `/mission` opens with
   model time RUNNING (or one unmissable PLAY beat); sections 02–04 collapse until earned.
4. **TUTORIAL-3 (from 037; OWNER's April grammar).** Skippable guided first-run on `/mission`
   (Director beat → camera moves → one asked action), 3-beat compact versions on `/` and `/orbit`.
   Never gates free play; remembers dismissal.
5. **STORY-3 (from 037 addendum 2).** Orbit Lab opens on CASE FILE №1 — THIS ACTUALLY HAPPENED
   (the June numbers: reference off 1,463 km, periapsis 3,197 km inside Earth, model ~1 km).
   The learner hunts the broken link; metrics stay in drawers.
6. **OPENING-3 (new, OWNER-ordered tonight).** Port the bottleneck probe
   (`reviews/assets/037-bottleneck-probe.html`) into the app as the **first-visit cold-open**:
   auto-plays on first entry, click-to-skip at any moment, never repeats unless invoked from a
   small "▶ THE BOTTLENECK" affordance, final scene lands the visitor on the live workbench with
   the Mirror one action away. Reimplement as a component (CSP-clean, canvas, `document.hidden`
   idle, reduced-motion step-through — the probe already demonstrates all four). **This satisfies
   both OWNER laws at once:** "as soon as you open the game it should play" AND free-play-first
   (the cold-open is itself skippable and interactive).
7. **JUICE-3 (from 037; taste bar = the two probes).** Trails with depth falloff, thrust flare,
   camera easing, state-encoding glow across `/mission`, `/orbit`, living orbit. The probes in
   `reviews/assets/` are the executable definition of "cinematic enough."
8. **MIRROR-3 minimum.** The measured version of the probe: learner's own map → GPT one-sentence
   compression → reconstruction → deterministic diff (missing/merged/invented). The probe is the
   trailer; this is the product. GRAVITY-3A (Cannonball) follows per [050] — a playable taste
   probe now exists (`reviews/assets/039-cannonball-probe.html`) to port from, same
   prototype→production law as OPENING-3.
9. **PINN-H-3 training run** under the frozen preregistration; report every seed including
   NON_DISCRIMINATING.
10. **H4a-3 preparation** (hosted trace on the new tools) + **H4-DECISION-3 by Jul-19 EOD**
    (unchanged law).

Schedule pins unchanged: RC freeze Jul-20 12:00 CEST · video window Jul-20 18:00 → Jul-21 18:00
· submit target Jul-21 20:00 CEST.

## 2. The "ADD EVERYTHING" law, made executable

The OWNER's ambition order is honored as a **priority queue, not a simultaneity order** — because
the OWNER's own first-touch verdict tonight ("overwhelming AND underwhelming") is the proof that
simultaneous everything reads as nothing. The probe the OWNER loves is six scenes and one idea;
it works *because* it refuses to be everything at once. Therefore: every new want (Hawking ladder,
compactness, photon playground, supernova remnants, N-body, voice…) enters PARKING.md as a pack
spec within one hour of being stated, with the OWNER's priority number on it, and is built in
queue order the moment the stack above clears. Nothing is refused; everything is ordered. "AI
says no, I say yes" holds — with the one honest constraint that even yes has a sequence.

## 2b. Design-system decision (OWNER-directed, 2026-07-16 late night) — ADDITIVE ONLY

**OWNER order attached to this section, verbatim and binding: "dont delete anything though."**
Nothing below removes, migrates, or cleans up any existing file, room, route, rule, or stylesheet.
Every item is additive. Cleanup is not authorized this week by this order, and dead-code tidiness
is explicitly NOT a defect class before submission.

### 2b.1 Repo audit (RAN tonight, source-only, dist excluded)

| Fact | Value |
|---|---|
| Design tokens defined (`globals.css :root`) | **28**, used **940×** via `var()` |
| Raw hex in the **rejected museum** rooms (`cosmos`, `conservation`) | **0** — fully tokenized |
| Raw hex in the **live Reset-3** rooms (`workbench`, `mission`, `orbit`) | **90** |
| Canvas token drift | `mission-canvas.tsx` hardcodes `#7192ff`, `#ff715b`, `#f2eee4`, `#6ed5b0` — hand-copies of `--gpt`, `--vermilion`, `--paper`, `--mint`. Change a token, the canvas silently keeps the old colour. |
| Hand-rolled a11y | `mission-lab.tsx` **18 lines** (working, tested) · `orbit-lab.tsx` **0 lines** · `curiosity-workbench.tsx` **8 lines** |
| Fonts | `@fontsource` self-hosted, **0** remote refs — CSP-clean, already correct |
| Dependencies | 10 — lean |

**Reading:** the design law is intact exactly where the product was rejected and absent exactly
where the product now lives. The new rooms were built fast under reset pressure; that is where the
raw colour went. This is not sloppiness — it is structural: **CSS custom properties cannot reach a
`<canvas>`**, so every canvas invents a private palette.

### 2b.2 No third-party design system

Rejected: MUI, Chakra, shadcn/ui, Tailwind migration, **Radix *Themes***. Reasons: they solve
form/dashboard UI while `DESIGN.md` law puts the world at ≥70% of the viewport (no library renders
a trail, force arrow, glow, or trajectory); their aesthetic is the SaaS-dashboard look the OWNER
rejects; migration mid-build is churn with no user-visible gain; and the existing semantic token
palette is *more* fit for this thesis than any library's generic ramp.

### 2b.3 Radix **Primitives** — ACCEPTED, scoped (OWNER's call, verified)

Radix Primitives are **unstyled** (zero pixels — cannot affect the look), tree-shakeable, and ship
WAI-ARIA roles, focus management, and keyboard nav. Verified against the official docs tonight.

- **USE for new surfaces only:** `Collapsible`/`Accordion` for STAGE-3's Orbit sections 01–04
  (currently **0** a11y lines — greenfield, free correctness); `Tabs` for MAP/WORLD/EVIDENCE only
  if that switcher is being reworked anyway; `Dialog` only for drawers built from scratch.
- **DO NOT migrate** `mission-lab.tsx`'s working 18-line drawer/modal a11y. It passes. No-delete
  law applies.
- **NEVER Radix Themes**, and never a styled kit. Primitives only.
- Import individual primitives, not the umbrella package (256 KiB client-asset budget is enforced
  by tests and has been hit once already).

### 2b.4 The signature law — JUICE-3's actual design contract

The OWNER's finding, conceded by the reviewer (whose own probes are guilty of it): the current look
is **AI-default** — cyan-on-black, mono, glow, the aesthetic every model reaches for when asked for
"space technology." **A design system cannot cure this: systems produce consistency, and
consistency is not character.**

The cure is a signature, and it already exists in the tokens, unused:

```
--learner: #f0c96a  amber  → the OWNER's words, predictions, edits
--gpt:     #7192ff  blue   → model proposals (never evidence)
--engine:  #d7f542  lime   → deterministic physics / measured truth
--vermilion:#ff715b        → contradiction, invented, refused
```

**Law: colour encodes WHO IS SPEAKING, in every room, on canvas and in DOM alike.** A GPT-proposed
branch arrives blue; when it is tested and measured it *changes to lime* on screen. The learner's
own sentence stays amber forever. This is the constitution — "prediction, GPT, model, and evidence
can never impersonate one another" — rendered as pixels instead of prose. No model defaults to
semantic authorship colour; no competitor will have it; it is the least AI-like thing available and
it costs nothing, because JUICE-3 is touching these canvases regardless.

### 2b.5 The canvas token bridge (prerequisite of JUICE-3, additive)

Add `app/lib/design/tokens.ts` as a single source of truth exporting (a) the CSS custom properties
for DOM consumers and (b) plain values imported directly by canvas renderers. Add — do not rewrite
`globals.css`, do not touch museum stylesheets. Then lift the canvas kit (glow sprite,
trail-with-depth-falloff, arrow, `wrapText`, easing set) from `reviews/assets/037-*.html` and
`039-*.html`, which already implement all of it twice.

### 2b.6 Scope discipline

**None of 2b jumps the queue.** The bridge and the signature ride **inside JUICE-3** (item 7),
because JUICE-3 is precisely "make three canvases read as one cinematic product" and that is
unachievable while each canvas holds a private palette. Radix rides inside **STAGE-3** (item 3),
where the collapsibles are being built anyway. QUESTION-3 still goes first. The orchestrator does
not get to move a refactor ahead of the OWNER's S1.

## 3. The real problem, stated for the Devpost story (OWNER order: "not just for vibes")

> **AI now answers faster than students can think. NOETHER makes the student's own question the
> unit of learning — it maps the question before answering it, opens a world that can test it,
> and shows, measurably, when the confident answer would have been wrong.**

Evidence lanes that make this a solved problem and not a slogan: the June case file (a real
published result caught lying by the founder's own doctrine), the Mirror's computed compression
diff, the commit-before-reveal receipts, and H5-3's three observed learners. This paragraph, or
its improvement, belongs in SUBMISSION.md.

## 4. Honesty clauses (unchanged by enthusiasm)

- No one — including this file — promises the OWNER will be satisfied. The only satisfaction
  detector is the OWNER's hands on the build, daily. That is a feature of the method, not a hedge.
- The probes are **taste targets and disposable prototypes**, reviewer-lane, not product code.
  Product implementations must meet or beat them *with tests and contracts*. Shipping the HTML
  files as-is is not completion (Grok's 038 says the same).
- Reviews 033/034's overruled verdict history stands as precedent: no "finished" claims from
  green tests. [051] review law binds me; this order stack binds sequencing; the OWNER binds
  acceptance.

*Committed as a single reviewer-lane file. Codex's uncommitted working tree untouched.*
