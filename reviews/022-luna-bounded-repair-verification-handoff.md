# Luna handoff — bounded M1A + stranger-legibility repair

**Date:** 2026-07-14

**Role requested:** VERIFIER only

**Status:** instructions, not evidence. Treat every implementation claim below as untrusted until
you reproduce it from a clean checkout of the target commit.

## Scope and stop rule

Verify only the repair following `reviews/019-luna-m1a-cosmos-verification.md`, plus regressions
directly caused by it. Do not implement fixes. You may create only
`reviews/023-luna-bounded-repair-verification.md` and append DECISIONS [028]. Return **GREEN** only
if every S1 from [019] is closed, there is no new S0/S1, and the required interaction matrix passes.

Do not deploy, change Sites visibility, enable an account setting, connect ChatGPT, call a paid API,
or treat a private/local endpoint as H4a evidence.

## 1. Establish the target

```powershell
git status --short
git rev-parse HEAD
git show --stat --oneline HEAD
git diff --check HEAD^
```

Expected precondition: tracked worktree clean. The OWNER's separately supplied Grok review may be an
untracked file; do not add, edit, or delete it. Confirm no private transcript/PINN contents, secrets,
cookies, session tokens, or API keys entered the repair.

## 2. Clean mechanical gates

From `app/`:

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
```

From `mcp/`:

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run typecheck
npm.cmd test
```

Record exact exits and test totals. Run `npm.cmd audit` and `npm.cmd audit --omit=dev` in each package;
triage findings without `npm audit fix`, dependency upgrades, or source edits.

## 3. Runtime and asset serving

Test two different app paths and label them correctly:

1. `npm.cmd run dev -- --host 127.0.0.1` must boot without a denied `?raw` widget import, and `/`,
   `/cosmos`, referenced CSS, referenced client JS, and hydration must work.
2. After `npm.cmd run build`, run `npm.cmd start`. Use the exact URL Wrangler prints (on Windows it
   may bind IPv4 while `localhost` resolves to IPv6). This uses Wrangler and
   `dist/server/wrangler.json`; it is the local production analogue. Repeat the HTML/CSS/JS/hydration
   smoke and check `/mcp` on this process.

Do **not** use bare `vinext start` as production evidence on Windows: vinext 0.0.50 has a local
backslash-key `StaticFileCache` defect. A failure there is an upstream diagnostic, not proof that
the generated Worker/Sites `ASSETS` binding fails. Conversely, a build alone is not asset evidence.

For both working paths require:

- `/` and `/cosmos` return styled HTML and become interactive;
- every CSS/modulepreload/client-JS URL referenced by each HTML document returns 200 with the right
  content type;
- no hydration, module-load, CSP, or uncaught-render error appears in the browser console;
- favicon/declared local assets do not 404;
- `OPTIONS /mcp` returns the intended CORS response;
- a real JSON-RPC `initialize` request with `Accept: application/json, text/event-stream` succeeds;
- a body over 64 KiB and a batch over four items are rejected before tool execution.

## 4. MCP adversarial matrix

Re-run [019]'s accepted attacks and add these mandatory cases:

- weather and quantum-field hypotheses refuse with typed `OUT_OF_DOMAIN` before a token is minted;
- exact, case-only, punctuation-only, whitespace-only, and id/class-only duplicate candidates refuse
  with `DUPLICATE_CANDIDATE_MEANING`;
- genuinely different source-strength vs radial-falloff candidates remain accepted;
- `executableInV1=true` on environmental/other meaning refuses;
- `executableInV1=false` on radial-falloff or source-strength meaning refuses;
- fabricated quote, unresolved/duplicate link, authority language, extra fields, forged receipts,
  prediction leakage, client verdict/tolerance, NaN/Infinity, unsupported experiment, and same-class
  revision remain rejected;
- circular remains `NON_DISCRIMINATING`; eccentric remains `DISCRIMINATING`; only deterministic
  output owns those statuses;
- identical valid calls remain byte-stable/idempotent.

Exercise the Apps widget with malformed payloads for **every** stage, including missing objects,
non-array candidates, incomplete candidates, wrong scalar types, malformed reports, and unknown
stages. It must render a neutral unavailable state, never throw, never invent learner/engine
authorship, and retain no credential/network/storage/unsafe-HTML sink.

## 5. Stranger-legibility and one-journey matrix

Test `/` at 1440×900, 1280×800, 1024×768, 821×900, 820×900, 721×900, 720×900, 521×900,
520×900, 390×844, and 375×812. At minimum repeat the critical path at 200% browser zoom. Test
keyboard-only operation and `prefers-reduced-motion: reduce`.

Require all of the following:

- first screen states the learner problem, the three-step job, saved-example provenance, and that no
  live model call occurred; a stranger can say what NOETHER is for before starting;
- CAPTURE reveals one source-linked proposal at a time;
- FORK first shows three plain-language physical worlds, then separately asks changed vs held fixed;
- COMMIT reveals signature, neutral experiment, mechanism, and confidence/summary one at a time;
- no equation, trajectory, GPT prediction, metric, verdict, circular/eccentric outcome, or revision
  result exists in the pre-commit DOM or can be exposed by a query string;
- rejecting/correcting meaning, disabled gates, focus movement, source collapse, replay inspection,
  pause/scrub, revision accept/decline, and transfer order still work;
- no visible text, button, annotation, route label, control, footer, or focus ring overlaps, clips,
  escapes its region, or becomes unreachable at any required viewport/zoom;
- every interactive target is keyboard reachable, visibly focused, and at least 44 CSS px where the
  existing design contract requires it.

Test `/cosmos` through all five steps at the same breakpoint boundaries (1120/1050 is optional;
821/820 and 521/520 are mandatory). Require:

- it begins before meanings, not mid-story, and exposes only one control/action at a time;
- only source/falloff/environment routes appear;
- hidden-correlation pull begins at 30%, reinforcement begins at zero, and the one untested
  continuation changes visible route weight while evidence remains visibly zero;
- no circular trap, reference comparison, discriminating result, or scientific verdict is leaked;
- the analogy limitation stays readable without floating over the SVG;
- SVG uses `xMidYMid meet`; route labels and all controls remain inside the viewport;
- the final link is exactly `/?demo=orbit-v1`; the receiving page truthfully says it restarted the
  same saved phrase and carried no prediction/model/result. Arbitrary cross-route persistence is not
  claimed.

## 6. Static honesty and encoding

- Read source as UTF-8. Do not classify valid curly quotes/arrows as mojibake from Windows PowerShell
  ANSI display; report a defect only if decoded source or browser output is actually corrupted.
- Confirm COSMOS shell/header/dock CSS has no raw color, gradient, shadow, or backdrop blur. The
  narrow causal SVG lens/trajectory gradient/filter exception may remain.
- Confirm the public documentation contains no machine-specific private transcript/PINN path.
- Confirm docs do not call the repaired route deployed/public, do not call MCP receipts
  authentication, and leave H4a/M1-2 open.

## Required report shape

1. Overall `GREEN` or `NOT GREEN`.
2. Explicit PASS/FAIL for Luna [019] S1-1, S1-2, S1-3 and S2-1 through S2-5.
3. Separate mechanical, MCP adversarial, widget, desktop/mobile/zoom, accessibility, security,
   documentation, and external-gate verdicts.
4. Every failure gets severity, exact input/viewport, reproduction, expected behavior, smallest
   repair, and whether it blocks H4a.
5. State plainly that Developer Mode availability, public access, visible GPT-5.6 selection, and a
   hosted trace were not inferred from local success.
