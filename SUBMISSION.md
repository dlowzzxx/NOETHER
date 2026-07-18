# NOETHER — Devpost package draft

Status: **CURRENT W6 DRAFT — OWNER EVIDENCE AND VIDEO LINKS STILL OPEN.**

Category: **Education**

Do not paste the final claims to Devpost until `EVIDENCE.md` records GATE O, the post-W4 hosted
exemplar, the `/feedback` Session ID, and the public video. Product facts below match release commit
`e45e3a21ec86361a16998450e74eabec6141d8ae` (Sites version 27).

## Short tagline — under 200 characters

An AI literacy lab where learners predict, test, and trace what a confident answer lost—through
playable physics, a real benchmark failure, and a GPT-powered Question Lab.

## Inspiration

AI can answer a student before the student has had time to form a model of their own. That speed is
useful, but it can collapse several possible meanings into one polished response and make fluency
feel like evidence.

The problem became personal during an audit of an earlier orbital PINN project. A result that looked
like a dramatic model failure turned out to be a worse failure in the answer sheet: the legacy
reference path went about **3,197 km inside Earth** and missed the analytic trajectory by about
**1,463.75 km**, while the exported hybrid was about **1.02 km** away. The model was limited, but the
benchmark behind the headline was broken. That experience became NOETHER's method: preserve the
question, predict before reveal, measure with independent machinery, and inspect the difference.

## What it does

NOETHER is an interactive AI-literacy course and scientific playground. It teaches one reusable
reflex:

> **Before accepting a confident answer, ask what was compressed, make a prediction, run a test,
> and label what the result cannot establish.**

The public course moves through four connected acts:

1. **The Keyhole** makes serialization visible. A cinematic thought graph is forced into a
   one-dimensional token stream; relationships are lost, merged, or reconstructed. **THE BOUNDARY**
   then contrasts lossy encoding with the structured boundary descriptions studied in black-hole
   thermodynamics and holography. It explicitly labels the AI comparison as an analogy, not a claim
   about model internals.
2. **The Detector** turns intuition into play. Learners predict before changing a sealed bottle,
   firing Newton's cannonball, steering an Artemis-inspired mission, or bending light around a
   Schwarzschild black hole. Every success forks into **VARY IT / CARRY IT / FREE PLAY** instead of
   becoming a dead end.
3. **The Case** tells the real June benchmark story before opening the Orbit Law Duel. A sealed,
   preregistered synthetic experiment then compares a structure-preserving Hamiltonian learner with
   a same-data unstructured baseline without choosing the winner in advance.
4. **The Question Lab** lives in ChatGPT through the official Apps SDK and MCP. GPT-5.6 maps a
   learner's exact question into materially different meanings. The learner chooses. Five typed,
   read-only tools must then end with either a compatible playable world or a bounded Learning Probe
   specifying what to change, hold fixed, measure, predict, and reflect on. “Unsupported” is never
   the final activity, and an unrelated Orbit experiment is never substituted.

Our deliberately narrow novelty claim is the one we can defend: **NOETHER is the only Build Week /
public Education product we know that chains keyhole compression → prediction in a physics world →
a named, audited real benchmark lie → live host-model tools under a constitution.** If a
counterexample demonstrates that full chain, we will retreat from the claim.

NOETHER does not decide that an idea is true, grade a learner's intelligence, or treat GPT prose as
numerical evidence. The learner owns the question and prediction; GPT owns interpretations and
probe proposals; deterministic code owns calculations; named evidence owns only a scoped
comparison.

## How we built it

Codex was the primary implementation environment. The long-running `CORE-CODEX-01` task contains
the majority of the core build: product architecture, interactions, typed state machines, MCP
server, Apps SDK widget, deterministic engines, numerical cross-checks, responsive visual systems,
release tooling, and tests. The OWNER supplied the learning problem, scientific intuitions, prior
projects, evidence boundaries, product verdicts, and repeated unbriefed first-touch feedback; Codex
turned those judgments into executable acceptance criteria and working software.

The standalone product uses TypeScript, React, Vinext, Cloudflare Workers/Sites, Canvas 2D, SVG, and
self-hosted fonts. The ChatGPT companion uses the official OpenAI Apps SDK and Model Context
Protocol. `map_question` returns interactive branch cards when the host supports widgets and a
complete numbered transcript when it does not. The other tools validate concept bridges, supported
world configurations, evidence challenges, and bounded Learning Probes. The server accepts no
OpenAI API key, ChatGPT cookie, or account credential; ChatGPT hosts the model.

Numerical authority stays outside the language model. The project includes Velocity Verlet and RK4
cross-checks, analytic Kepler references, domain gates, a deterministic Schwarzschild light-ray
instrument, and a sealed CPU-float64 PINN/Hamiltonian comparison. The black-hole lesson visibly
separates its art-directed cinema plate from its live Kerr-inspired procedural display; the exact
Schwarzschild capture-edge experiment remains a separate instrument with its own limits.

## Challenges we ran into

The hardest challenge was not adding features; it was making every feature teach. Early builds were
technically dense, visually impressive in places, and confusing to their own maker. Tiny controls,
too many verbs, hidden stories, and dead-end question branches turned an Education entry into a
filing cabinet. We rebuilt the product around one action at a time, worked examples before blank
states, prediction-before-reveal gates, earned receipts, and an always-visible Free Play exit.

