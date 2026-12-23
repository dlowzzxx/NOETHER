# [025] Luna focused recheck of bounded repair 56c9480

Status: **NOT GREEN**. No new S0 was found. The required all-gates GREEN condition is not met because the exact dev-host rerun failed, the npm audit endpoints were unavailable, the repaired production run recreated an obsolete `dist/server/.wrangler` temporary tree, and the browser backend could not provide genuine 200% zoom, Tab traversal, or reduced-motion emulation. H4a remains open.

## Scope and boundary

- Target was exact commit `56c94809b0915083a098c0fa5b76c4109a7d03d1` (`56c9480`), checked against `reviews/024-luna-023-focused-recheck.md` and prior report `reviews/023-luna-bounded-repair-verification.md`.
- No source, planning, product, deployment, visibility, Developer Mode, ChatGPT connection, or API-spend action was performed.
- The stale app-owned Wrangler/Miniflare branches left by [023] were stopped before the recheck. The production Worker tree started for this recheck was also stopped at the end; only the app-local `node`, Wrangler `esbuild`, and Cloudflare `workerd` processes were targeted. Unrelated Node processes were left running.
- The verifier-generated empty `.vite` cache and the empty `app/dist/server/.wrangler` temporary cache tree were removed after their processes were stopped. The owner-supplied untracked `reviews/021-grok-4.5-exhaustive-m1a-cosmos-review.md` was not edited or staged.

## Mechanical gates

| Exact check | Result | Evidence |
|---|---|---|
| App `npm.cmd ci` | PASS | Exit 0; 563 packages added. npm reported 13 audit advisories, handled separately below. |
| App typecheck | PASS | `npm.cmd run typecheck` exit 0. |
| App lint | PASS | `npm.cmd run lint` exit 0. |
| App tests | PASS | `npm.cmd test` exit 0; production build completed and 33/33 tests passed. |
| App `smoke:dev-host` | FAIL / UNVERIFIED | The exact `npm.cmd run smoke:dev-host` rerun, including a clean rebuild, did not fetch `127.0.0.1:3000`. Output showed the exact `vinext dev --hostname 127.0.0.1 --host 127.0.0.1` command and `Local http://127.0.0.1:3000`, followed by `Unable to fetch Request.cf; AggregateError [EACCES]` and `Vinext did not bind 127.0.0.1:3000`. An earlier attempt passed, but the focused recheck's clean reruns did not. |
| App `smoke:worker` | PASS | Exact script output: `NOETHER production Worker smoke passed at http://127.0.0.1:8787: batch=413, page=200.` |
| App online audit | UNVERIFIED | Both `npm.cmd audit` and `npm.cmd audit --omit=dev` failed at `https://registry.npmjs.org/-/npm/v1/security/audits/quick` with `npm error audit endpoint returned an error`. No offline substitution was used. |
| MCP `npm.cmd ci` | PASS | Exit 0; 99 packages added and 0 vulnerabilities reported by install. |
| MCP typecheck | PASS | `npm.cmd run typecheck` exit 0. |
| MCP tests | PASS | `npm.cmd test` exit 0; 12/12 tests passed. |
| MCP online audit | UNVERIFIED | Both exact audit commands failed at the same npm audit endpoint with `npm error audit endpoint returned an error`. |

## Transport and persistence topology

- The exact production smoke returned the required five-message batch response `413` and left Worker `/` healthy with `200`.
- A manually started production analogue also served `http://127.0.0.1:8787/` with `200`.
- The intended persistent location existed at `app/.wrangler/production-state`.
- During the production Worker run, after the old `app/dist/server/.wrangler` directory had been removed, Wrangler recreated `app/dist/server/.wrangler/tmp/dev-exTnVS`. It contained only empty directories at cleanup, but this is still the obsolete generated cache topology the focused handoff required not to be recreated. After stopping the Worker tree, the empty tree was removed. This is a focused state-path FAIL, not evidence that production persistence was lost.

