# CURIOSITY-ENGINE.md — NOETHER product reset 2

Status: **OWNER-DIRECTED PLAN FOR ADVERSARIAL REVIEW. NO PRODUCT EXECUTION UNTIL THE OWNER RETURNS
WITH THE NEW `/goal`.**

This document supersedes the museum as the final product direction. The public museum remains a
working rejected prototype and a source of reusable engines, data, tests, and provenance. Reviews
033/034 correctly establish that it runs; they do not establish that it is understandable, useful,
playable, or faithful to the prior projects. The OWNER's direct use on 2026-07-16 establishes the
opposite.

## 1. Decision

The name remains **NOETHER**. The new subtitle is:

> **The Curiosity Engine**

The one-sentence product promise is:

> **Turn a question into a map you can think through and a world you can touch.**

NOETHER is no longer a museum tour through prewritten lessons. It is one live workbench for the way
the OWNER actually learns: begin with an ordinary observation, keep asking why, cross scales and
disciplines, preserve branches before they disappear, challenge seductive AI explanations, and turn
one branch into a manipulable experiment.

The central artifact is a **living thought constellation** linked to **playable physics worlds**.
The learner—not a Director—decides where to go next. AI supplies working memory, possible
connections, formalization, and skeptical questions. Deterministic engines and named sources
supply measurements. Nothing forces the learner through a lecture before they can play.

## 2. Why the public museum is rejected

The failure is not a missing test or a small polish defect:

1. The first screen is dominated by oversized prose and room names rather than an object to touch.
2. Every route begins by explaining itself instead of letting the learner discover cause and effect.
3. `/mission` replaced a live mission/game with three precomputed polylines and a form.
4. `/conservation` reduced a playable PINN failure lab to a staged evidence autopsy.
5. `/cosmos` fused assistant-invented valleys and a black hole into an analogy the OWNER never
   claimed and does not understand.
6. The fixture sentence “Gravity is a little different around this orbit” is deliberately ambiguous
   but meaningless to a newcomer without context.
7. Prediction-before-reveal became a toll at every doorway instead of a useful tool for a formal
   experiment.
8. Passing tests proved state transitions, source honesty, and layout bounds. They did not test
   desire, comprehension, free exploration, original-project parity, or whether the OWNER would use
   the result voluntarily.

Reviews 033/034 remain evidence that the rejected prototype is technically coherent. Their “good”
verdict is superseded because neither review compared the Artemis/PINN experience with the originals
or used the OWNER's actual job as its acceptance test.

## 3. The real learner problem

The primary learner has more connections than a linear chat can preserve. A small observation can
branch into molecules, fields, entropy, computation, cosmology, or machine learning faster than the
learner can type. Ordinary chat compresses the branches into one answer; ordinary simulation assumes
the learner already knows which equation to choose.

NOETHER's real job is:

> **When my intuition is moving faster than my vocabulary, preserve the branches, show me where two
> ideas really connect and where the analogy breaks, then let me manipulate a world that can test one
> branch—without the AI silently replacing what I meant.**

This is a specific Education product for physics-curious high-school, undergraduate, and
self-directed learners. It supports three observable outcomes:

- the learner can recover the path by which one question led to another;
- the learner can distinguish an observation, mechanism, analogy, speculation, and measured result;
- the learner can change a world, observe a consequence, and use that result to revise the map.

It does not claim general intelligence, universal physics compilation, durable learning gains, or
that every conceptual connection is executable.

## 4. The core loop

The new loop is **WONDER → BRANCH → PLAY → MEASURE → CONNECT**.

### WONDER

Type, paste, or later speak an unfinished question or fragment. The raw words freeze as one
learner-owned node. Three understandable examples are available, never preselected:

- “Why can a sealed bottle change shape after a mountain-to-coast drive?”
- “Can five metres per second change a journey around the Moon?”
- “Did this neural network learn gravity, or memorize one orbit?”

The old fixture sentence is removed from onboarding and public demo copy.

### BRANCH

GPT-5.6 proposes a small editable constellation instead of an answer. Nodes are visibly typed:

