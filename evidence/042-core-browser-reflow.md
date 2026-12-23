# Evidence 042 — CORE implementation-browser reflow checkpoint

Role: **CORE-CODEX-01 implementation check, not an independent verifier.** This record closes only
reproduced implementation defects. It does not certify H4a, H5, H6, H7, public deployment, actual
200% page zoom, runtime reduced motion, or the complete keyboard-only guided tour.

## Rendered matrix

The in-app browser rendered and measured all five routes at 390×844, 1280×720, and 1440×900. After
the bounded repairs below, every route had zero horizontal page overflow, zero detected clipped text,
and zero visible applicable controls below 44×44 CSS px. The Director and a reachable primary action
were present in the initial mobile viewport.

A 720×450 viewport was also exercised as a **structural proxy** for a 200% zoom reflow. It had no
detected overflow, clipping, undersized applicable controls, or invalid scroll container. This is not
actual browser-zoom evidence and must not be reported as such.

## Reproduced defects and repair boundary

- COSMOS mobile initially placed its action near y=1288 after a long semantic equivalent. A shared,
  state-synchronous mobile action dock now appears before that long figure; the settled control is at
  y=667–719 in the 390×844 viewport.
- Conservation mobile initially placed prediction controls near y=1242. Its same shared prediction
  fields now appear before the sealed actor/evidence cards; the settled controls occupy y=556–746.
- Mission mobile initially showed the sealed instrument before the learner decision. In prediction
  phase only, the decision panel now orders first; controls occupy y=546–802.
- Lab rendered the ungrammatical claim “I expect the orbit to precesses.” A typed display map now
  renders “precess” while preserving the frozen signature value.

No scientific constants, deterministic engines, evidence values, authority boundaries, room state
machines, or cross-room storage contracts changed.

## Interaction evidence

- Mission: committed nominal / ARRIVE, then revealed the model's RETURN branch and all three text
  equivalents.
- Conservation: committed a culprit and reason, then revealed the evidence metrics.
- COSMOS: completed release, field freeze, prediction commitment, evidence-free repetition, named
  test, and horizon crossing.
- Lab: completed both the eccentric DISCRIMINATING and circular NON_DISCRIMINATING experiments.
- Rooms and Source dialogs: focus enters the close control; Tab and Shift+Tab wrap; Escape closes;
  focus returns to the correct opener.
- Browser console: no warnings or errors during the final route pass.

The browser backend did not dispatch default Enter activation for the guided-tour link after the
documented keyboard alternatives were exhausted. Actual page zoom and runtime reduced-motion
emulation were also unavailable. Those three capabilities remain `UNVERIFIED`; no rerun is requested.

## Captures

Settled room captures live outside the repository at:

`C:\dev\BuildWeek\noether-release-evidence\browser-a3f4956\`

The useful final mobile frames are `foyer-mobile-initial.png`, `cosmos-mobile-reflow-final-top.png`,
`lab-mobile-result.png`, `conservation-mobile-reflow-settled.png`, and
`mission-mobile-reflow.png`. They are implementation evidence, not owner-selected submission assets.

## Mechanical convergence

- app production build and suite: 79/79 pass (72 core + 7 release audits);
- app lint: pass;
- app typecheck: pass;
- dev-host smoke: five routes pass with sealed initial evidence;
- production-Worker smoke: MCP gate, five routes, pinned data, and generated-state checks pass;
- MCP remained unchanged from the preceding 12/12 + typecheck checkpoint.

No deployment, push, repository visibility change, Developer Mode/plugin action, account login, API
spend, `/feedback`, learner observation, video upload, or Devpost mutation occurred.