We also had to keep spectacular visuals honest. The holography lesson cannot claim that string
theory explains transformers. A pair-particle cartoon is not a derivation of Hawking radiation. A
Schwarzschild disk is not a Kerr simulation. Those limits became visible labels rather than
footnotes.

Finally, browser animation uncovered a subtle production failure: `requestAnimationFrame` could
freeze important scenes in background-tab conditions. We replaced timing assumptions with a
visibility-safe wall-clock loop, added opt-in pixel-difference probes, and tested the actual public
deployment instead of trusting local screenshots.

## Accomplishments that we're proud of

- A working any-question loop that reaches a playable world or a designed Learning Probe instead of
  ending at “unsupported.”
- An Apps SDK branch-card widget with one-tap learner choice and a complete text fallback.
- A prediction-before-reveal architecture enforced by code, not motivational copy.
- A real audited benchmark failure presented as Case File No. 1, with the exciting but unsupported
  legacy headline quarantined.
- A preregistered six-run neural dynamics comparison whose frozen classifier returned
  `STRUCTURED_ADVANTAGE`, including all baseline escapes rather than dropping failed rollouts.
- A six-chapter Black-Hole Flight spanning an explicitly labeled cinematic plate, live procedural
  lens, pre-horizon decision, causal diagram, animated Hawking future, Page-curve/island experiment,
  Alcubierre counterfactual, and deterministic Schwarzschild capture-edge instrument.
- **207/207 application tests and 15/15 MCP tests**, plus clean typechecks, lint, production build,
  public motion probes, legibility checks, and a ten-question zero-dead-end matrix on the W5 release.

## What we learned

Prediction-before-reveal is not a slogan; it has to be a state transition. A model can conserve
energy and still learn the wrong thing. A low numerical error can hide a bad domain. A benchmark can
be the weakest part of an evaluation. Fewer dimensions do not automatically imply loss: exact
recovery can exist when enough capacity and a shared code are present. Without such a guarantee,
the honest response is not panic or blind trust—it is to predict, measure, and inspect the diff.

We also learned something about human–AI collaboration from building NOETHER itself. Tests could
prove that a feature worked, but only a person using it without a script could reveal that it had no
purpose. The product improved when human confusion became release-blocking evidence rather than
feedback to explain away.

## What's next for NOETHER

After Build Week, we want to test the course with students and teachers, study whether its receipts
transfer to unfamiliar AI answers, and publish new Question Lab adapters only when they have honest
measurement contracts. We also want to extend the scientific worlds carefully: Kerr rotation,
stronger Hamiltonian baselines, richer mission dynamics, and educator-authored Learning Probe
templates. These are directions, not claims about the current release.

## Built with

`Codex`, `GPT-5.6 Sol`, `OpenAI Apps SDK`, `Model Context Protocol`, `TypeScript`, `React`, `Vinext`,
`Cloudflare Workers`, `Cloudflare Sites`, `Canvas API`, `SVG`, `Node.js`, `Zod`, `Python`, `PyTorch`,
`NumPy`, `Velocity Verlet`, `Runge–Kutta`, `Hamiltonian neural networks`, `Physics-Informed Neural
Networks`, `Schwarzschild null geodesics`, `NASA Artemis II public ephemeris`

## Try it out

- Public product: <https://noether-intuition-lab.aanisakrasniqi.chatgpt.site>
- ChatGPT developer app endpoint:
  <https://noether-intuition-lab.aanisakrasniqi.chatgpt.site/api/noether>
- Repository: <https://github.com/dlowzzxx/NOETHER>
- Video: `[OWNER: public YouTube URL after protected video day]`
- `/feedback` Session ID: `[OWNER: complete in CORE-CODEX-01]`

## Required prior-work disclosure

NOETHER was built during OpenAI Build Week with Codex and GPT-5.6. It meaningfully extends two
earlier owner experiments: an Earth–Moon browser simulator and an orbital PINN study. During Build
Week those artifacts were re-engineered into typed, tested learning worlds with new
prediction-before-reveal pedagogy, a preregistered Hamiltonian comparison, named evidence audits,
shared provenance, accessible interaction, a ChatGPT Question Lab, and a connected course. Prior
and new work are itemized in `PROVENANCE.md`.

## Claim locks before final paste

- Do **not** say “harder to fool,” “learners improved,” or imply a learning gain unless a stranger
  passes the unprompted retell recorded in `EVIDENCE.md`.
- Allowed fallback: NOETHER is **built to train the reflex** to predict, measure, and inspect what an
  answer left out.
- Do not call the boundary cinema a model-internals visualization, string theory an explanation of
  transformers, the Hawking cartoon a derivation, the cinema plate numerical evidence/native 4K,
  or the live exterior DNGR, full Kerr/Gargantua ray tracing, GRMHD, or radiative transfer.
- Do not call the PINN a discovered law, the sealed result a general HNN victory, or the quarantined
  legacy case a catastrophic model failure.
- Do not call the Apps SDK trace “live GPT-5.6” in the video until the post-W4 exemplar is recorded
  with the model visibly selected.