- observation;
- possible mechanism;
- assumption;
- analogy;
- open question;
- contradiction;
- testable consequence.

Exact learner phrases remain anchored. The learner can pin, edit, reject, or expand a node; drag two
nodes together; or move up/down a causal scale. AI output never silently becomes learner text.

### PLAY

Any supported testable node exposes **PLAY THIS** and opens a typed world adapter:

- a bottle/pressure micro-world for the stranger-legible tutorial;
- the full Artemis live mission world;
- the Neural Orbit Lab for solver/PINN/Hamiltonian comparisons.

Unsupported branches remain valuable map nodes and say why no executable world exists. NOETHER does
not fabricate equations to make every question runnable.

### MEASURE

Free exploration is immediate. A prediction gate appears only when the learner deliberately creates
a named experiment or comparison. The learner may always pan, zoom, scrub, change parameters, and
observe live telemetry before that. Formal results preserve:

- learner prediction;
- changed and fixed quantities;
- model/domain;
- measurement;
- reference/provenance;
- limitations.

### CONNECT

Simulation results become new nodes on the same constellation. The learner may connect a result to
another idea. GPT-5.6 must return three separate fields:

1. shared structure;
2. where the analogy breaks;
3. a possible discriminator or missing evidence.

The learner pins or rejects the bridge. The session ends with a replayable rabbit hole, not a score.

## 5. First-run experience

The root route is a full-screen workbench, not a landing page:

- a compact prompt: **“What are you wondering?”**
- three optional example nodes;
- an immediately draggable constellation;
- a persistent three-surface switcher: **MAP / WORLD / EVIDENCE**;
- one contextual hint at a time.

The first-run tutorial lasts at most 25 seconds and requires three actions:

1. choose or type a question;
2. expand or connect one node;
3. enter and change one world.

No mandatory paragraph precedes interaction. Help and exact science live behind **WHY?** and
**SOURCE**. The learner can skip the tutorial and can enter Artemis or the Neural Orbit Lab directly.

The public fixture tutorial derives from a generic mountain-to-coast sealed-bottle observation. It
demonstrates the OWNER's recurring causal-zoom pattern without copying private chat transcripts or
private place details into git. A simple ideal-gas/pressure-difference model may show particles,
inside/outside pressure, temperature, and altitude; bottle deformation is labeled qualitative
unless a structural model is actually implemented.

## 6. Thought Constellation contract

The constellation is the product spine, not decorative graph wallpaper.

Required interactions:

- rapid fragment entry without forcing complete prose;
- node drag, pin, group, collapse, expand, rename, reject, and rewind;
- **WHY?**, **ZOOM IN**, **ZOOM OUT**, **CONNECT**, **CHALLENGE**, and **PLAY THIS**;
- a scale ladder from visible object to mechanism to equation to broader implication;
- exact source-phrase anchoring and immutable learner/AI revisions;
- session-local persistence and JSON export/import;
- deterministic graph diff for belief replay.

Plain-language provenance appears on demand as:

- **YOUR IDEA**
- **AI SUGGESTION**
- **SIMULATION**
- **NAMED SOURCE**
- **OPEN QUESTION**

The old always-visible `YOU / GPT-5.6 / MODEL / EVIDENCE` ledger becomes compact provenance metadata.
It remains machine-readable, but it no longer dominates every screen.

## 7. AI Mirror: hallucination without the invented black hole

`/cosmos` is retired as a core hallucination room. The black-hole/hallucination fusion is removed.
Black holes may return only as literal astrophysics in a separately scoped physical model.

The relevant AI lesson becomes an action inside the constellation:

### Compression experiment

1. The learner creates or opens a rich graph.
2. GPT compresses it to one sentence.
3. A second pass reconstructs a graph from only that sentence.
4. A deterministic diff highlights missing, merged, reversed, and invented relations.
5. The learner marks which losses change their intended meaning.

This demonstrates that linear language can lose simultaneous structure. It does **not** claim a
Transformer mechanism, string-theory equivalence, loss landscape, gravitational attractor, or AGI
theory.

### Adversarial mirror

The learner may challenge an AI-generated node. GPT must distinguish:

