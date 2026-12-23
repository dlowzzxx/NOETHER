# Luna handoff 031 — one-pass museum release-candidate verification

Role: **FRESH CODEX LUNA / VERIFIER**. This is one bounded verification pass, not a repair or review
loop. Verify the commit containing this handoff and record its SHA. Preserve the user-owned untracked
`reviews/021-grok-4.5-exhaustive-m1a-cosmos-review.md`; do not stage, edit, rename, or delete it.

## Authority and scope

Read, in order: `AGENTS.md`, DECISIONS `[035]` and `[039]`–`[040]`, the reset DAG at the top of
`TASKS.md`, `MUSEUM.md`, `PROVENANCE.md`, and `RELEASE.md`. Then inspect the shipped product rather
than trusting those claims.

Allowed:

- read-only source, diff, dependency, asset, and provenance inspection;
- local build, typecheck, lint, tests, dev-host/Worker smokes;
- local browser interaction and screenshots;
- one report at `reviews/032-luna-museum-rc-verification.md` plus one DECISIONS entry and one commit.

Forbidden:

- product/source repairs, dependency changes, cache cleanup, deployment, repository-visibility
  changes, Devpost edits, Developer Mode, ChatGPT connection, API spend, or account/login actions;
- asking another reviewer to re-review the same surface;
- converting unavailable real-browser evidence into a pass.

## Mechanical gates

Run exactly once unless the first invocation fails for an identified environmental reason:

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

Expected local baseline: app 79/79 (72 core + 7 release audits), MCP 12/12, five production routes, request batch overflow 413,
both pinned-data schemas, and no secret/credential/remote-asset/analytics finding. Recompute rather
than copying the expected counts.

## Browser matrix — actual interaction, not source inference

At 1440×900, 1280×720, and 390×844, and at 200% browser zoom, exercise `/`, `/cosmos`, `/lab`,
`/conservation`, and `/mission`. Use keyboard-only navigation for one complete guided tour. Enable
reduced motion and repeat each room's animated endpoint. Capture one screenshot per room at the
smallest viewport plus any defect state.

For every route, report:

1. no horizontal page overflow, clipped text, overlay collision, or content hidden beneath chrome;
2. the first viewport answers “what is this?”, “what can I do?”, and “who is acting?”;
3. the primary action is visible/reachable and controls are at least 44×44 CSS px where applicable;
4. focus is visible, order follows the story, and no keyboard trap exists;
5. prediction/diagnosis remains sealed before reveal, including after refresh/back navigation;
6. reduced motion reaches the same semantic result without waiting through movement;
7. Canvas/SVG has an equivalent readable text result and a usable resize/zoom fallback.

Tour-specific checks:

- Guided order is COSMOS → LAB → CONSERVATION → MISSION → foyer receipt.
- Free exploration does not accidentally enter/advance the guided tour.
- Storage contains only ordered room ids and `tourStep`; inject a scientific/unknown field and prove
  the whole payload is rejected.
- The receipt reports practiced contrasts and never a score, mastery, or learning gain.

## Truth and provenance attacks

- Initial HTML/DOM must not contain sealed COSMOS dominance, corrected PINN metrics, Mission branch
  outcomes/NASA values, or Lab evidence.
- The standalone Lab fixture must never look like a live GPT response.
- COSMOS must say structural analogy and must not imply measured Transformer internals.
- Conservation must keep model export, regenerated analytic reference, reconstruction, and physical
  domain distinct; the e=0.87 case cannot yield `MODEL_FAILURE`.
- Mission must not compute or imply naive 2D-versus-3D NASA trajectory agreement, raw telemetry at
  every sample, flight software, certification, or endorsement.
- Independently hash every shipped NASA/PINN artifact and reconcile it with the adjacent manifests
  and `PROVENANCE.md`; enumerate all `app/public` files and flag any unledgered media.
- Inspect the production network log: no remote font/image, analytics, NASA runtime fetch, paid
  inference, credential relay, or unexpected third-party request.

## Verdict contract

Return `GREEN` only if every mechanical and real-browser gate above has direct evidence. Otherwise
return `NOT GREEN` with a deduplicated S0/S1/S2 table: exact route, viewport/state, reproduction,
expected vs actual, screenshot path, and smallest repair boundary. Unavailable browser capability is
`UNVERIFIED`, not a source defect and not a reason to rerun the audit. Do not repair findings.

H4a hosted GPT-5.6 trace, H5 three-person observation, H6 `/feedback`, H7 owner visual acceptance,
public deployment, video, and Devpost remain explicitly outside this pass.