## COSMOS

| Check | Result | Evidence |
|---|---|---|
| Step 0 hides meanings | PASS | Visible DOM had none of `SOURCE IS WEAKER`, `DISTANCE LAW CHANGES`, `ENVIRONMENT INTERFERES`, or `EVIDENCE ADDED ON THIS PAGE` before reveal. |
| Step 1 responsive labels | PASS | After reveal, all three labels were inside the visual at `1024x768`, `721x900`, `720x900`, `520x900`, `390x844`, and `375x812`; `scrollWidth` equaled `innerWidth` at every size. |
| Step 3 evidence counter | PASS | The journey showed numeric `0` and the continuation explicitly said `Still zero evidence.` |
| Compact `720x450` | PASS | `scrollWidth=720`; SVG was `x=259.2..704`, caption bottom was `360`, labels stayed inside the SVG, and the action occupied `y=369..450` without horizontal escape or clipped labels. |
| Actual 200% browser zoom | UNVERIFIED | Two browser zoom shortcuts did not change `devicePixelRatio=1`, `visualViewport.scale=1`, or provide a browser zoom state. Compact viewport evidence was not substituted for actual zoom. |

## NOETHER mobile and honesty gates

- At `390x844`, every exercised visible enabled target was at least 44 CSS pixels in both dimensions: WHY `44x44`, source toggle `375x44`, review buttons `97x44`, correction input `295x44`, contrast inputs `184.9x44`, prediction choices `157.5x60`, neutral-test choices `317x68`, mechanism textarea `317x117`, confidence choices `56.4x44`, run/pause controls `317x44`, range input `177x44`, and the artifact inspector Close button `56x44`.
- At `375x812`, the visible enabled controls measured in the exercised state had a minimum dimension of 44 CSS pixels; WHY was `44x44`, the source toggle `375x44`, and the mechanism textarea `317x96`. No horizontal overflow was present (`scrollWidth=375`).
- Before prediction lock, at the COMMIT stage, removing only `[data-frozen-learner-source]` from the inspected visible DOM yielded exactly the canonical utterance `I have this eccentric orbit dataset. What if gravity is a little different around this orbit?`. The remaining learner-facing DOM had no equation content, trajectory, RMSE, verdict, `NON-DISCRIMINATING`, `DISCRIMINATING`, circular trap, eccentric probe, semantic revision, or `GPT prediction`. Learner-facing `PREDICTION` remained and was allowed by the handoff. During CAPTURE, `GPT map` was absent from the inspectable belief-replay content. PASS.
- The adversarial circular run reached 100% and reported `NON-DISCRIMINATING · BELOW THRESHOLD`; its text stated that the lines overlap and that the test cannot tell the worlds apart. The range control remained a 44px target. The full keyboard-only traversal requirement was not certifiable: repeated Tab input left focus on `BODY` in this browser backend. The artifact-specific subchecks did pass: opening the Prediction artifact focused `CLOSE` (`56x44`), Escape closed it, and focus returned to the `05 PREDICTION` trigger.
- Reduced-motion runtime emulation was unavailable. Runtime evidence was `matchMedia('(prefers-reduced-motion: reduce)').matches=false` and `no-preference=true`; the source media query exists, but source inspection is not a runtime reduced-motion pass. Result: UNVERIFIED.

## Final disposition

**NOT GREEN.** The local app/MCP typecheck, lint, test, Worker 413/200 smoke, COSMOS step-zero/reveal geometry, mobile target sizing, pre-lock honesty boundary, overlap behavior, artifact focus/escape behavior, and generated-cache cleanup passed or were completed as recorded. The focused recheck cannot close because the exact dev-host rerun failed, both exact online audit pairs were unavailable, the prohibited old `dist/server/.wrangler` temporary topology reappeared during the Worker run, and actual zoom, complete keyboard traversal, and reduced-motion runtime gates were unverified. H4a remains open.