- what it inferred from the learner;
- what a named source supports;
- what remains speculative;
- what evidence would change the claim.

Repeated fluent wording does not count as evidence. Any graph edge sourced only from GPT stays an AI
suggestion until the learner or named evidence changes its status.

## 8. Artemis live-world parity contract

Artemis is the flagship world and the default video spectacle. The original experience is prior work;
the Build Week task is to preserve its playability, correct its claims, integrate it into the
Curiosity Engine, and add the NASA reference lane.

The route is not accepted until all of these are real runtime behavior:

1. **Guided mission:** parking orbit, PRM countdown/burn, high-Earth coast, TLI
   countdown/burn, outbound coast, lunar sphere entry, flyby, trans-Earth coast, reentry approach,
   and scoped completion/failure.
2. **Custom launch sandbox:** ignition-delay control, Δv control, nominal and ±5 m/s preview,
   execute, and deterministic success/impact/escape/timeout outcome.
3. **Live integration:** the typed Earth–Moon–spacecraft state advances continuously; PLAY never
   means slicing a precomputed polyline.
4. **Camera as instrument:** drag pan, cursor/pinch zoom, keyboard pan/zoom, Follow Orion/Earth/Moon,
   Fit Mission, phase suggestions, manual override, and offscreen pointers.
5. **Time:** mission clock, pause, step, and time warp.
6. **World:** moving Moon and spacecraft, thrust, trails, force vectors, encounter markers, and
   code-native 2D depth cues.
7. **Telemetry:** phase, velocity, Earth range/altitude, lunar altitude, closest approach, selected
   burn, and scoped energy/acceleration detail.
8. **Mission teaching:** typed event beats triggered by simulated state, with optional WHY text.
9. **Evidence separation:** the simplified educational model and the pinned NASA/JSC EME2000
   ephemeris are two visible lanes; no naive position score, NASA certification, or “actual live
   mission” claim.
10. **Rights/accessibility:** no prior raster, commercial music, remote font, analytics,
    `innerHTML`, fixed viewport, or pointer-only control enters the new world.

The existing typed physics, profile, NASA parser/data, prediction boundary, and tests are reused.
The current precomputed chart renderer is replaced rather than cosmetically expanded.

## 9. Neural Orbit Lab / PINN parity and upgrade contract

`/conservation` becomes **Neural Orbit Lab**. Its first question is:

> **Did the AI learn gravity, or memorize one movie?**

The lab restores the valuable prior interactions and adds a real Build Week model comparison:

1. scenario selector for circular, elliptical, high-eccentricity, held-out, and valid OOD cases;
2. play/pause/scrub and camera/follow controls;
3. visible collocation/training-domain overlay and error vectors;
4. stage replay using actual saved checkpoints/exports, never reconstructed “training” theater;
5. draggable initial position and velocity;
6. three simultaneous lanes:
   - analytic/numerical physics reference;
   - prior direct `t → state` PINN;
   - new Hamiltonian/symplectic law learner;
7. immediate orbit, radial phase portrait, position-error, energy, and angular-momentum feedback;
8. **BREAK THE BENCHMARK** control that deliberately selects a coarse or physically invalid
   reference and makes the blame assignment visibly flip;
9. exact in-domain/held-out/OOD and measured/reconstructed labels;
10. no false claim that low loss, one good trajectory, or a symplectic integrator proves a learned
    law.

The Hamiltonian lane is core, not “future depth.” It must have:

- a checked-in model/training definition;
- deterministic seeds and data split;
- generated weights/checkpoints with hashes;
- explicit Hamiltonian equations and integrator;
- same-data unstructured baseline;
- held-out initial-condition evaluation;
- long-horizon position error, energy envelope, and angular-momentum drift;
- browser inference and a replay of real checkpoints;
- truthful runtime/hardware disclosure.

It is called Hamiltonian or symplectic only if the implementation earns those names. Full browser
training and GPU are optional; reproducible offline training plus browser inference is sufficient.

## 10. GPT-5.6 role and MCP reset

The current public MCP proves transport but encodes the rejected central-force-first product. H4a is
paused until the new tools exist.

The host-model tool surface becomes:

