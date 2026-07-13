# DESIGN.md — NOETHER visual law

Status: **INTERACTION, ACCESSIBILITY, AND RESPONSIVE CONTRACT FROZEN; VISUAL EXPRESSION REMAINS
UNFROZEN BEHIND H7 OWNER REVIEW.** PLAN-5R3 passed the final structural findings. V2 established the counterfactual-chamber language; OWNER accepted the direction as
“much better” but identified text fit and insufficient educational interaction. V3 is now a stateful
five-act prototype. H7 remains open until the OWNER reviews it.

## 1. Point of view — FROZEN after approval

> **A counterfactual chamber with an evidence shutter: the learner must predict, choose a test, and
> earn the reveal before the worlds are allowed to speak.**

NOETHER is not a physics dashboard and not a prettier version of the prior PINN. Its first job is
to make the learner’s invisible problem visible: ordinary AI collapses an ambiguous intuition into
one confident equation; NOETHER preserves the alternatives and makes the learner do the decisive
cognitive work. The product should feel like an editorial science exhibit crossed with a precision
instrument—direct, physical, and legible from across a room.

The solver remains honest 2D central-force mechanics. Spatial depth is used only to stage separate
counterfactual planes, never to imply a 3D force model or add decorative camera spectacle.

## 2. Design tokens — FROZEN after approval

Only the token-definition file may contain raw visual values. Product CSS uses variables.

### Color

| Token | Value | Use |
|---|---|---|
| `chalk` | `#f2f0e8` | primary ground and reference trace |
| `paper` | `#fffdf5` | raised reading surfaces |
| `ink` | `#0a0a08` | primary type and chamber ground |
| `inkSoft` | `#24241f` | secondary dark plane |
| `muted` | `#55554e` | secondary copy on light grounds |
| `mutedOnDark` | `#bebdb2` | secondary copy and quiet rules on dark grounds |
| `rule` | `#b9b8ad` | quiet separators |
| `cobalt` | `#2147ff` | spatial scaffolding and focus |
| `acid` | `#e5ff32` | active interpretation and candidate trace |
| `vermilion` | `#ff4d2e` | reference disagreement only |
| `pass` | `#99e6c4` | scoped internal pass on dark ground |
| `focus` | `#2147ff` | keyboard focus ring |

The palette is flat. No gradients, glows, translucency, or tinted status-card families.

### Typography

- Display/editorial: **NOETHER Grotesk**, self-hosted, 700/800. It is blunt and compressed, not
  a literary notebook serif.
- UI/body: **IBM Plex Sans**, self-hosted, 400/500/600.
- Equations/numbers/ids: **IBM Plex Mono**, self-hosted, 400/500; tabular numerals.
- Scale: 11, 13, 15, 18, 24, 36, 56, 72 px. Display leading 0.88–0.96; body leading 1.45.
- Uppercase is reserved for short exhibit labels and verdicts, never paragraphs.

Implementation task D0 installs local font assets; production performs no font CDN request.
`design-reference.html` uses portable fallbacks until those assets exist.

### Geometry and rhythm

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64 px.
- Corners are square. A 2 px radius is allowed only for focus-safe form controls.
- No shadows. Separation comes from scale, solid fields, and 1 px rules.
- Desktop is a full-width exhibit capped at 1600 px; mobile is one linear story.
- Deliberate asymmetry: the learner’s words occupy roughly two-fifths; the chamber and evidence
  occupy three-fifths.

## 3. Forbidden list — automatic verification failure

No purple-to-blue gradient heroes. No glassmorphism/frosted cards. No emoji as UI iconography.
No three-blob abstract illustration. No soft card grid as the primary composition. No 24 px
rounded containers. No AI sparkle. No generic chat bubbles. No starfield wallpaper. No fake
testimonials/logos. No decorative equations. No overall traffic-light score. No scientific
instrument copied from the earlier PINN. No “3D” orbit that changes or obscures the planar model.

Also forbidden: a title plus three interchangeable feature cards; a dashboard rail of equally
weighted metrics; color used as the only status signal; animation without an explanatory job;
and any copy implying that NOETHER proves, validates, or discovers physical truth.

## 4. Persistent frame and act hierarchy — FROZEN after approval

At 1440×900 the app is one continuous five-act instrument, not a page containing every module at
once: **CAPTURE → FORK → COMMIT → BREAK → REBUILD**. Four regions persist:

1. **54 px header:** wordmark/run id, current act, and truthful provenance.
2. **86 px source ribbon:** exact learner sentence remains visible; the load-bearing phrase is
   bracketed, and GPT paraphrases never replace it.
