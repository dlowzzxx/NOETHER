# DESIGN.md — NOETHER visual law

## Reset-3 visual law — simulation instrument, not editorial museum

Status: **AUTHORITATIVE WITH `CURIOSITY-ENGINE.md`; MUSEUM COMPOSITION BELOW IS HISTORICAL.**

### Major Update 2 legibility law

- A persistent four-act rail makes the course and the location of Orbit/June visible from every core
  room; Free Play remains a peer destination, not a hidden escape hatch.
- Interactive labels are at least 16px. The single dominant action on a teaching screen is at least
  20px with a 54px minimum target. Metadata may be smaller only when it is not interactive.
- A teaching act exposes one promise, one causal action, one payoff, and one receipt. Controls that
  do not help the first measurement are earned afterward.
- Question branches first render as at most three large doors with one verb. Curation controls are
  preserved behind a post-measurement disclosure.
- Cinematic scenes never force reading speed: caption scenes target at least 10.5 seconds, manual
  advance is permanent, and reduced motion becomes manual progression.
- Scientific spectacle carries a visible model boundary inside the scene. In The One-Way Sky the
  DOM UI stays flat; the code-native canvas may use light and depth to depict the phenomenon, while
  copy distinguishes visual approximation, computed geodesic, heuristic, derivation, and observation.

The public prototype's dominant black field, giant serif headlines, room list, text forms, and
prewritten Director are rejected. The new visual center is always a draggable constellation or a
live world. The interface should feel like a serious physics game with a thinking surface attached.

- World/constellation occupies at least 70% of desktop.
- Prompt, play/pause, time, camera target, and selected object are obvious without help.
- Compact sans/mono UI replaces giant editorial copy; serif is optional for a single short thought,
  never a wall.
- Color, trails, depth cues, force fields, particles, and cinematic 2D camera work are encouraged
  when causal.
- Panels appear on demand and never cover the primary action or selected object.
- No mandatory tutorial prose; teach by highlighting one real control and waiting for action.
- MAP / WORLD / EVIDENCE preserves object identity while changing representation.
- The full original Artemis camera/play grammar and PINN manipulation grammar are design inputs,
  not merely implementation references.
- A screenshot with no overlap is not accepted unless it also shows a meaningful object, available
  action, and visible consequence.

Functional browser slices—not static references—are the design review surface.

`INTERACTION.md` owns the shared behavioral grammar. Its verbs are internal design language; actual
controls use the most obvious context-specific wording proven by the OWNER/naive-human walk.

### Reset-3 signature — authorship is visible before it is explained

The live Reset-3 product uses one semantic color contract in DOM and canvas:

- learner words, predictions, edits, handles, and burns are amber (`--learner`);
- GPT/model proposals and reconstructions are blue (`--gpt`), never evidence-colored;
- deterministic trajectories and measured results are lime (`--engine`);
- contradictions, invented content, refusals, and broken references are vermilion (`--vermilion`).

Selection never overwrites authorship color. A blue proposal becomes a separate lime result after a
test; it does not silently change ownership. `app/lib/design/tokens.ts` is the executable color
source for canvas and the CSS-variable bridge. `app/lib/design/canvas-kit.ts` owns shared causal
glow, depth-falloff trails, vector arrows, text wrapping, and easing. Physical-body colors may remain
domain-specific, but none may impersonate learner/GPT/evidence semantics.

Depth falloff points toward the current simulation state. Camera easing may change presentation but
not numerical state. Burn flare exists only during a modeled burn. Reduced motion keeps trails,
vectors, markers, and step controls while removing decorative time-based motion.

Status: **OWNER-RESET MUSEUM DIRECTION AUTHORIZED; LAB VISUAL CONTRACT PRESERVED WHERE SCOPED.** The
OWNER rejected both static references and later rejected the working product's stranger legibility.
Reviews 028/029 supply the Director grammar; 030 restores the broader room ambition. `MUSEUM.md`
governs the shell and rooms. H7 remains an OWNER judgment on the working integrated product, not a
request for a third static reference.

## 1. Point of view — museum amendment

> **A museum where your prediction, GPT's proposal, the model, and the evidence can never impersonate
> one another.**

NOETHER is not a physics dashboard and not a prettier version of the prior PINN. It is an editorial
science museum crossed with a live instrument: direct, physical, strange, and legible from across a
room. The shared visual identity is authorship, not identical page layouts. Learner language is warm;
GPT proposals are cool; deterministic models are instrument-bright; named evidence has its own hard
edge. The Director spotlights one action and one author at a time.