1. `map_question` — source-anchored thought nodes and materially different branches;
2. `bridge_concepts` — shared structure, break point, and discriminator;
3. `configure_world` — a strict adapter configuration for bottle, mission, or orbit; no generated
   code and no unsupported-world fabrication;
4. `challenge_claim` — inference/source/speculation separation and a proposed next test.

Deterministic code owns graph validation, world parameters, numerical integration, measurement,
reference comparison, and graph diffs. GPT may propose; it cannot mark its own claim as evidenced.

The public app remains freely playable with checked-in example graphs and worlds. A genuine hosted
GPT-5.6 Sol trace in ChatGPT demonstrates an unrehearsed question → graph → world configuration →
measured-result connection. No API key, cookie relay, ChatGPT credential, or unauthorized spend.

## 11. Visual and interaction law

The design target is **simulation instrument that feels like a game**, not editorial museum copy.

- The live world or constellation occupies at least 70% of a desktop viewport.
- A newcomer can perform a meaningful manipulation within five seconds.
- No route requires more than 40 words of reading before first play.
- No display headline consumes more than one-third of the first viewport.
- No static feature-card grid, room threshold list, giant serif wall, or staged form is the primary
  composition.
- Camera, play/pause, time, and current object are visually obvious.
- Controls provide immediate causal feedback.
- Advanced metrics and provenance live in drawers, not equal-weight dashboards.
- Color, depth, trails, parallax-like 2D camera cues, and animation are encouraged when they encode
  state. Decorative motion remains forbidden.
- The visual language may be cinematic and saturated inside worlds. It is no longer constrained to
  the museum's flat black editorial treatment.
- Desktop is the richest experience; mobile preserves the core action with simplified panels and
  touch camera controls.
- Keyboard, reduced motion, readable text equivalents, and no-overlap remain required, but passing
  bounding boxes is never represented as sufficient design evidence.

The implementation loop uses real functional slices and browser captures. No third static design
reference is commissioned.

## 12. Education design basis

The reset adopts the interaction principles demonstrated by successful science simulations:

- make invisible mechanisms visible;
- support click/drag, sliders, measurement tools, and immediate feedback;
- use multiple coordinated representations;
- give implicit guidance through affordances and productive constraints;
- keep irrelevant information out of the learner's attention;
- observe whether a learner explores and asks their own “what if?” questions.

Research sources:

- PhET research and design: <https://phet.colorado.edu/en/research>
- PhET simulation design principles: <https://phet.colorado.edu/en/about>
- PhET interface-design study: <https://phet.colorado.edu/publications/archive/PhET%20Interview%20Paper%20Part%20II.htm>
- NASA Eyes interactive-mission precedent: <https://science.nasa.gov/eyes/>
- Universe Sandbox interaction precedent: <https://universesandbox.com/education/>

These sources guide interaction, not product claims. NOETHER still requires its own learner
observations.

## 13. Route and technical architecture

Target routes:

| Route | Surface |
|---|---|
| `/` | Curiosity workbench and thought constellation |
| `/mission` | live Artemis guided mission + custom sandbox |
| `/orbit` | Neural Orbit Lab |
| `/about` | concise project, provenance, limits, and collaboration |

Legacy migration:

- `/lab` redirects to the relevant orbit experiment;
- `/conservation` redirects to `/orbit`;
- `/cosmos` redirects to the AI Mirror inside the root workbench;
- old URLs remain functional during migration but are not advertised.

Shared modules:

```text
app/lib/constellation/       typed graph, diff, replay, fixtures
app/lib/worlds/              adapter registry and world contracts
app/lib/mission/             existing physics + new live runtime/telemetry
app/lib/orbit/               reference, prior PINN, HNN inference, metrics
app/components/workbench/    map/world/evidence shell
mcp/                         four new host-model tools + strict schemas
```

Simulation runs in Web Workers where useful. GPU/WebGL may improve rendering or training replay but
is not required for correctness. Session data remains local unless the learner explicitly exports
it.

## 14. Workspace boundary

The writable product repository is **only** `C:\dev\BuildWeek\noether`.

Read-only references:

