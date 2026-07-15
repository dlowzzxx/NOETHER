# AGENTS.md — NOETHER project constitution

This file supersedes generic conventions for this repository. `PLAYBOOK.md` remains the operating
system; this file instantiates it for NOETHER.

## Cold-session reading order

1. `AGENTS.md`
2. `BRIEF.md`
3. `MUSEUM.md`
4. `EDUCATION.md`
5. `SPEC.md`
6. `M1-ARCHITECTURE.md` when the task touches GPT transport, Apps SDK, MCP, or API fallback
7. `COSMOS.md`, `PINN-REVIVAL.md`, and `PROVENANCE.md` when the claimed task touches those rooms
8. `TASKS.md`
9. `DESIGN.md`; the two design-reference HTML files are rejected history, not source law
10. `RULES.md`
11. newest entries in `DECISIONS.md`
12. only the files named by the claimed task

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
6. The **GPT compiler/lab** domain is nondimensional 2D central-force mechanics only. Out-of-domain
   language fails honestly; it never triggers invented mathematics. Separately versioned museum
   rooms may execute only their fixed, tested engines and named datasets: Earth–Moon mission
   mechanics in `/mission`, measured/recomputed PINN evidence in `/conservation`, and a labeled
   semantic analogy in `/cosmos`. No room launders scope or verdicts into another.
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
11. Design tokens in `DESIGN.md` are law for shared UI chrome. A code-native phenomenon layer may
    use bounded shader/Canvas color, depth, glow, or lens distortion only when it encodes the room's
    causal subject and has an accessible fallback. The forbidden-list items remain automatic
    failures everywhere else.
12. Every implementation task preserves the M1 demo path once `DEMO.md` exists.
13. Work in light mode on `main` while one execution session is active; commit every green state
    within 20 minutes. Switch to claim/branch mode before parallel execution.
14. A task is `[R]` after implementation evidence and `[x]` only after independent verification.
15. **Codex provenance is a build invariant.** `CORE-CODEX-01` (this Codex task) is the designated
    core implementation task and must contain the majority of M0–M3 functionality. All EXEC work
    happens in Codex tasks and is attributed truthfully. Fable/Grok may plan or review; a fresh
    Codex Luna task may verify; non-Codex sessions never implement core product code. Run
    `/feedback` from `CORE-CODEX-01` before submission and preserve its Session ID.
16. **Learner agency is a build invariant.** GPT cannot author the learner's thought review,
    semantic contrast, prediction, experiment choice, belief diff, or transfer response. Compile,
    GPT-prediction reveal, and trajectory rendering remain locked until commitment is complete.
17. A result may be `NON_DISCRIMINATING` even when traces overlap and reference agreement passes.
    Never convert “the test cannot distinguish these worlds” into support for a hypothesis.
18. Exact learner quotes are validated against an immutable request snapshot, never against a GPT-
    returned copy. Learner edits are overlays; original learner and GPT snapshots are append-only.
19. Reflection order is law: both experiment reports → learner evidence explanations → learner
    belief diff → GPT revision proposal → learner accept/run or decline → transfer. Completed stages
    are inspect-only.
20. **Museum coherence is a build invariant.** Every room exposes `YOU / GPT-5.6 / MODEL / EVIDENCE`,
    prediction before reveal, one scoped result, provenance, and a bridge to the next idea. The lobby
    and Director make the current action and author legible. No route ships as a gallery, iframe,
    `coming soon` card, or disconnected spectacle.
21. Reviews are evidence, not a treadmill. One bounded independent check follows a merged milestone.
    A capability-unavailable browser observation is routed once to the OWNER/real browser and is not
    repeatedly relabeled as a source failure.

## Ambiguity procedure

1. If ambiguity changes a frozen law, schema, threshold, evidence claim, money/usage cap, or
   submission fact: stop, log it, and ask OWNER.
2. If it is opinion-space: choose the most reversible option, record the rejected alternative,
   and proceed.
3. Never invent a requirement or a fact about a user, judge, dataset, API, or physical system.

## Milestone gates

- **Planning close:** SPEC/DESIGN/DAG exist; every golden number is script-verified; one fresh
  adversarial plan review has no unresolved S0.
- **M0 walking skeleton:** deployed fixture completes CAPTURE → FORK → COMMIT → BREAK → REBUILD,
  including both experiment statuses, learner evidence reflection, ordered revision decision, and
  immutable belief replay, with every layer touched once.
- **M1 golden path:** a real GPT-5.6 thought-map/compile/revise path works through the official
  ChatGPT Apps SDK/MCP host or the explicitly activated Responses fallback; both solvers,
  independent learner/GPT predictions, scoped comparison, provenance, and a demo draft are visible.
- **Museum shell:** `/` is a stranger-legible lobby, `/lab` preserves the frozen golden path, the
  shared Director and authorship line work, and routes never imply cross-domain scientific state.
- **M2 wow:** COSMOS terrain/lensing, the Evidence Shutter reversal, the Artemis burn ensemble, and
  the Conservation evidence audit each have one causal interaction and accessible endpoint; only
  then is the video path frozen and rehearsed.
- **M3 depth:** malformed AST, prompt injection, out-of-domain input, API failure, solver
  disagreement, bad reference evidence, and an unrehearsed in-domain utterance are handled honestly.
- **M4 submission:** public deployment, <3-minute YouTube video, README collaboration account,
  `/feedback` Session ID, licenses, Devpost fields, and secret scan all complete.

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
> while an active `/goal` names the museum end state, continue to the next highest-priority unblocked
> reset task after the checkpoint instead of stopping. If this is core M0–M3
> work, continue in designated task CORE-CODEX-01 unless its handoff explicitly says otherwise.
> After DECISIONS [035], follow the owner-reset DAG at the top of TASKS and `MUSEUM.md`; older scope
> fences are historical. Do not alter the lab's frozen scientific contracts and do not transfer
> implementation to a non-Codex model.

### REVIEWER

> Read AGENTS.md and the planning diff named by OWNER. You never implement. Assume NOETHER lost:
> find concrete failure scenarios in the GPT necessity, deterministic authority boundary,
> numerical metrics, DAG dependencies, demo, design, deployment, and rubric coverage. Severity
> S0–S2; no finding without exact input/steps/wrong outcome. Recompute golden numbers independently.

### VERIFIER

> Read AGENTS.md and verify task {id}. Never fix. Run every listed test and each AC directly;
> attack malformed input and boundary values. Append PASS or FAIL to DECISIONS with evidence.
