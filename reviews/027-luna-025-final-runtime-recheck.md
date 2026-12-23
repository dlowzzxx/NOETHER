# [027] Luna final runtime recheck of ae2f575

Status: **NOT GREEN**. The exact mechanical gates pass except the four official npm audit
commands, which are unavailable at the required endpoint. The only connected browser backend
cannot expose actual page zoom, keyboard delivery, or reduced-motion emulation, so all three
real-runtime gates remain `UNVERIFIED` as required by the handoff. No new source defect was
inferred from those environment limits. H4a remains open.

## Scope and boundary

- Target was exact commit `ae2f575a2b04cb5f36a091e382ff9730409d934c`, checked against
  `reviews/026-luna-025-final-runtime-recheck.md` and prior evidence
  `reviews/025-luna-023-focused-recheck.md`.
- No source, planning, product, deployment, visibility, Developer Mode, ChatGPT, or API-spend
  action occurred. The OWNER-supplied untracked Grok review remained untouched and unstaged.
- The local production Worker used for browser inspection was stopped afterward. The generated
  `app/wrangler.runtime.json` left by that manual local start was removed after the process ended.
  `app/dist/server/.wrangler` was absent after cleanup, and no app-owned Worker process remained.

## A. Exact mechanical recheck

| Exact check | Result | Evidence |
|---|---|---|
| App `npm.cmd ci` | PASS | Initial sandbox attempt hit Windows npm-cache EPERM; the same exact command rerun with required filesystem access exited 0, added 560 packages, and reported 0 vulnerabilities. |
| App typecheck | PASS | `npm.cmd run typecheck` exited 0. |
| App lint | PASS | `npm.cmd run lint` exited 0. |
| App tests | PASS | `npm.cmd test` exited 0; build completed and 33/33 tests passed. |
| Exact dev-host smoke | PASS | `Exact Luna dev command reached 127.0.0.1:3000; both step-zero SSR gates passed.` The repaired path disables optional remote `Request.cf` metadata fetching. |
| Exact Worker smoke | PASS | `NOETHER production Worker smoke passed at http://127.0.0.1:8787: batch=413, page=200, generated-state=clean.` |
| Generated state paths | PASS | After the Worker smoke, `app/dist/server/.wrangler` was absent and `app/wrangler.runtime.json` was absent. The manual browser Worker generated the runtime config temporarily; it was removed after shutdown. |
| App `npm.cmd audit` | UNVERIFIED | Exact command exited 1 at `https://registry.npmjs.org/-/npm/v1/security/audits/quick` with `npm error audit endpoint returned an error`. |
| App `npm.cmd audit --omit=dev` | UNVERIFIED | Same exact endpoint and `npm error audit endpoint returned an error`. No offline output was substituted. |
| MCP `npm.cmd ci` | PASS | Initial sandbox attempt hit Windows npm-cache EPERM; the same exact command rerun with required filesystem access exited 0, added 99 packages, and reported 0 vulnerabilities. |
| MCP typecheck | PASS | `npm.cmd run typecheck` exited 0. |
| MCP tests | PASS | `npm.cmd test` exited 0; 12/12 tests passed. |
| MCP `npm.cmd audit` | UNVERIFIED | Exact command exited 1 at the same npm audit endpoint with `npm error audit endpoint returned an error`. |
| MCP `npm.cmd audit --omit=dev` | UNVERIFIED | Same exact endpoint and error. No offline output was substituted. |

## B. Real-browser gates

Browser: `Codex In-app Browser`; version was not exposed by the backend. Default viewport was
`1280x720`. Capability discovery exposed only visibility and explicit viewport controls; it did
not expose page zoom, CDP, or media emulation.

### 1. Actual 200% browser zoom — UNVERIFIED

The current `/` loaded successfully, and `/cosmos` reached step 1 after the unique
`Reveal the possible meanings` control was activated. At the default viewport, step zero hid
all three meanings and step one displayed `SOURCE IS WEAKER`, `DISTANCE LAW CHANGES`, and
`ENVIRONMENT INTERFERES`.

Two browser page-zoom shortcuts were attempted on `/`. Before and after values remained
`devicePixelRatio=1`, `visualViewport.scale=1`, `innerWidth=1280`, `innerHeight=720`, and
`scrollWidth=1280`. The backend exposed no browser-owned page-zoom control or 200% confirmation.
The default viewport and prior compact-viewport evidence were not treated as a substitute.

### 2. Keyboard-only journey — UNVERIFIED

After reloading `/` with the pointer out of the way, eight Tab keypresses were sent through the
browser backend. Every observation left `document.activeElement` as `BODY`; no enabled control
was reached. Because the backend did not deliver Tab input to the page, a complete keyboard-only
journey, focus-ring visibility, stage-heading focus, artifact Close focus, and Escape restoration
could not be certified in this run.

### 3. Reduced motion at runtime — UNVERIFIED

The backend exposed no OS/browser media-emulation control. Runtime evaluation on the current
page returned `matchMedia('(prefers-reduced-motion: reduce)').matches=false` and
`matchMedia('(prefers-reduced-motion: no-preference)').matches=true`. The source media query was
not used as runtime evidence. Route/surface and lens/trajectory animation behavior under actual
`reduce=true` therefore remains unverified.

## Disposition

**NOT GREEN.** The exact app/MCP typecheck, lint, test, dev-host, Worker transport, generated-state,
and path-topology checks pass. The four official audits are `UNVERIFIED` at the required npm
endpoint, and actual 200% zoom, keyboard-only traversal, and reduced-motion runtime emulation are
also `UNVERIFIED` because no connected backend exposes those states. Return to GREEN requires the
exact audit service and a capable real browser or owner-provided evidence for all three runtime
gates. H4a remains open; no public access is authorized.