- `C:\dev\BuildWeek\Artemis-Sim`
- `C:\dev\BuildWeek\PINN`
- `C:\dev\BuildWeek\chats`

External release evidence may remain under
`C:\dev\BuildWeek\noether-release-evidence`, but all plans, decisions, reviews, product source,
tests, and checked-in evidence belong under `noether`. Existing root verification/scratch
directories are historical and are not product inputs. No agent initializes, writes, or commits a
second repository at `C:\dev\BuildWeek`.

The untracked reviews 021 and 034 remain OWNER-owned files until the OWNER asks to commit them.

## 15. Execution DAG

```text
RESET-2[brain accepted by OWNER/Fable/Grok]
  ├─→ SHELL-2[workbench + constellation vertical slice + bottle tutorial]
  ├─→ ARTEMIS-LIVE-1[live runtime + guided mission + camera + telemetry]
  │      └─→ ARTEMIS-LIVE-2[custom planner + NASA evidence lane]
  ├─→ PINN-LIVE-1[restore playable prior failure lab]
  │      └─→ PINN-H-2[train + ship Hamiltonian law learner]
  └─→ GPT-2[new graph/world MCP tools]

SHELL-2 + ARTEMIS-LIVE-1 + PINN-LIVE-1
  └─→ OWNER-VERTICAL-2[usefulness/parity walk; no Luna]

OWNER-VERTICAL-2 + ARTEMIS-LIVE-2 + PINN-H-2 + GPT-2
  └─→ INTEGRATE-2[question → map → world → result → connection]
        └─→ H4a-2[real hosted GPT-5.6 trace]
        └─→ H5-2[three observed learners]
        └─→ RC-2
              └─→ VIDEO-2
                    └─→ SUBMIT-2
```

No verifier is called before `OWNER-VERTICAL-2`. Passing old tests is a regression gate, not a
reason to stop. After the OWNER vertical-slice walk, one bounded verifier may test the named diff.

## 16. Definition of done

The revamp is not complete until:

1. a first-time learner can explain NOETHER as “question → map → playable experiment” without a
   briefing;
2. the root workbench accepts the learner's own question and supports a real editable constellation;
3. the learner can enter a world within two actions and manipulate it immediately;
4. Artemis meets every parity item in Section 8, including guided and custom play;
5. Neural Orbit Lab meets every parity item in Section 9 and ships a real reproducible Hamiltonian
   comparison;
6. the hallucination black hole and old fixture sentence are absent from the primary experience;
7. the AI Mirror demonstrates compression loss and claim challenge without presenting metaphor as
   mechanism;
8. one unrehearsed hosted GPT-5.6 question maps to and configures a real world through MCP;
9. owner and three learners complete a usefulness observation—what they tried voluntarily, where
   they became confused, and whether they formed a new “what if?”;
10. old scientific/provenance/security tests still pass or are replaced by stronger tests for the
    new contract;
11. the exact new build is public, the video shows real play under three minutes, `/feedback`
    evidence is preserved, and the Devpost package describes prior/new work truthfully.

“Build passes,” “routes return 200,” “no overflow,” and “reviewer understood the prose” are necessary
but never sufficient completion evidence again.

## 17. Review questions for Fable and Grok

Reviewers must attack this plan, not reopen the rejected museum:

1. Does the root interaction solve the OWNER's actual branching-thought problem within 20 seconds?
2. Is the constellation a usable instrument or another visualization that only looks clever?
3. Does Artemis parity preserve the original game while correcting its unsupported claims?
4. Is the Hamiltonian/PINN plan scientifically earned and reproducible?
5. Is GPT-5.6 materially necessary in the learner's loop?
6. Can the question → world adapter refuse unsupported domains without making the product feel fake?
7. Does any planned screen reintroduce text walls, compulsory forms, or hidden controls?
8. What can be removed because it does not increase play, understanding, or the judge-visible story?
9. Are all prior-work, data, model, and external-source rights boundaries explicit?
10. Can the real product—not a narrated video—make a tired judge act before they read?

No “good trajectory” verdict is accepted without walking the proposed first-run and comparing the
new Artemis/PINN against the originals.
