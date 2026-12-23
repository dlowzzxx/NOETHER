# Luna focused recheck — bounded repair after [023]

**Date:** 2026-07-15

**Role:** VERIFIER only

**Target:** the exact repair commit containing this handoff; record its full SHA before execution.
**Prior evidence:** `reviews/023-luna-bounded-repair-verification.md`

## Scope and stop rule

Recheck the failures in [023] and immediate regressions only. Do not reopen idea selection, add a
mode, edit product/source/planning files, deploy, change visibility, enable Developer Mode, connect
ChatGPT, or spend API money. Preserve the report as the next numbered review and append one decision.

First stop the exact Wrangler/Miniflare process tree that the [023] verification launched. It still
owns `app/dist/server/.wrangler/state/v3/cache/.../metadata.sqlite` after its HTTP port closed. Stop
only that verifier-owned process tree; do not kill unrelated Node processes. Confirm the obsolete
generated `.wrangler` directory can be removed, or run from a fresh clean worktree where it is absent.
The repaired launcher persists only to `app/.wrangler/production-state` and must not recreate state
under `dist/server`.

## Exact mechanical recheck

From `app/`:

```text
npm.cmd ci
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run smoke:dev-host
npm.cmd run smoke:worker
npm.cmd audit
npm.cmd audit --omit=dev
```

From `mcp/`:

```text
npm.cmd ci
npm.cmd run typecheck
npm.cmd test
npm.cmd audit
npm.cmd audit --omit=dev
```

Required transport evidence:

- the exact legacy repro `npm run dev -- --host 127.0.0.1` reaches `127.0.0.1:3000` because the
  package script owns Vinext's real `--hostname` flag;
- the production Worker returns 413 plus `limited to four messages` for five JSON-RPC messages;
- the same Worker returns 200 HTML for `/` afterward;
- no state appears below `dist/server/.wrangler`.

If the npm audit service is unavailable, record the exact endpoint/error as `UNVERIFIED`; do not
substitute cached/offline output and do not mutate dependency versions in this verifier task.

## Focused browser recheck

Use current source, not the older private deployment.

### COSMOS

- At step 0, visible DOM contains none of `SOURCE IS WEAKER`, `DISTANCE LAW CHANGES`,
  `ENVIRONMENT INTERFERES`, or `EVIDENCE ADDED ON THIS PAGE`.
- At step 1, all three labels appear and stay inside the visual at 1024x768, 721x900, 720x900,
  520x900, 390x844, and 375x812.
- At step 3, the evidence counter appears as 0.
- At 720x450 compact-equivalent and at actual 200% browser zoom, the header, current narrative,
  full SVG/caption, current control, and action remain reachable without horizontal escape or clipped
  labels. A compact viewport is diagnostic evidence, not a substitute for actual zoom.

### NOETHER

- On 390x844 and 375x812, measure every visible enabled control used in the journey. Each target is
  at least 44 by 44 CSS pixels, including `WHY ↗`, source toggle, review buttons, correction input,
  confidence buttons, range controls, and inspector close.
- Before prediction lock, collect visible DOM text after removing only nodes marked
  `[data-frozen-learner-source]`. The removed node must equal the byte-exact canonical learner
  utterance. The remaining DOM must contain no equation, trajectory, RMSE, verdict,
  NON-DISCRIMINATING, DISCRIMINATING, circular trap, eccentric probe, semantic revision, or
  `GPT prediction`. Learner-facing words such as `prediction` are not evidence leakage.
- During CAPTURE, the belief-replay strip must not expose an inspectable `GPT map`. After the learner
  freezes the thought review, it may appear.
- Keyboard-only: reach every enabled control in order; focused stage headings are visibly located;
  opening an artifact focuses Close; Escape closes it and restores the trigger; every focus ring is
  visible and uncut.
- With `prefers-reduced-motion: reduce`, route/surface entry and lens/trajectory transitions do not
  animate. Record runtime media-query evidence, not source inference alone.

## Disposition

Return **GREEN** only if every required executable check above passes. If an environment cannot run
actual zoom, keyboard input, reduced-motion emulation, or online audit, record those exact items as
`UNVERIFIED` and do not silently convert them to PASS. Separate source/runtime defects from verifier-
environment limits. H4a remains open regardless of this report.

On GREEN, stop. Do not enable or deploy anything. The OWNER must explicitly approve public access
before the next task enables Developer Mode or captures the GPT-5.6 Sol hosted trace.
