# AGENTS.md — NOETHER project constitution

This file supersedes generic conventions for this repository. `PLAYBOOK.md` remains the operating
system; this file instantiates it for NOETHER.

## Cold-session reading order

1. `AGENTS.md`
2. `BRIEF.md`
3. `CURIOSITY-ENGINE.md`
4. `INTERACTION.md`
5. `WORKSPACE.md`
6. `PARKING.md`
7. `GOAL-RESET-3.md` when a Reset-3 goal is active
8. `MUSEUM.md` (rejected museum prototype history only)
9. `EDUCATION.md`
10. `SPEC.md`
11. `M1-ARCHITECTURE.md` when the task touches GPT transport, Apps SDK, MCP, or API fallback
12. `COSMOS.md`, `PINN-REVIVAL.md`, and `PROVENANCE.md` when the claimed task touches those surfaces
13. `TASKS.md`
14. `DESIGN.md`; the two design-reference HTML files are rejected history, not source law
15. `RULES.md`
16. newest entries in `DECISIONS.md`
17. only the files named by the claimed task

Do not re-open broad idea selection. It closed in DECISIONS [007]. Reviews after planning close
attach to a named diff or milestone gate.

## Roles

| Role | Owns | Forbidden |
|---|---|---|
| OWNER | frozen-law approval, scope cuts, accounts, credentials, user evidence, pitch | invented facts or untruthful submission data |
| PLANNER | SPEC/DESIGN/DAG and review integration | implementation or self-certification |
| EXEC-ENGINE (Codex only) | schemas, validators, solvers, metrics, tests | UI styling or changing frozen thresholds |
| EXEC-PRODUCT (Codex only) | API orchestration, interaction state, UI, deployment | generated executable code or moving verdict authority into GPT |
| REVIEWER | concrete S0–S2 findings against a named plan/diff | implementation |
| VERIFIER | independently run ACs and attack boundary cases | fixes or rubber stamps |

## Numbered project laws

1. **Constitution:** “Intuition proposes. GPT-5.6 formalizes. Computation attacks. Evidence
   decides what survives.”
2. GPT output is untrusted data. The engine accepts only a strict, versioned AST; it never
   executes model-generated code, expressions, HTML, or shell text.
3. GPT may propose interpretations and revisions, but cannot set, alter, or narratively override
   a validator, solver, metric, tolerance, provenance field, or verdict.
4. Internal consistency is never presented as empirical correctness. Reference-model agreement
   is visually dominant over invariant drift.
5. Every result names reference provenance, synthetic/observational status, domain, interval,
   metric, tolerance, and fitted-vs-held-out status.
6. **Executable scope is adapter-bounded.** GPT may map any learner question conceptually, but it
   may configure a live world only through a strict, versioned, allowlisted world adapter. An
   unsupported domain stays in the editable constellation and fails honestly; it never triggers
   invented mathematics, generated code, or a nearby simulation disguised as an answer.
7. Model transport is explicit. The primary ChatGPT App/MCP path accepts no OpenAI credential and
   never borrows ChatGPT cookies or session tokens. Any optional Responses API secret stays
   server-side and outside git, behind a hard request/output/global-budget fence.
8. The deterministic golden path must work from a checked-in fixture when API access is absent.
   The submission demo must additionally prove a real GPT-5.6 call before recording.
9. No overall “true,” “correct,” “validated,” or celebratory discovery badge exists.
10. Private chats outside this repo never enter git. Selected prior Artemis/PINN code or data may
    enter only through `PROVENANCE.md`: exact source, classification, hash, license/permission,
    transformation, prior-vs-new disclosure, and honest public label are mandatory. Old pages,
    unsafe claims, unclear assets, and unlicensed music do not enter.
11. Design tokens in `DESIGN.md` are law for shared UI chrome. The primary surface is a playable
    scientific instrument: direct manipulation and causal feedback precede prose. A code-native
    phenomenon layer may use Canvas/WebGL/SVG depth, glow, or lensing only when it encodes the
    simulated subject and has an accessible semantic fallback.
12. Every implementation task preserves the Reset-3 path once the replacement vertical slice
    exists: question → editable map → playable world → measurement → connection.
13. Work in light mode on `main` while one execution session is active. Commit meaningful tested
    checkpoints; keep unfinished replacement routes behind flags so named slices remain buildable.
    Atomic intermediate commits need not be public releases. Switch to claim/branch mode before
    parallel execution.
14. A task is `[R]` after implementation evidence and `[x]` only after independent verification.
15. **Codex provenance is a build invariant.** `CORE-CODEX-01` (this Codex task) is the designated
    core implementation task and must contain the majority of M0–M3 functionality. All EXEC work
    happens in Codex tasks and is attributed truthfully. Fable/Grok may plan or review; a fresh
    Codex Luna task may verify; non-Codex sessions never implement core product code. Run
    `/feedback` from `CORE-CODEX-01` before submission and preserve its Session ID.
16. **Learner agency is a build invariant.** GPT cannot silently rewrite the learner's frozen words,
    choose which branch matters, author a prediction, or turn an analogy into evidence. Free play is
    immediate. Prediction-before-reveal gates only a learner-created recorded experiment—not every
    click, trajectory, camera move, or exploratory parameter change.
17. A result may be `NON_DISCRIMINATING` even when traces overlap and reference agreement passes.
    Never convert “the test cannot distinguish these worlds” into support for a hypothesis.
18. Exact learner quotes are validated against an immutable request snapshot, never against a GPT-
    returned copy. Learner edits are overlays; original learner and GPT snapshots are append-only.
