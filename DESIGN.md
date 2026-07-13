# DESIGN.md — NOETHER visual law

Status: **VISUAL DIRECTION V2 — OWNER APPROVAL PENDING. PLAN-4 architecture is Luna-verified; only H7 remains open.**

## 1. Point of view — FROZEN after approval

> **A counterfactual chamber: one learner sentence opens into several physically distinct worlds, and evidence closes the wrong one.**

NOETHER is not a physics dashboard and not a prettier version of the prior PINN. Its first job is
to make the learner’s invisible problem visible: ordinary AI collapses an ambiguous intuition into
one confident equation; NOETHER preserves the alternatives long enough to test them. The product
should feel like an editorial science exhibit crossed with a precision instrument—direct, physical,
and legible from across a room.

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
| `muted` | `#77776d` | secondary copy |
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

## 4. First viewport and information hierarchy — FROZEN after approval

At 1440×900, without scrolling, a judge must understand this sequence:

1. **The learner’s raw thought:** the exact utterance is the first readable sentence.
2. **The hidden problem:** a blunt line states that a generic answer silently chooses one meaning.
3. **The reveal:** “one sentence / three universes” appears at display scale.
4. **The alternatives:** three semantic worlds are named in plain language; selecting one changes
   the equation/provenance, never only a highlight color.
5. **The chamber:** stacked oblique planes spatially separate the counterfactuals. The active plane
   contains a planar candidate/reference orbit comparison.
6. **The reversal:** a small internal-consistency pass sits beside the dominant reference-model
   failure. The headline is “obeys its laws” versus “does not survive this benchmark.”
7. **The lineage rail:** words → meaning → typed model → deterministic test → scoped result.

The screen is a single composed argument, not a collection of modules. On mobile it unfolds in the
same order and may scroll; the active interpretation precedes the chamber, and the evidence verdict
immediately follows it.

## 5. Components

- **Wordmark:** heavy text `NOETHER` plus mono experiment id; no atom/orbit logo.
- **Provenance stamp:** explicit `LIVE GPT-5.6`, `RECORDED LIVE RUN`, or `PLANNING FIXTURE` in a
  rectangular mono label.
- **Raw-thought block:** quoted learner language with a visible edit affordance; no chat chrome.
- **Ambiguity fault line:** one sentence explaining what the ordinary answer hides.
- **World selector:** full-width semantic rows labeled A/B/C; each states what changed in ordinary
  language. The selected state uses position, label, border, and acid fill.
- **Counterfactual chamber:** pure Canvas/DOM spatial scene of stacked flat planes. Non-selected
  worlds remain visible as context; no WebGL dependency is required for v1.
- **Equation plate:** controlled rendering from the AST, paired with semantic class and assumptions.
  Generated LaTeX/HTML is never executed.
- **Evidence reversal:** reference-model agreement is at least twice the visual area of formal,
  structural, or numerical results. Values always include metric, comparator, tolerance, interval,
  and reference provenance.
- **Failure packet:** deterministic code/value ledger that can feed GPT-5.6’s one semantic revision.
- **Claim lineage rail:** five fixed stages. Selecting a stage highlights its exact source phrase,
  AST field, test, or scoped result.
- **Refusal state:** an unsupported world stays visible but says `OUTSIDE V1 — NOT RUN`; it never
  disappears and never receives invented mathematics.

## 6. Motion and the wow moment

- The chamber begins with three separated planes, then the selected plane moves to the evidence
  position. This is orientation, not cinematic decoration.
- The reference orbit closes while the candidate accumulates periapsis advance on the same flat
  plane. The sequence lasts 5–7 seconds, can be paused, and has a reduced-motion endpoint.
- When comparison completes, internal-consistency values remain quiet while the vermilion reference
  verdict physically occupies the evidence dock. No confetti, shake, bloom, parallax, or camera spin.
- Interpretation changes reset the run and update the equation/provenance before any new verdict.
- All other feedback completes within 180 ms.

## 7. Copy voice

Write for the learner first and the physicist second. Use short declarative contrasts followed by
precise evidence. Prefer: separate, mean, compile, run, compare, revise, refuse. Avoid: unlock,
revolutionary, discover, prove, validate, correct, magic.

Canonical first-screen copy:

> A generic answer silently chooses one meaning.
>
> **Your words contain more than one universe.**

Canonical evidence copy:

> It obeys its own laws. It does not survive this named benchmark.

Supporting result copy remains exact:

> This model is executable and numerically credible. Against synthetic Kepler reference
> `kepler-eccentric-a1-e04-v1` over four periods, position RMSE is 0.934; tolerance is 0.050.

## 8. Accessibility and responsive law

- WCAG AA contrast; visible 2 px focus ring; complete keyboard path.
- Status never relies on hue. Plot lines differ by label and solid/dashed weight.
- Canvas has an adjacent text/table equivalent with equation, provenance, metric, threshold, and
  interval. Nothing needed for the conclusion exists only inside Canvas.
- Touch targets are at least 44 px. Orbit motion has pause and respects reduced motion.
- At ≤760 px, layout becomes one column with no horizontal page scroll and no clipped display type.
- The chamber may use oblique projection, but labels and values remain axis-aligned and readable.

## 9. Verification

- `design-reference.html` is the visual golden candidate and requires OWNER approval under H7 before
  M0-2. V1 was rejected as too close to the prior PINN and too dashboard-like; no implementation may
  use it as precedent.
- After OWNER approval, a fresh visual-only verifier checks the V2 diff for physics honesty, first-
  viewport story, responsiveness, accessibility, and forbidden-list compliance. Luna’s 18/18 PLAN-4
  architecture verification remains valid and is not repeated.
- Product screenshots are captured at 1440×900 and 390×844 plus a keyboard-only walkthrough.
- At 1440×900, the raw thought, three semantic worlds, active planar orbit, dominant reference
  disagreement, and complete five-stage lineage must all be present without scrolling.
- A token test rejects raw hex/rgb/hsl, shadows, radii, and non-token font declarations outside the
  token-definition file.