3. **Main workbench:** approximately 430 px learner task at left and a flexible world chamber,
   shutter, or experiment at right. Only the current cognitive task is dominant.
4. **78 px belief tape:** immutable snapshots accumulate—words, reviewed map, chosen meaning,
   learner prediction, experiment, evidence, belief diff. Selecting history inspects, never mutates.

The five acts are visually and behaviorally distinct:

- **CAPTURE:** Thought Buffer at left; source-linked thought units at right. Submitting freezes the
  request and locks the buffer; each load-bearing paraphrase requires approve/correct/reject before
  the primary action unlocks. Editing starts a visibly new capture rather than desynchronizing quotes.
- **FORK:** three world planes fan out from the ambiguous phrase. The learner selects/edits one,
  confirms its approved premise links, and fills “this differs because __ changes while __ stays
  fixed.” The selected plane alone rotates flat into the honest 2D lab; this is the only spatial-
  depth gesture.
- **COMMIT:** an opaque Evidence Shutter physically covers the lab. It contains outcome, neutral
  experiment choice, reason, confidence, and `LOCK MY PREDICTION`; no orbit or GPT prediction is
  present behind translucent decoration.
- **BREAK:** the shutter opens after commitment. The same candidate can run the near-circular and
  eccentric setups through one large experiment lever; the original choice stays marked.
- **REBUILD:** Run 001 stays as an immutable ghost layer. The learner first authors the two evidence
  explanations and belief diff. Only then does GPT's revision appear; the learner accepts/runs or
  declines it. Transfer stays absent until that decision is resolved.

The first static viewport must make the raw thought, five-act rail, and current learner action clear
without pretending later evidence already exists. Demo screenshots include separate COMMIT, circular-
result, and eccentric-result frames rather than one overloaded dashboard shot.

## 5. Components

- **Wordmark:** heavy text `NOETHER` plus mono experiment id; no atom/orbit logo.
- **Provenance stamp:** explicit `LIVE GPT-5.6`, `RECORDED LIVE RUN`, or `PLANNING FIXTURE` in a
  rectangular mono label.
- **Act rail:** five text-labeled stages with current/completed/locked semantics; no decorative
  progress percentage.
- **Source ribbon:** exact learner language with a visible edit affordance before commitment; no chat
  chrome. Source phrases remain visible beside GPT paraphrases.
- **Thought review:** compact units labeled observation/question/analogy/claim/uncertainty, each with
  approve/correct/reject and visible candidate-premise linkage. A full freeform graph is not CORE.
- **Ambiguity fault line:** one sentence explaining what the ordinary answer hides.
- **World selector:** full-width semantic rows labeled A/B/C; each states what changed in ordinary
  language. Selection requires a short changed-vs-held-fixed contrast. The selected state uses
  position, label, border, and acid fill.
- **Counterfactual chamber:** pure Canvas/DOM spatial scene of stacked flat planes. Non-selected
  worlds remain visible as context; no WebGL dependency is required for v1.
- **Evidence Shutter:** opaque accessible form that blocks GPT prediction, trajectory, and evidence
  until signature, neutral experiment choice, reason, and confidence are complete. It opens through
  state, not merely animation; keyboard and reduced-motion paths are equivalent.
- **Prediction ledger:** learner and GPT predictions sit side by side with ownership and ordering;
  neither is rendered as the answer.
- **Experiment lever:** before commitment, `NEAR-CIRCULAR / ECCENTRIC`; after reveal, teaching labels
  `CIRCULAR TRAP / ECCENTRIC PROBE` may appear. Switching experiments never changes the model or
  consumes an API call.
- **Discrimination stencil:** dominant `NON-DISCRIMINATING`, `DISCRIMINATING`, or `INCONCLUSIVE`
  field with the observable, threshold, interval, and causal reason.
- **Equation plate:** controlled rendering from the AST, paired with semantic class and assumptions.
  Generated LaTeX/HTML is never executed.
- **Evidence reversal:** reference-model agreement is at least twice the visual area of formal,
  structural, or numerical results. Values always include metric, comparator, tolerance, interval,
  and reference provenance.
- **Failure packet:** deterministic code/value ledger that can feed GPT-5.6’s one semantic revision.
- **Belief tape/replay:** learner/GPT/deterministic ownership stays visible across immutable stages;
  selecting a stage highlights the exact source phrase, AST field, prediction, test, or result.
- **Belief diff:** before/after/driver/remains-untested fields authored by the learner; GPT's formal
  revision remains hidden until these and the two evidence explanations are committed, then appears
  separately and may be accepted/run or declined.
- **Refusal state:** an unsupported world stays visible but says `OUTSIDE V1 — NOT RUN`; it never
  disappears and never receives invented mathematics.

