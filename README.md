# NOETHER — Compression breaks information. Measurement catches the breaks.

> **Reset-3 is implemented and public, but it is not yet OWNER- or naive-human accepted and is not a
> release candidate.** Sites version 7 serves the four-act course, playable guided/custom Artemis,
> Newton's Cannonball, The One-Way Sky/Light Bender, the Bottleneck/Mirror experiment, and a preregistered Hamiltonian
> law duel. Its official MCP transport is reachable; the genuine ChatGPT-hosted GPT-5.6 Sol trace,
> human observations, video, and submission remain open.

> **Course promise:** See what a linear answer can lose, learn how measurement catches the break,
> investigate a real broken answer sheet, then turn the detector on your own thought.

## Current public build

- Public app: <https://noether-intuition-lab.aanisakrasniqi.chatgpt.site>
- Official MCP endpoint: `https://noether-intuition-lab.aanisakrasniqi.chatgpt.site/api/noether`
- Product contract: [`CURIOSITY-ENGINE.md`](CURIOSITY-ENGINE.md)
- Exact owner/H4a sequence: [`OWNER-RUNBOOK.md`](OWNER-RUNBOOK.md)

The product now exposes one visible four-act course: **I The Keyhole → II The Detector → III The
Case → IV The Mirror**, with Free Play always available. The root preserves a learner-authored
question as a source-anchored constellation; the Detector includes Cannonball, pressure, Artemis,
and The One-Way Sky; the Case opens on the founder's June broken-benchmark story; the Mirror computes
a structural diff. GPT proposes meanings, bridges, and bounded configurations; it never owns
equations, measurements, evidence, or truth verdicts.

## Historical rejected prototype below

# NOETHER — The Museum of Testable Answers

> An interactive science museum where learners predict before AI persuades—and every fluent answer
> must survive a model, a benchmark, and named evidence.

NOETHER is an Education project built during OpenAI Build Week. It addresses a specific failure mode
of AI-assisted learning: a language model can turn an unfinished intuition into one polished answer
before the learner has compared meanings, made a prediction, or asked what evidence could separate
them.

The museum makes the machine wait. Every room keeps four authors visibly distinct:

| Author | Owns |
|---|---|
| **YOU** | The interpretation, prediction, reason, and belief update |
| **GPT-5.6** | Typed semantic proposals—never the numerical verdict |
| **MODEL** | Deterministic trajectories and classifications |
| **EVIDENCE** | Only the scoped comparison supported by a named reference |

## The four rooms

1. **Hallucination Horizon** — move an explicit “correlation mass,” watch one fluent route gain pull
   without gaining evidence, then add a test instead of asking again.
2. **Intuition Lab** — separate one messy physics sentence into competing worlds, lock a prediction,
   and run a circular trap plus an eccentric discriminating experiment.
3. **Conservation Landscape** — predict whether a model, reference, or physical domain failed, then
   autopsy a dramatic PINN headline that was mostly a broken benchmark.
4. **Artemis Mission Room** — commit to ARRIVE / MISS / IMPACT / RETURN before revealing three
   nearby trans-lunar burns under one fixed Earth–Moon model and a separately scoped NASA reference.

The guided order is COSMOS → LAB → CONSERVATION → MISSION. Only route progress crosses rooms;
scientific state never does. The final receipt records contrasts practiced, not a mastery score.

## Why GPT is load-bearing—but not authoritative

The standalone Curiosity Engine uses openly labeled prepared examples and deterministic worlds, so
it works without an account, secret, GPU, or paid inference. The companion at `/api/noether`
implements the official Apps SDK flow for a
real ChatGPT-hosted GPT-5.6 session:

```text
raw intuition
  → GPT maps source-anchored competing branches
  → learner reviews, edits, pins, rejects, or bridges them
  → GPT proposes one allowlisted world patch
  → deterministic code validates and runs the world
  → GPT separates source, inference, speculation, and the next test
```

Strict schemas reject fabricated quote anchors, authority language, model-supplied tolerances, and
model-supplied verdicts. NOETHER never relays ChatGPT cookies and requires no OpenAI API key. The
public hosted GPT-5.6 trace remains an explicit owner-operated Developer Mode release gate.

