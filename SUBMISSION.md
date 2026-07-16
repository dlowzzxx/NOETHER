# SUBMISSION.md — Devpost package draft

Status: **SUPERSEDED DRAFT — DO NOT COPY TO DEVPOST.** It describes the rejected museum prototype.
Rewrite only after RC-2 and VIDEO-2. The public URL remains historical until the replacement is
deployed. Repository visibility, video, screenshots, hosted GPT-5.6 Session ID, learner
observations, and final rule audit remain open.

## Project

**Name:** NOETHER — The Museum of Testable Answers  
**Category:** Education  
**Tagline (145 characters):** An interactive science museum where learners predict before AI
persuades—and every fluent answer must survive a model, a benchmark, and evidence.

## About the project

### Inspiration

AI makes scientific knowledge easier to reach, but it can also collapse an unfinished intuition into
one polished answer before a learner has compared meanings or made a prediction. We wanted a form of
human–AI symbiosis that protects the learner’s judgment: AI should expand the space of testable
interpretations, while deterministic models and named evidence remain free to prove both the learner
and the AI wrong.

### What it does

NOETHER is an interactive Museum of Testable Answers. In every room, the learner must predict before
reveal, and four authors stay visually separate: **YOU**, **GPT-5.6**, **MODEL**, and **EVIDENCE**.

- **Hallucination Horizon** turns premature semantic closure into a causal field: asking again makes
  a fluent route more familiar but adds zero evidence; adding a test changes the constraints.
- **Intuition Lab** compiles a messy physics sentence into competing dynamical worlds, then uses a
  circular trap and eccentric orbit to distinguish them.
- **Conservation Landscape** audits a prior PINN result and reveals that a dramatic “model failure”
  was dominated by a coarse reference and a physically invalid Earth-crossing domain.
- **Artemis Mission Room** branches 445 / 450 / 455 m/s trans-lunar futures under one fixed model,
  then compares only scoped range and speed with a pinned NASA/JSC Artemis II reference.

NOETHER never declares an idea true or awards mastery. It records what was proposed, what the learner
predicted, what the deterministic machinery measured, what failed, and over which domain.

### How we built it

Codex was the primary implementation environment and `CORE-CODEX-01` contains the majority of the
core build. The OWNER chose the learning problem, museum direction, scientific scope, evidence
boundaries, prior-work imports, and final product cuts; Codex converted those decisions into typed
state machines, independent solvers, room interactions, evidence importers, manifests, and tests.
The product uses TypeScript, React, Next-compatible Vinext, Cloudflare Workers/Sites, Canvas, SVG,
and self-hosted fonts. The official Apps SDK/MCP companion exposes four typed tools for
interpretation, committed-world compilation, deterministic experiment execution, and semantic
revision. ChatGPT hosts GPT-5.6; the server accepts no OpenAI key or ChatGPT credential.

Numerical authority stays outside the language model. The Lab uses frozen Velocity Verlet and RK4
solvers with explicit dimensional and domain gates. Conservation regenerates pure-Kepler references
from

$$M = E - e\sin E$$

and audits energy and angular momentum separately from position error. Mission uses a typed planar
Earth–Moon velocity-Verlet model and a pinned CCSDS OEM 2.0 Artemis II reference in EME2000/UTC.

### Challenges we ran into

The hardest problem was not drawing orbits; it was preventing beautiful interfaces from laundering
authority. We had to make GPT proposals useful without letting them choose the verdict, keep learner
predictions sealed before evidence, distinguish measured exports from diagnostic reconstructions,
and refuse a dramatic legacy PINN conclusion after discovering that the benchmark itself was broken.

We also rebuilt the product after cold reviews found the first version visually generic and too hard
to understand. The reset produced one museum, one deterministic Director, four causal interactions,
strict cross-room state limits, responsive code-native graphics, and a filmable story.

### Accomplishments that we're proud of

- A real prediction-before-reveal state machine rather than a chat wrapper.
- A typed GPT/MCP boundary where the model cannot supply tolerances, references, or verdicts.
- Independent solver checks, 72 core app tests, eight release/rehearsal audits, and 12 MCP tests.
- A corrected evidence autopsy that chose quarantine over a more exciting but unsupported claim.
- A pinned NASA/JSC reference with hashes, units, frame, interval, transformation, attribution, and
  no-endorsement language.
- Accessible SVG/Canvas text equivalents, reduced-motion endpoints, keyboard-sized controls, and a
  guided tour that transfers no scientific result between rooms.

### What we learned

Prediction-before-reveal is not merely a copywriting choice; it must be an architectural gate. Low
loss is not structure preservation, numerical coherence is not reference agreement, out-of-domain is
not automatically failure, and a benchmark can be the weakest link in an apparently rigorous result.
Most importantly, human–AI symbiosis improves when authorship is visible: the learner owns the belief,
GPT owns a proposal, code owns a calculation, and evidence owns only a scoped comparison.

### What's next for NOETHER

After Build Week, we want to study the museum with more learners, add new scientific rooms only when
they have honest deterministic and evidence contracts, and investigate structure-preserving learned
dynamics as a separate reproduced research stage. We will keep the standalone museum free of paid
inference and preserve the recorded hosted trace if live entitlement changes.

## Built with

`Codex`, `GPT-5.6`, `OpenAI Apps SDK`, `Model Context Protocol`, `TypeScript`, `React`, `Next.js`,
`Vinext`, `Cloudflare Workers`, `Cloudflare Sites`, `Canvas API`, `SVG`, `Node.js`, `Zod`,
`Velocity Verlet`, `Runge–Kutta`, `Physics-Informed Neural Networks`, `NASA Artemis II Ephemeris`,
`CCSDS OEM 2.0`

## Links and upload gates

- Try it: <https://noether-intuition-lab.aanisakrasniqi.chatgpt.site>
- Repository: `[OWNER: make allowed URL public/add after provenance audit]`
- Video: `[OWNER: add public YouTube URL after protected video day]`
- Hosted GPT-5.6 trace / Session ID: `[OWNER: capture H4a and /feedback evidence; never paste tokens]`
- Screenshots: `[VERIFIER: select foyer, COSMOS horizon, Conservation autopsy, Mission branch]`

## Required prior-work disclosure

NOETHER was built during OpenAI Build Week with Codex and GPT-5.6. It meaningfully extends two
earlier owner experiments: an Earth–Moon browser simulator and a PINN orbit study. During the week,
those artifacts were re-engineered into typed, tested museum rooms with new prediction-before-reveal
pedagogy, named evidence comparisons, shared provenance, accessible interaction, and a unified guided
tour. Prior code/data and new work are identified in `PROVENANCE.md`.

## Claims forbidden in final copy

- “Proves the theory,” “validated truth,” “learners improved,” or any mastery/learning-gain claim.
- “Literal Transformer loss landscape” or measured internal hallucination probability.
- “NASA trajectory reproduced,” “official,” “certified,” or “endorsed.”
- “The PINN succeeds OOD” based on the quarantined e=0.87 case.
- “Live GPT-5.6” until H4a is actually captured with the selected model visible.
