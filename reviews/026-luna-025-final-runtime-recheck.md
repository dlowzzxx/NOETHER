# Luna final runtime recheck — bounded repair after [025]

**Date:** 2026-07-15

**Role:** VERIFIER only

**Target:** the exact repair commit containing this handoff; record its full SHA before execution.
**Prior evidence:** `reviews/025-luna-023-focused-recheck.md`

## Scope and stop rule

Recheck only [025]'s four remaining areas and immediate regressions. Do not reopen already-passing
product findings, edit source/planning files, deploy, change visibility, enable Developer Mode,
connect ChatGPT, or spend API money. Preserve the result as the next numbered review and append one
decision. The OWNER-supplied untracked Grok review remains outside this task.

The executor could not certify the three browser items because the Codex in-app Browser exposed no
CDP/media-emulation capability and did not deliver Tab or zoom shortcuts to the page. That is
environment evidence, not a product pass. Use a real Chrome/Edge/Firefox session or another backend
that exposes the actual runtime states. Do not replace browser zoom with a compact viewport.

## A. Exact mechanical recheck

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

Required evidence:

- `smoke:dev-host` reaches `127.0.0.1:3000` from the exact legacy command and confirms both
  step-zero SSR gates. The child process must have `CLOUDFLARE_CF_FETCH_ENABLED=false`; Miniflare
  must not attempt the optional remote `Request.cf` metadata fetch.
- `smoke:worker` returns batch `413`, then page `200`, and prints `generated-state=clean`.
- `app/dist/server/.wrangler` is absent before and after the production smoke. The launcher may
  generate the ignored `app/wrangler.runtime.json` while running and must remove it during the smoke.
- Both official app audit commands return exit 0 and zero advisories. Do not use offline output.

From `mcp/`:

```text
npm.cmd ci
npm.cmd run typecheck
npm.cmd test
npm.cmd audit
npm.cmd audit --omit=dev
```

Both official MCP audit commands must return exit 0 and zero advisories.

## B. Three real-browser gates

Run current source, not the older private deployment. Record browser name/version and viewport.

1. **Actual 200% browser zoom:** use the browser's own page-zoom control and confirm 200% in its UI.
   Exercise `/cosmos` through step 1 at desktop width and `/` through the guided flow. The header,
   current narrative, complete visual/caption, current controls, and actions must remain reachable;
   no horizontal page escape, clipped route label, hidden focused control, or text collision.
2. **Keyboard-only journey:** reload `/`, put the pointer aside, and use Tab/Shift+Tab, Enter/Space,
   arrows where native controls require them, and Escape. Reach every enabled control in coherent
   order; each focus ring must be visible and uncut. Stage-transition headings must receive visible
   focus. Opening a replay artifact must focus Close; Escape must close it and restore its trigger.
3. **Reduced motion at runtime:** enable the OS/browser `prefers-reduced-motion: reduce` emulation,
   reload both routes, and record that `matchMedia('(prefers-reduced-motion: reduce)').matches` is
   `true`. Route/surface entry and lens/trajectory transitions must not animate. This must be runtime
   evidence, not source inspection.

If the verifier backend cannot produce one of these states, mark only that item `UNVERIFIED`; do not
return GREEN. A brief screen recording or screenshots of browser zoom, focus, and media-query state
are acceptable owner evidence when the automated backend cannot expose them.

## Disposition

Return **GREEN** only if A and all three B items pass. On GREEN, stop. H4a remains open and no public
access is authorized: the OWNER must explicitly approve the exact verified version before Developer
Mode is enabled or the GPT-5.6 Sol hosted trace is captured.