Inside `/lab`, one living hypothesis thread still branches into competing worlds, becomes a sealed
prediction, enters the frozen 2D experiment, and ends as an inspectable belief diff. Other rooms have
their own honest phenomena: a semantic path bends without evidence, a lunar trajectory diverges
after a small burn, and an evidence audit separates a learned trace from a broken reference. Depth
is permitted when it expresses those relationships; fake scientific depth is not.

### 1.1 Museum composition

- `/` is one living spatial map with a dominant guided-tour threshold, not a feature-card landing page.
- Each room inherits the 54 px museum header, ownership line, Director, provenance drawer, focus law,
  and type system. The scientific/semantic phenomenon fills the remaining field.
- Rooms differ through causal motion and spatial composition, not random palettes or component kits.
- One dominant phenomenon, one learner action, one result sentence, one next threshold.
- Navigation never competes with the current action. The full room map opens on demand.

## 2. Design tokens — implemented in M0

Only the token-definition file may contain raw visual values. Product CSS uses variables.

### Color

| Token | Value | Use |
|---|---|---|
| `night` | `#11171b` | continuous instrument field |
| `nightDeep` | `#0a0e11` | header, evidence field, and provenance seam |
| `nightLift` | `#192126` | selected state without floating-card chrome |
| `nightRule` | `#39464e` | causal and structural rules |
| `paper` | `#f2eee4` | learner language and reference trace |
| `paperMuted` | `#b9b5ac` | secondary copy on dark ground |
| `learner` | `#f0c96a` | learner ownership, source marks, and commitment |
| `gpt` | `#7192ff` | GPT proposals, brackets, and semantic branches |
| `engine` | `#d7f542` | deterministic candidate trace and instrument state |
| `vermilion` | `#ff715b` | reference disagreement only |
| `mint` | `#6ed5b0` | quiet numerical credibility only |

Shared chrome is flat. No gradients, glows, translucency, or tinted status-card families in DOM UI.
Inside a bounded `phenomenon-layer`, interpolated color, emitted light, depth, and lens distortion are
allowed when they encode the room's subject. They must stop at the phenomenon boundary.

### Typography

- Learner/editorial language: **Newsreader Variable**, self-hosted, 200–800.
- UI/body and wordmark: **IBM Plex Sans Variable**, self-hosted, 100–700.
- Equations/numbers/ids: **IBM Plex Mono**, self-hosted, 400/500; tabular numerals.
- Scale: 10, 11, 13, 15, 18, 24, 36, 56 px. Display leading 0.98–1.13; body leading 1.45.
- Uppercase is reserved for short exhibit labels and verdicts, never paragraphs.

Font assets ship from locked Fontsource packages; production performs no font CDN request.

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

`/cosmos` is a bounded OWNER-approved phenomenon layer, not starfield wallpaper: its terrain and
black-hole motif must respond to learner controls, bend semantic routes, keep `NEW EVIDENCE: 0`
visible, and expose the analogy label. `/mission` may use code-native Earth/Moon/trajectory depth;
`/conservation` may use phase-space/effective-potential depth. Decorative stars, generic space
scenery, and unlabeled cosmic claims remain forbidden.

Also forbidden: a title plus three interchangeable feature cards; a dashboard rail of equally
weighted metrics; color used as the only status signal; animation without an explanatory job;
and any copy implying that NOETHER proves, validates, or discovers physical truth.

## 4. Intuition Lab frame and act hierarchy — FROZEN inside `/lab`

At 1440×900 the app is one continuous five-act instrument, not a page containing every module at
once: **CAPTURE → FORK → COMMIT → BREAK → REBUILD**. Four regions persist:

1. **54 px header:** wordmark/run id, current act, and truthful provenance.
2. **Persistent source:** the full sentence dominates CAPTURE, then condenses above the living field;
   the load-bearing phrase stays marked and GPT paraphrases never replace it.
3. **Living field:** there is no permanent dashboard split. One hypothesis thread changes
   composition with the cognitive act—annotation, branch, seal, orbit axis, then belief diff.
4. **78 px provenance seam:** immutable snapshots accumulate—words, reviewed map, chosen meaning,
   learner prediction, experiment, evidence, belief diff. Selecting history inspects, never mutates.

The five acts are visually and behaviorally distinct:

- **CAPTURE:** source-linked thought units hang directly from exact phrase brackets. Submitting freezes the
  request and locks the buffer; each load-bearing paraphrase requires approve/correct/reject before
  the primary action unlocks. Editing starts a visibly new capture rather than desynchronizing quotes.
- **FORK:** three branches grow from the ambiguous phrase. The learner selects/edits one,
  confirms its approved premise links, and fills “this differs because __ changes while __ stays
  fixed.” The selected branch becomes the track entering the honest 2D lab.
- **COMMIT:** an opaque Evidence Shutter physically covers the lab. It contains outcome, neutral
  experiment choice, reason, confidence, and `LOCK MY PREDICTION`; no orbit or GPT prediction is
  present behind translucent decoration.
- **BREAK:** the shutter opens after commitment. The same candidate can run the near-circular and
  eccentric setups through one large experiment lever; the original choice stays marked.
- **REBUILD:** Run 001 stays as an immutable ghost layer. The learner first authors the two evidence
  explanations and belief diff. Only then does GPT's revision appear; the learner accepts/runs or
  declines it. Transfer stays absent until that decision is resolved.

The first viewport must make the raw thought, current act, and current learner action clear
without pretending later evidence already exists. Demo screenshots include separate COMMIT, circular-
result, and eccentric-result frames rather than one overloaded dashboard shot.

## 5. Components

- **Wordmark:** heavy text `NOETHER` plus mono experiment id; no atom/orbit logo.
- **Provenance stamp:** explicit `LIVE GPT-5.6`, `RECORDED LIVE RUN`, or `PLANNING FIXTURE` in a
  rectangular mono label.
- **Act status:** the header names the current act and position without five equal navigation tabs;
  progression comes from the growing immutable replay, not a generic stepper. Plain-language pips
  `SAY IT / SPLIT IT / CALL IT / TEST IT / OWN IT` lead; technical act names are secondary.
- **Director:** one <=18-word prompt and `NOW: YOU/GPT-5.6/MODEL/EVIDENCE`; it never pre-authors a
  learner field and never competes with the current action.
- **Source ribbon:** exact learner language with a visible edit affordance before commitment; no chat
  chrome. Source phrases remain visible beside GPT paraphrases.
- **Thought review:** compact units labeled observation/question/analogy/claim/uncertainty, each with
  approve/correct/reject and visible candidate-premise linkage. A full freeform graph is not CORE.
- **Ambiguity fault line:** one sentence explaining what the ordinary answer hides.
- **World selector:** full-width semantic rows labeled A/B/C; each states what changed in ordinary
  language. Selection requires a short changed-vs-held-fixed contrast. The selected state uses
  position, label, border, and acid fill.
- **Hypothesis thread:** a persistent DOM/SVG/CSS line links exact language, competing meanings,
  commitment, evidence, and revision. Canvas is reserved for deterministic trajectories in the lab;
  WebGL is allowed only in the bounded COSMOS phenomenon layer with a 2D fallback.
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

Museum motion law: motion must either reveal causality, preserve object identity across a state
change, or direct attention. Scroll position alone never advances scientific state. Every transition
is learner-triggered or has pause/scrub; reduced motion reaches the same endpoint immediately.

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
- WebGL feature detection is mandatory. Low-power/unsupported devices receive the Canvas2D/SVG or
  stable-frame fallback; no room becomes blank or blocks the guided tour.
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

- `design-reference.html` and `design-reference-2.html` are superseded comparison artifacts. The
  OWNER rejected both as final precedent; neither may be mechanically ported into product code.
- The integrated museum under `app/` is the H7 artifact. A bounded verifier checks the merged
  milestone for scientific honesty, source anchoring, prediction/evidence non-leakage, provenance,
  responsiveness, accessibility, and forbidden-list compliance. Luna’s 18/18 PLAN-4 architecture
  verification and later mechanical/audit passes remain valid and are not repeated.
- Real 200% zoom, keyboard traversal, reduced motion, and visual-overlap acceptance happen once in a
  capable browser/OWNER pass. An incapable backend does not create another repair loop.
- Product screenshots are captured at 1440×900 and 390×844 plus a keyboard-only walkthrough.
- At 1440×900, each act's current task, source, act status, and provenance seam fit without page
  scrolling. Separate golden captures prove COMMIT, circular `NON-DISCRIMINATING`, eccentric
  `DISCRIMINATING`, and REBUILD; no single screenshot may fake simultaneous lifecycle states.
- A token test rejects raw hex/rgb/hsl, shadows, radii, and non-token font declarations outside the
  token-definition file.
