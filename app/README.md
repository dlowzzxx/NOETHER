# NOETHER app

This directory contains the standalone four-act NOETHER course and the production Worker that
mounts the official MCP companion at `/api/noether` (`/mcp` remains a local compatibility alias).
For the product story, architecture, room map, evidence boundaries, and
provenance, start with the repository [README](../README.md).

NOETHER preserves an unfinished physical intuition, exposes competing meanings, runs deterministic
experiments, and records exactly what compression lost. The current course routes are `/` (Keyhole
and Mirror), `/gravity` plus `/gravity/light` (Detector), `/orbit` (Case), `/mission` (Artemis Free
Play), and `/cosmos` (THE BOUNDARY). Historical fixed exhibits remain reachable at `/museum`, `/lab`,
and `/conservation`.

The standalone instrument runs checked-in examples and deterministic worlds. It makes no live model
call, needs no secret, and uses no account or persistence layer. GPT-authored prepared content,
learner-owned commitments, and deterministic engine evidence remain visibly distinct throughout the
five-act loop.

The same Worker exposes the official NOETHER Apps SDK/MCP companion at `/api/noether`. ChatGPT
hosts the selected model; the companion accepts no OpenAI key or ChatGPT credential and keeps all
numerical evidence in the deterministic engine.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL and start the guided museum, or enter a room directly.

## Verify

```bash
npm test
npm run lint
npm run typecheck
```

The suite builds the production Worker, checks all five server-rendered routes, exercises the Lab and
tour gates, validates strict typed fixtures, freezes Mission/Conservation evidence, cross-checks orbit
engines, and audits the public asset/credential surface.

After `npm run build`, `npm run start` boots the generated Worker through Wrangler so its `ASSETS`
binding serves the same client bundle shape used by Sites. Bare `vinext start` is not the production
smoke on Windows for the pinned vinext version.

## Current boundaries

- The standalone route is deterministic; the pre-W4 hosted GPT-5.6 trace closed transport only, and
  the post-W4 five-tool exemplar remains an OWNER video/evidence milestone.
- The Intuition Lab compiler remains central-force mechanics only, with two frozen experiments.
- THE BOUNDARY is explicitly a physics-inspired analogy, not a claim about model internals. Its
  prepared Beautiful Wrong Answer case separates supported representation geometry, bounded ReLU
  CPWL structure, a thought-geodesic analogy, and the unsupported claim that physics makes
  hallucination inevitable before the learner runs the shared-codebook counterexample.
- Mission and Conservation use fixed scoped models/evidence; neither is a general simulator.
- Black-Hole Flight uses one live WebGL2 Schwarzschild surface: bounded per-fragment null-geodesic
  spatial paths sample a procedural sky and simplified volumetric disk, followed by a bloom pass.
  It is not DNGR, Kerr, GRMHD, or full radiative transfer. Light Bender separately integrates the
  deterministic path shape and brackets the analytic capture edge.
- Hawking output, Page curves/islands, and Alcubierre geometry retain distinct prediction,
  controlled-theory, and counterfactual labels; none is presented as direct observation or a solved
  engineering path.
- No persistence, authentication, database, or hidden network dependency.
- Numerical coherence is reported separately from agreement with the named synthetic reference.
