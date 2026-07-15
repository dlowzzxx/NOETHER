# RELEASE.md — release-candidate evidence matrix

Status: **LOCAL CORE GREEN; OWNER/REAL-BROWSER GATES OPEN.** This is a single convergence ledger, not
a request for repeated review loops.

## Current checkpoints

| Surface | Evidence | Status |
|---|---|---|
| Museum shell + Lab reset | commit `bb3a53e` | green checkpoint |
| Artemis engine + NASA reference | commit `6a3faef` | green checkpoint |
| Corrected PINN evidence | commit `eee5947` | green checkpoint |
| Four-room museum integration | commit `9c19ac4` | green checkpoint |
| App build / full local suite | production build + 78/78 (71 core + 7 release audits) | green |
| Release-surface audit | 7/7 asset, remote-resource, unsafe-HTML, credential, secret, analytics, keyboard, link, performance checks | green |
| MCP companion | 12/12 + typecheck | green |
| TypeScript / ESLint | app typecheck + full lint | green |
| Dev host | five routes; initial scientific results sealed | green |
| Production Worker | MCP batch=413; five routes; two pinned schemas; state topology | green |

## Browser/reflow matrix

| Gate | Evidence | Status |
|---|---|---|
| 1280×720 initial COSMOS | zero horizontal offenders; zero undersized controls; action visible | pass |
| 1280×720 initial Conservation | zero horizontal offenders; zero undersized controls; action visible | pass |
| 1280×720 initial Mission | zero horizontal offenders; zero undersized controls; commit visible after compact-height repair | pass |
| 1440×900 foyer/Lab | earlier bounded browser pass | pass |
| 390×844 all rooms | CSS/source contracts only | **Luna/OWNER real-browser gate** |
| 200% zoom all rooms | one-column contracts only | **Luna/OWNER real-browser gate** |
| keyboard-only full tour | semantic controls present; click backend unavailable | **Luna/OWNER gate** |
| reduced motion | CSS + stable endpoint contracts | **Luna/OWNER real-browser gate** |
| screenshots | in-app capture backend unavailable in this pass | **VERIFIER gate** |

The browser backend could navigate, expose semantic DOM, and measure bounds but could not capture
screenshots or complete click automation. Those rows remain open; they are not relabeled pass.

## Performance snapshot

- Production build completes successfully with five routes.
- Largest executable client files before compression: framework 189,805 bytes; Conservation room
  165,406 bytes; shared index 82,441 bytes; Lab 64,267 bytes.
- Pinned prior model exports total about 1.37 MB but are static provenance/evidence assets and are not
  fetched by the initial route.
- The Mission branch ensemble is deterministic and frozen at module load; focused reconstruction is
  tens of milliseconds in the Node test environment.
- No runtime analytics, remote font, remote image, NASA fetch, paid inference, database, or account
  request occurs in the standalone museum.

## External/owner gates

- **H4a:** public HTTPS endpoint + Developer Mode + visibly selected GPT-5.6 Sol hosted trace.
- **H5:** three real learner observations using `OBSERVATIONS.md`; no invented results.
- **H6:** `/feedback` in `CORE-CODEX-01` and preserve Session ID.
- **H7:** owner working-product visual review at RC.
- **H10:** feature freeze 2026-07-20 18:00 through 2026-07-21 18:00 CEST.
- Public deployment, repository visibility, video, and Devpost mutations require owner action/approval.

## Goal completion audit

| Objective requirement | Strongest current evidence | Finding |
|---|---|---|
| Museum shell, `/lab`, Director, authorship, no scientific cross-room state | commits `bb3a53e`, `9c19ac4`; SSR and tour-state attacks | locally implemented; Luna/owner visual gate open |
| Causal COSMOS valley/horizon | deterministic six-state interaction + sealed SSR + reduced-motion/SVG text contract | locally implemented; real mobile/zoom/keyboard evidence open |
| Artemis port + pinned NASA reference | `6a3faef`, exact three hashes, deterministic mission tests, scoped EME2000 lane | locally green; real browser gate open |
| Corrected PINN evidence autopsy | `eee5947`, deterministic regeneration, analytic Kepler authority, quarantine tests | locally green; real browser gate open |
| Integrated guided tour | ordered route-state tests and non-scientific receipt | locally green; complete keyboard walkthrough open |
| Full regression/provenance/security matrix | app 78/78, MCP 12/12, app/MCP typecheck, lint, dev/Worker smokes | mechanical matrix green; Luna one-pass matrix open |
| Genuine hosted GPT-5.6 MCP trace | public endpoint code and official four-tool companion | **missing; H4a owner/public-account gate** |
| Three formative learner observations | blank, non-leading `OBSERVATIONS.md` protocol | **missing; H5 requires three real people** |
| Codex `/feedback` evidence | majority core commits in this task; technical task id recorded in runbook | **missing; H6 owner UI action** |
| Public unrestricted build | Sites project configured; local production Worker green | **missing; owner public-deployment approval** |
| Under-2:57 public demo | exact 2:55 shot draft with truth checks | **not stopwatch/recording evidence; owner + H10 gate** |
| Devpost package | English story/tags/tagline/prior-work/claim boundaries drafted | URLs, screenshots, video, Session ID, repo access and final submit remain owner gates |

No row with missing or indirect evidence is counted complete. `OWNER-RUNBOOK.md` is the sole external
execution sequence; it supersedes ad-hoc chat instructions but not the Official Rules.

## RC disposition rule

Do not add a fifth room, free camera, voice, N-body mode, arbitrary domains, live training, accounts,
or an API fallback. Fix only a reproduced defect, a real learner-observation failure, scientific
dishonesty, accessibility, security, performance, or release-copy inconsistency.
