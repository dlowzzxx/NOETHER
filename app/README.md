# NOETHER

NOETHER is a learner-first scientific-thinking instrument. It preserves an unfinished physical intuition, exposes competing meanings, locks the learner's prediction before evidence, runs deterministic experiments, and records exactly how the learner's belief changed.

The standalone instrument runs the checked-in canonical planning fixture. It makes no live model
call, needs no secret, and uses no account or persistence layer. GPT-authored fixture content,
learner-owned commitments, and deterministic engine evidence remain visibly distinct throughout the
five-act loop.

The same Worker now also exposes the official NOETHER Apps SDK/MCP companion at `/mcp`. ChatGPT
hosts the selected model; the companion accepts no OpenAI key or ChatGPT credential and keeps all
numerical evidence in the deterministic engine.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL and complete `CAPTURE → FORK → COMMIT → BREAK → REBUILD`.

## Verify

```bash
npm test
npm run lint
npm run typecheck
```

The suite builds the production worker, checks server-rendered product identity, exercises the lifecycle gates, validates strict typed fixtures, and cross-checks the orbit engine with independent solvers.

After `npm run build`, `npm run start` boots the generated Worker through Wrangler so its `ASSETS`
binding serves the same client bundle shape used by Sites. Bare `vinext start` is not the production
smoke on Windows for the pinned vinext version.

## Current boundaries

- The standalone route is a canonical fixture; a live GPT-5.6 hosted trace remains an external
  Developer Mode milestone.
- Central-force mechanics only, with two frozen experiments.
- No persistence, authentication, database, or hidden network dependency.
- Numerical coherence is reported separately from agreement with the named synthetic reference.