## 6. Motion and the educational wow moment

- World planes fan out only to represent semantic alternatives. The chosen plane then rotates flat
  into the 2D experiment; no camera orbit or false 3D dynamics.
- The Evidence Shutter cannot open until the immutable learner commitment exists. Reduced motion
  replaces the opening with an immediate state change, not missing content.
- First run: candidate/reference circular traces overlap. Instead of a success badge, a large stencil
  enters: **THE LINES OVERLAP. THIS TEST CANNOT TELL THE WORLDS APART.** It includes
  `NON-DISCRIMINATING` and the `r=r₀` reason.
- The experiment lever's post-result action becomes **OPEN THE RADIAL RANGE**. The initial-condition
  markers visibly change; the model equation does not.
- Second run: the reference closes while the candidate accumulates approximately 20.2° periapsis
  advance per orbit. Internal-consistency values stay quiet; the dominant evidence field states
  **INTERNALLY COHERENT. DOES NOT AGREE WITH THIS NAMED BENCHMARK.**
- Each trace sequence lasts 5–7 seconds, supports pause/scrub, and has a reduced-motion endpoint.
  No confetti, shake, bloom, parallax, or camera spin. All other feedback completes within 180 ms.

## 7. Copy voice

Write for the learner first and the physicist second. Use short declarative contrasts followed by
precise evidence. Prefer: separate, mean, compile, run, compare, revise, refuse. Avoid: unlock,
revolutionary, discover, prove, validate, correct, magic.

Canonical first-screen copy:

> A generic answer silently chooses one meaning.
>
> **Your words contain more than one universe.**

Canonical commitment copy:

> **Evidence stays closed until you make a prediction.**

Canonical circular-result copy:

> **The lines overlap. This test cannot tell the worlds apart.**

Canonical evidence copy:

> **Internally coherent. Does not agree with this named benchmark.**

Supporting result copy remains exact:

> This model is executable and numerically credible. Against synthetic Kepler reference
> `kepler-eccentric-a1-e04-v1` over four periods, position RMSE is 0.934; tolerance is 0.050.

## 8. Accessibility and responsive law

- WCAG AA contrast; visible 2 px focus ring; complete keyboard path.
- Status never relies on hue. Plot lines differ by label and solid/dashed weight.
- Canvas has an adjacent text/table equivalent with equation, provenance, metric, threshold, and
  interval. Nothing needed for the conclusion exists only inside Canvas.
- Touch targets are at least 44 px. Orbit motion has pause and respects reduced motion.
- At ≤760 px, the app shows one act per screen with a sticky act header, collapsible source ribbon,
  expandable belief trail, and sticky primary action. It is not the desktop workbench squeezed into
  a long stack. The mobile app is a fixed `100svh` instrument shell: stage and learner controls may
  scroll inside their bounded regions, while the primary action owns a reserved bottom row and is
  present from the first frame. Expanding the belief trail overlays the shell rather than pushing the
  action below the viewport.
- Mobile outcome choices use a 2×2 grid; experiment choices stack; the flat orbit canvas targets
  approximately 350×350 px; results rise only after completion.
- There is no horizontal page scroll or clipped display type. Semantic copy may wrap naturally;
  ids/equations use `overflow-wrap:anywhere`; no load-bearing meaning or belief diff is truncated.
- Display copy is capped at three deliberate lines through content and responsive `clamp()`, not
  `white-space:nowrap`. Grid children use `minmax(0,1fr)` wherever text can grow.
- The chamber may use oblique projection, but labels and values remain axis-aligned and readable.

## 9. Verification

- `design-reference.html` is the interactive V3 Evidence Shutter candidate. It implements the five
  acts, learner-action gates, dual experiment reveal, belief replay, and mobile act layout without
  touching product code. It remains reference-only until approved under H7. V1 remains rejected and
  cannot be used as precedent.
- After OWNER approval, a fresh visual-only verifier checks the V3 reference for physics honesty,
  request anchoring, learner-action gating, immutable state order, prediction/transfer non-leakage,
  responsiveness, accessibility, and forbidden-list compliance. Luna’s 18/18 PLAN-4 architecture
  verification remains valid and is not repeated.
- Product screenshots are captured at 1440×900 and 390×844 plus a keyboard-only walkthrough.
- At 1440×900, each act's current task, source ribbon, act rail, and belief tape fit without page
  scrolling. Separate golden captures prove COMMIT, circular `NON-DISCRIMINATING`, eccentric
  `DISCRIMINATING`, and REBUILD; no single screenshot may fake simultaneous lifecycle states.
- A token test rejects raw hex/rgb/hsl, shadows, radii, and non-token font declarations outside the
  token-definition file.
