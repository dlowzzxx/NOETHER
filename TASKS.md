# TASKS.md

## M-1 — Pre-planning and reopened close gate

- [x] **P0** Record Grok 4.5's fresh IDEA review without hiding the reopened verdict.
      Evidence: `reviews/004-grok-4.5-idea-review.md`; DECISIONS [004].
- [x] **P1** Machine-verify the exact ε demo rather than borrowing the μ counterexample.
      Evidence: `node evidence/epsilon_precession_test.js` passes; eccentric ε=0.1 precession
      0.35298 rad/orbit; circular trap reproduced; DECISIONS [005].
- [x] **P2** Correct the frozen demo, status taxonomy, full rubric, concrete user job, and
      GPT-5.6 load-bearing contract. Evidence: BRIEF.md; DECISIONS [005].
- [x] **P3** Narrow cold close-gate review of the corrected diff only. Verify: no new S0;
      demo parameters match script; GPT compiler/revision loop is materially necessary;
      user job is credible enough to build. No new broad idea search.
      Evidence: `reviews/006-fable-p3-close-gate-review.md`;
      `python evidence/p3_epsilon_crosscheck.py` ALL CHECKS PASS (0.352952 rad/orbit converged,
      0.008% from JS; circular trap exact); DECISIONS [006]. **Verdict: PASS** — no new S0; two
      S2 SPEC obligations filed; re-close of IDEA SELECTION is a one-line OWNER/PLANNER action.

## Human/external blockers

- [x] **H0a** `[H]` Age — OWNER states they are 18. Final legal-age interpretation still
      follows Official Rules when published.
- [ ] **H0b** `[H]` Country eligibility — OPEN. Live Devpost uses an inclusion list tied to
      **country of residence**, not a blocked-country list. Albania is included; Kosovo is not.
      OWNER reports Albanian citizenship, but citizenship alone does not establish residence.
      Use truthful registration data and seek written Devpost/OpenAI confirmation if residence
      is not unambiguously included. **Does not block building; does block a prize-eligibility
      claim.**
- [ ] **H1** `[H]` Read Official Rules verbatim the moment they post
      (`openai.devpost.com/rules`); capture eligibility, IP/license, team rules, required
      artifacts, Codex requirements, demo video/repository requirements, judging schedule, and
      token terms in BRIEF.md + DECISIONS.
- [ ] **H2** `[H]` Capture the track/category list, choose the track, and record why.
- [ ] **H3** `[H]` Submit the token request when the form opens; insert the chosen track into
      the application draft.
- [ ] **H4** `[H]` Verify platform access end-to-end: API key live and one trivial GPT-5.6 call
      succeeds. Record model identifier and response; never commit credentials.
- [ ] **H5** `[H]` Lightweight problem validation: capture at least three short learner or
      educator reactions to the concrete job in BRIEF.md. Record exact current workaround,
      when they would use it, and which artifact would make it useful. KeplerLab follow-up
      messages count only if they address this job. This may run alongside M0.

## M0 onward — hour-zero gate

Full hour-zero remains blocked on **H1 + H2**, not on H0b. When rules and tracks land, run
PLAYBOOK §5.2: discovery interrogation → SPEC with script-verified golden examples → executable
TASKS DAG → DESIGN point of view/reference → one narrow adversarial planning pass → close → M0.

Provisional milestone shape:

- **M0 Walking skeleton:** deployed text → GPT candidate ASTs → validated trivial simulation →
  visible result.
- **M1 Golden path:** exact eccentric ε demo, named synthetic benchmark, status report, revision
  loop, and frozen DEMO.md.
- **M2 Wow:** side-by-side physical interaction plus claim-lineage trace.
- **M3 Depth/honesty:** malformed hypotheses, out-of-domain refusal, solver disagreement,
  provenance and tolerance disclosure.
- **M4 Polish/pitch:** visual-system pass, fallback video, timed pitch, submission artifacts.

Standing rules: deploy day one; rubric becomes acceptance criteria; verification never
compresses; the last 10% belongs to M4; CORE/STRONG/LUXURY in BRIEF.md is frozen.