19. Recorded experiments preserve an immutable lineage: learner question and graph → chosen world
    configuration → prediction → deterministic run → scoped measurement → learner response → any
    GPT proposal. Completed evidence is inspect-only; exploration state remains freely reversible.
20. **Workbench coherence is a build invariant.** `LEARNER / GPT / SIMULATION / SOURCE` remain
    visually and structurally distinct. The constellation is the navigation and memory surface;
    playable worlds are instruments opened from supported nodes, not disconnected rooms or
    spectacles. A measured result returns to the map with model, domain, and provenance attached.
21. Reviews are evidence, not a treadmill. One bounded independent check follows a merged milestone.
    A capability-unavailable browser observation is routed once to the OWNER/real browser and is not
    repeatedly relabeled as a source failure.
22. **Usefulness and experiential parity are build invariants.** A passing state machine, build,
    route smoke, or bounding-box audit cannot certify a product the OWNER cannot understand or use.
    When Build Week extends prior interactive work, acceptance compares the lived interaction—not
    only equations or outputs—with the original. Removing camera, live runtime, manipulation,
    feedback, or learner agency requires an explicit OWNER decision.
23. **Experiential verdicts require naive humans.** Builders and context-saturated reviewers may
    report mechanics, honesty, parity, feasibility, and risks; they may not certify “good,” “fun,”
    “legible,” or “would use.” The OWNER plus an unbriefed target learner own that gate.
24. **Comparisons are never rigged for story.** Model architecture, splits, seeds, domains, metrics,
    and baselines freeze before result inspection. Every seed and `NON_DISCRIMINATING` outcome is
    reportable. No baseline is required to fail and no structured model is required to win.

## Current owner direction — reset 3

Reviews 035/036 are adjudicated by `CURIOSITY-ENGINE.md` Section 0 and DECISIONS [050]. Until the
OWNER activates `GOAL-RESET-3.md`, work is planning-only. Execution begins with one complete
question → constellation → configured world → measurement → constellation loop, live Artemis parity,
and the playable prior-PINN comparison. The current public museum remains a rejected prototype and
regression source. No verifier is called before OWNER-VERTICAL-3 includes the OWNER and one naive
learner. Human unavailability never idles independent work.

## Ambiguity procedure

1. If ambiguity changes a frozen law, schema, threshold, evidence claim, money/usage cap, or
   submission fact: stop, log it, and ask OWNER.
2. If it is opinion-space: choose the most reversible option, record the rejected alternative,
   and proceed.
3. Never invent a requirement or a fact about a user, judge, dataset, API, or physical system.

## Milestone gates — reset 3

- **Planning close (RESET-3):** the OWNER activates the adjudicated persistent goal.
- **Useful vertical slice:** the OWNER can enter a question, edit its map, immediately manipulate a
  world, fly live Artemis, and change a launch in the Neural Orbit Lab without briefing. No verifier
  runs before this gate.
- **Playable parity:** guided and custom Artemis plus the prior PINN interaction meet every parity
  item in `CURIOSITY-ENGINE.md`; scientific corrections remain intact.
- **Model depth:** the Hamiltonian radial-law learner has reproducible multi-seed, held-out evidence
  and browser inference; it is compared against both the prior PINN and a named reference.
- **GPT integration:** real GPT-5.6 maps an unrehearsed question, bridges concepts, configures only a
  supported world, and challenges a claim through official MCP without owning a numerical verdict.
- **Release:** OWNER acceptance, three observed learners, bounded independent verification,
  provenance/security/accessibility/performance evidence, public replacement build, <3-minute
  truthful video, `/feedback` Session ID, and Devpost package are complete.

## Standard commands

Run from repository root unless noted.

```text
node evidence/hour_zero_golden.js
node evidence/epsilon_precession_test.js
node --check evidence/hour_zero_golden.js
cd app && node node_modules/vinext/dist/cli.js build
cd app && node --test tests/rendered-html.test.mjs
```

The direct vinext command is portable while the untouched starter's POSIX environment-prefix
scripts are pending M0-0 cleanup. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.
Never commit `.env*`.

## Bootstrap prompts

### EXEC

> Read AGENTS.md in order. Claim exactly one highest-priority unblocked task in TASKS.md. Work in
> the named lane inside a Codex task, implement its AC with tests, run the full relevant suite,
> mark it [R], append a DECISIONS entry, and commit the green state. In a normal task, hand off there;
> while an active `/goal` names the Curiosity Engine end state, continue to the next highest-priority
> unblocked Reset-3 task after the checkpoint instead of stopping. If this is core product
> work, continue in designated task CORE-CODEX-01 unless its handoff explicitly says otherwise.
> After DECISIONS [050], follow the Reset-3 DAG at the top of TASKS, `GOAL-RESET-3.md`, and
> `CURIOSITY-ENGINE.md`; older
> museum scope fences are historical. Preserve reusable scientific/evidence boundaries, but do not
> preserve a rejected interaction merely because old tests encode it. Do not transfer core
> implementation to a non-Codex model.

### REVIEWER

> Read AGENTS.md and the planning diff named by OWNER. You never implement. Assume NOETHER lost:
> find concrete failure scenarios in the GPT necessity, deterministic authority boundary,
> numerical metrics, DAG dependencies, demo, design, deployment, and rubric coverage. Severity
> S0–S2; no finding without exact input/steps/wrong outcome. Recompute golden numbers independently.

### VERIFIER

> Read AGENTS.md and verify task {id}. Never fix. Run every listed test and each AC directly;
> attack malformed input and boundary values. Append PASS or FAIL to DECISIONS with evidence.