## How the OWNER, Codex, and GPT-5.6 collaborated

This was not a one-prompt site generation. The OWNER supplied the original learning problem, the
private intuition corpus, two earlier science experiments, and the decisive product judgments: keep
learner agency load-bearing; reject the first generic visual directions; preserve Artemis, the PINN
audit, and the hallucination-horizon idea inside one museum; choose Education; and refuse cookie
relay, unsupported scientific claims, and unlicensed media.

`CORE-CODEX-01` is the primary Codex implementation task. Codex translated those judgments into the
repository constitution and then built the product: strict schemas and immutable learner-state
transitions, independent orbit solvers, the Apps SDK/MCP companion, the shared museum Director,
responsive React/SVG/Canvas rooms, the Artemis engine and NASA ephemeris importer, the corrected PINN
evidence generator, provenance manifests, security boundaries, and the regression/release suites.
Fable and Grok were used as non-implementing reviewers; a fresh Codex Luna task is reserved for the
single independent release verification pass. The append-only rationale is in `DECISIONS.md` and the
execution evidence is in `TASKS.md` and `RELEASE.md`.

GPT-5.6 has a different product role from Codex. In the hosted ChatGPT trace, GPT-5.6 must turn an
unrehearsed learner utterance into source-anchored competing meanings, compile only the learner-
selected meaning into the bounded AST, and propose one semantic revision after deterministic failure
and a learner-authored belief diff. GPT-5.6 cannot choose the learner's prediction or set a solver,
reference, tolerance, metric, or verdict. Until the owner-operated trace is captured, the standalone
museum labels its checked-in semantic material as a planning fixture rather than pretending it is
live.

## Run locally

Requirements: Node.js 22.13 or newer.

```powershell
cd app
npm.cmd install
npm.cmd run dev
```

The app routes are `/` (Keyhole/question/Mirror), `/gravity` (Cannonball), `/gravity/light` (The
One-Way Sky and Light Bender), `/mission` (Artemis Free Play), `/orbit` (June Case and Neural Orbit
Lab), `/museum` (the preserved rejected museum), `/cosmos`, `/lab`, and `/conservation`.

To run the isolated MCP companion:

```powershell
cd mcp
npm.cmd install --ignore-scripts
npm.cmd test
npm.cmd start
```

## Verify

```powershell
cd app
npm.cmd test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run smoke:dev-host
npm.cmd run smoke:worker

cd ..\mcp
npm.cmd test
npm.cmd run typecheck
```

The suite checks commit-before-reveal gates, strict typed contracts, two independent orbit solvers,
mission regression profiles, pinned data hashes, corrected PINN evidence, server-rendered sealing,
Worker asset serving, MCP request bounds, and release-surface scans.

The exact remaining external release sequence is in [OWNER-RUNBOOK.md](OWNER-RUNBOOK.md). It keeps
public deployment, ChatGPT Developer Mode, real learner observations, `/feedback`, and submission
facts outside automated claims until the OWNER actually performs them.

## Evidence and provenance

NOETHER itself began during Build Week. It meaningfully extends two earlier owner-built experiments:
an Earth–Moon browser simulator and a PINN orbit study. During the week, those artifacts were
re-engineered into typed, tested museum rooms with new prediction-before-reveal pedagogy, corrected
references, accessible interaction, and a unified tour. Prior code/data and new work are identified
in [PROVENANCE.md](PROVENANCE.md).

The Artemis lane uses a pinned NASA/JSC flight-derived planning/reference ephemeris in Earth-centered
EME2000, UTC, km and km/s. It is not raw telemetry at every timestamp, flight software, NASA-
certified, or endorsed by NASA. The Conservation room uses prior frozen model exports but regenerates
the displayed metrics and analytic Kepler references during Build Week; diagnostic reconstructions
are never presented as measured runs.

## Claim boundary

NOETHER does not declare an intuition true, infer learning gain, award mastery, simulate arbitrary
physics, or claim that its visual “valleys” are literal Transformer internals. It shows what was
proposed, what was tested, what failed, and over which named domain.
