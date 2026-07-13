# TASKS.md

## M-1 — Pre-planning and close gate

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
- [x] **P4** Re-close IDEA SELECTION after the P3 PASS and integrate the Official Rules.
      Evidence: `RULES.md`; BRIEF official rubric and Education track; DECISIONS [007].

## Human/external blockers

- [x] **H0a** `[H]` Age — OWNER states they are 18. Final legal-age interpretation still
      follows Official Rules when published.
- [ ] **H0b** `[H]` Country eligibility — OPEN. Live Devpost uses an inclusion list tied to
      **country of residence**, not a blocked-country list. Albania is included; Kosovo is not.
      OWNER reports Albanian citizenship, but citizenship alone does not establish residence.
      Use truthful registration data and seek written Devpost/OpenAI confirmation if residence
      is not unambiguously included. **Does not block building; does block a prize-eligibility
      claim.**
- [x] **H1** `[H]` Official Rules captured: eligibility, IP/license, team rules, required
      artifacts, Codex/GPT-5.6 requirements, demo/repository requirements, judging schedule,
      prizes, and credit terms. Evidence: `RULES.md`; BRIEF.md; DECISIONS [007].
- [x] **H2** `[H]` Select **Education**. NOETHER's learner, interaction, demonstrated outcome,
      and impact case are educational; this is a cleaner fit than Developer Tools.
- [x] **H3a** `[H]` Submit the $100 OpenAI credit request. OWNER reports submission completed
      2026-07-13 before the 2026-07-17 12:00 PT request cutoff.
- [ ] **H3b** `[H]` Confirm approval and receipt of the $100 credits. Record the grant date and
      account expiry (**2026-07-31**) without recording credentials. This does not block local
      scaffolding or deterministic development.
- [ ] **H4** `[H]` Verify platform access end-to-end: API key live and one trivial GPT-5.6 call
      succeeds. Record model identifier and response; never commit credentials.
- [ ] **H5** `[H]` Lightweight problem validation: capture at least three short learner or
      educator reactions to the concrete job in BRIEF.md. Record exact current workaround,
      when they would use it, and which artifact would make it useful. KeplerLab follow-up
      messages count only if they address this job. This may run alongside M0.
- [ ] **H6** `[H]` Preserve the required Codex Session ID: build the majority of core
      functionality in one identifiable Codex task, run `/feedback`, and record the resulting
      Session ID for the Devpost submission. Do not leave this until the final hour.

## M0 onward — hour-zero gate **OPEN**

H1 and H2 are complete. Run PLAYBOOK §5.2 now: discovery interrogation → SPEC with
script-verified golden examples → executable TASKS DAG → DESIGN point of view/reference → one
narrow adversarial planning pass → close → M0. H0b affects prize eligibility, not permission to
build. H3b/H4 block the live GPT call, not deterministic work or product scaffolding.

Provisional milestone shape:

- **M0 Walking skeleton:** deployed text → GPT candidate ASTs → validated trivial simulation →
  visible result.
- **M1 Golden path:** exact eccentric ε demo, named synthetic benchmark, status report, revision
  loop, and frozen DEMO.md.
- **M2 Wow:** side-by-side physical interaction plus claim-lineage trace.
- **M3 Depth/honesty:** malformed hypotheses, out-of-domain refusal, solver disagreement,
  provenance and tolerance disclosure.
- **M4 Polish/pitch:** visual-system pass, fallback video, timed pitch, submission artifacts.

## Submission lane — cannot be compressed into the final hour

- [ ] **S1** English Devpost story: inspiration, what it does, how built, challenges,
      accomplishments, learning, and next steps.
- [ ] **S2** Public YouTube demo, with audio, **under 3:00**, showing the working golden path and
      explicitly explaining how both Codex and GPT-5.6 were used.
- [ ] **S3** Repository URL: public with an appropriate license, or private and shared with
      `testing@devpost.com` and `build-week-event@openai.com`.
- [ ] **S4** README collaboration account: Codex acceleration; OWNER product/engineering/design
      decisions; material GPT-5.6/Codex contribution; prior-vs-new work disclosure.
- [ ] **S5** Working deployment freely accessible through judging end on 2026-08-05.
- [ ] **S6** `/feedback` Codex Session ID (H6), accurate Built With tags, repository URL, demo
      URL, track, screenshots, and all fields entered before deadline.
- [ ] **S7** License/media/privacy audit: original work, compatible dependencies and dataset
      licenses, no copyrighted music or unauthorized third-party marks, no secrets in history.

Standing rules: deploy day one; rubric becomes acceptance criteria; verification never
compresses; the last 10% belongs to M4; CORE/STRONG/LUXURY in BRIEF.md is frozen.
