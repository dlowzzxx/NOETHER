# DESIGN.md — NOETHER visual law

Status: **PLAN-4 INTEGRATED DRAFT — OWNER visual approval and Codex Luna verification pending.**

## 1. Point of view — FROZEN after approval

> **A midnight orbital instrument embedded in a rigorous, cream-paper laboratory notebook.**

NOETHER should feel like a serious scientific object a curious learner is allowed to touch:
quiet paper, exact rules, editorial typography, and one deep instrument field where the physics
moves. It must not look like an AI chatbot, generic analytics dashboard, or neon space game.

## 2. Design tokens — FROZEN after approval

Only the token-definition file may contain raw visual values. Product CSS uses variables.

### Color

| Token | Value | Use |
|---|---|---|
| `paper` | `#f1ede3` | application ground |
| `paperRaised` | `#fbf8f1` | cards and ledgers |
| `ink` | `#13212c` | primary type |
| `inkMuted` | `#687179` | secondary type |
| `rule` | `#c9c1b4` | separators and quiet borders |
| `instrument` | `#0b1722` | orbit field |
| `instrumentRaised` | `#122536` | instrument panels |
| `instrumentGrid` | `#294356` | grid/orbit scaffolding |
| `signal` | `#efb95c` | reference trajectory and focus signal |
| `candidate` | `#7bb2c9` | candidate trajectory |
| `pass` | `#176f63` | scoped pass |
| `passSoft` | `#dfece7` | pass ground |
| `fail` | `#b43c31` | scoped fail |
| `failSoft` | `#f1dfda` | fail ground |
| `assumption` | `#91621f` | assumption/warning |
| `assumptionSoft` | `#f2e7cf` | assumption ground |
| `focus` | `#246f96` | keyboard focus ring |

### Typography

- Display/editorial: **Instrument Serif**, self-hosted, 400.
- UI/body: **IBM Plex Sans**, self-hosted, 400/500/600.
- Equations/numbers/ids: **IBM Plex Mono**, self-hosted, 400/500; tabular numerals.
- Scale: 12, 13, 15, 18, 24, 36, 56 px. Body line height 1.55; display 0.96–1.05.
- No all-caps paragraphs. Eyebrows may use uppercase with `0.12em` tracking.

Implementation task D0 installs local font assets; production performs no font CDN request.
`design-reference.html` uses portable fallbacks until those assets exist.

### Geometry and rhythm

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64 px.
- Radii: 2 px for tags, 6 px for controls/cards, 10 px only for the orbit instrument.
- One shadow: `0 18px 48px rgba(11, 23, 34, 0.12)`; instrument only.
- Rules are 1 px. Selected candidate uses a 2 px ink inset, not a glow.
- Desktop max width 1440 px; 12-column grid. Tablet 8 columns; mobile one column.

## 3. Forbidden list — automatic verification failure

No purple-to-blue gradient heroes. No glassmorphism/frosted cards. No emoji as UI iconography.
No three-blob abstract illustration. No 24px-radius bubbles on data software. No skeuomorphic AI
sparkle buttons. No default-template shadcn/Bootstrap look left unstyled. No fake testimonials/
logos. No dark-mode-only edginess where the domain wants paper. No animation without a job
(feedback, orientation, or one deliberate wow).

Additionally: no chatbot bubbles, particle-starfield wallpaper, “AI magic” copy, traffic-light
overall score, or decorative equations unrelated to the active model.

## 4. First viewport and information hierarchy — FROZEN after approval

1. **Header:** NOETHER wordmark; “Education lab”; reference id and live/fixture provenance.
2. **Intuition strip:** learner utterance set in editorial serif, with input action subordinate.
3. **Interpretation rail:** 2–4 numbered meanings, selected state visibly exact; assumptions
   appear as ledger lines rather than pills.
4. **Instrument:** largest object. Candidate and reference orbits draw side-by-side/overlaid with
   a scrubber and one deliberate animation. Equation and AST are adjacent, not hidden.
5. **Evidence rail:** Reference-model agreement appears first and largest, followed by Numerical
   credibility, Formal validity, and Structural consequences.
6. **Claim lineage:** fixed-order trail from words to result. Clicking a stage highlights the
   exact source phrase, AST field, metric, or failure packet.

Desktop target: at 1440×900 a judge sees the complete orbit instrument and dominant failure card
without scrolling. Mobile may scroll, but keeps input → orbit → evidence order.

## 5. Components

- **Wordmark:** text only; serif “NOETHER” plus mono experiment index.
- **Provenance flag:** rectangular, explicit `LIVE GPT-5.6` or `RECORDED FIXTURE`; never hidden.
- **Utterance field:** large paper editor, 500-character count, one action: `Separate meanings`.
- **Interpretation card:** ordinal, semantic class, plain-language paraphrase, assumption lines,
  executable/not-executable state. Selection uses border and label, not color alone.
- **Equation plate:** human-readable equation paired with expandable AST. No generated LaTeX is
  executed; render a controlled template from AST values.
- **Orbit instrument:** deep field with subdued grid, warm reference line, blue candidate line,
  periapsis marks, play/pause, time, and keyboard-accessible scrubber.
- **Evidence card:** status word, measured value, comparator, threshold, interval, provenance.
  Reference failure card has twice the visual area of invariant drift cards.
- **Failure packet:** mono ledger of deterministic codes/values feeding the revision action.
- **Revision diff:** `meaning changed` first; parameter diff second. It never implies improvement
  until the rerun reports evidence.
- **Errors/empty states:** state what is unavailable and what remains safe to inspect.

## 6. Motion and wow

- The only hero motion is the orbit trace: reference closes while the candidate rotates its
  periapsis. Duration 5–7 seconds, pausable, and disabled under reduced motion.
- As the candidate departs, claim-lineage stages activate in sequence and the evidence rail lands
  on `REFERENCE-MODEL AGREEMENT — FAIL`. No confetti, shake, glow, or cinematic camera.
- All other motion is functional feedback under 180 ms.

## 7. Copy voice

Calm, precise, curious, and willing to say “we do not know.” Prefer concrete verbs: separate,
compile, run, compare, revise. Avoid “unlock,” “revolutionary,” “discover,” “prove,” and “magic.”

Example result:

> This model is executable and numerically credible. It does not agree with the named synthetic
> Kepler reference over four periods: position RMSE 0.934, tolerance 0.050.

## 8. Accessibility and responsive law

- WCAG AA contrast; visible 2 px focus ring; complete keyboard path.
- Status never relies on hue. Every plot line differs by label and dash/weight as well as color.
- Canvas has an adjacent text/table equivalent containing the result values.
- Touch targets at least 44 px. Orbit animation has pause and reduced-motion static endpoint.
- Numbers are tabular and right-aligned. Equations wrap/scroll rather than overflow.
- At <=760 px, cards become a single vertical experiment story; no horizontal page scroll.

## 9. Verification

- `design-reference.html` is the visual golden reference and must be OWNER-approved before product
  UI implementation.
- A design-token test rejects raw hex/rgb/hsl, raw shadows/radii, and non-token font declarations
  outside the token file.
- Product comparison is performed with captured screenshots at 1440×900 and 390×844, plus a
  keyboard-only walkthrough. The desktop capture must prove the complete instrument and dominant
  failure card are above the fold.
