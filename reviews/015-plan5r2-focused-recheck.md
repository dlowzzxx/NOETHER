# PLAN-5R2 — focused disposition recheck

**Scope:** rechecked exactly the seven S1 and five S2 findings in
`reviews/014-plan5r-education-close-review.md`, plus the clarified three-semantic-operation / four-
HTTP-attempt rule, against the current PLAN-5F working diff. Idea selection, PLAN-4, numerical
thresholds, and the physics domain were not reopened.

**Verdict: FAIL — 0 S0; 10/12 findings PASS; S1-4 and S2-4 remain unresolved. PLAN-6 may not
proceed.** H7 also remains a separate OWNER visual gate.

## S1 recheck

- **S1-1 — PASS.** Interpretation, compilation, deterministic-plan, learner-state, revision, and
  replay are separate fixtures. `exactKeyErrors()` is exercised against unknown top-level and nested
  interpretation/compilation keys, and compilation v2 contains exactly the two unique frozen
  experiment prediction ids.
- **S1-2 — PASS.** `REQUEST_SNAPSHOT` is frozen before interpretation; returned utterance equality
  and all quotes are checked against it. The reference Thought Buffer is read-only and asserts its
  value and displayed quotes against `FROZEN_SOURCE_SNAPSHOT`.
- **S1-3 — PASS.** Thought units now carry `loadBearing`; candidates carry `premiseIds`; learner
  meaning is a separate accept/edit overlay with approved premises; compile input carries that
  overlay without mutating the GPT candidate. The evidence assertion rejects a selected premise
  whose learner review is changed to `reject`.
- **S1-4 — FAIL.** The fields and reference UI exist, but the executable completion gate still does
  not observe their contents. In `completionStatus()`, `evidenceReflection`, `beliefDiff`, and
  `revisionDecision` are tested only for truthiness and `validateLearnerState()` is never called.
  Exact source-level probe: pass `{evidenceReflection:{}, beliefDiff:{},
  revisionDecision:{decision:"accept"}, transferProbe:{submittedBeforeFeedback:true}}` with the
  canonical ordered replay; the empty objects satisfy the gate and it returns `COMPLETE`. The wrong
  outcome remains a complete artifact without either learner explanation. Completion must validate
  both bounded non-empty responses (and the rest of learner state), with a negative assertion.
- **S1-5 — PASS.** Replay ordering requires both experiment reports, reflection, belief diff, GPT
  revision, learner decision, accepted revision report when applicable, transfer, and `complete`
  last; decline forbids a revision run. In the accepted reference branch, the proposal changes
  `radial_exponent_change` / `power_law` to `source_strength_change` / `inverse_square`, exposes an
  explicit **Run 002** action, keeps transfer hidden until its reported fixture appears, and does not
  present epsilon tuning as revision.
- **S1-6 — PASS.** Only World A has `data-world` and can satisfy the gate. Worlds B and C are disabled,
  explicitly labeled contrast-only/outside-v1, so they can no longer trigger World-A evidence.
- **S1-7 — PASS.** The four-period cadence is frozen at 2,515 paired samples. Missing/short/mismatched
  arrays return `INCONCLUSIVE / INSUFFICIENT_OBSERVATIONS`; non-finite coordinates or metrics and
  solver disagreement return `INCONCLUSIVE / NUMERICAL_UNCERTAINTY`. Empty, one-point, mismatched,
  non-finite-coordinate, overflow, and solver-disagreement cases have assertions.

## S2 recheck

- **S2-1 — PASS.** The lifecycle no longer contains the stale `choosing_experiment` state. Experiment
  choice is circular/eccentric inside the immutable prediction; `unsure` remains only a qualitative
  signature/transfer answer, not a dead experiment choice.
- **S2-2 — PASS.** A pending or newly switched unrun lab calls `drawInitialConditions()` and reports
  no evidence. Full paths are drawn only during playback or for a recorded result.
- **S2-3 — PASS.** Source is read-only; commitment disables prior learner controls; reflection is
  frozen and disabled before revision; the decision is one-shot; completion freezes its snapshot and
  disables Rebuild/lab controls. Navigation through completed acts remains inspection-only.
- **S2-4 — FAIL.** At `<=760px`, the current grid is still `head → stage → body → action`; the stage
  alone is at least 430px, in addition to the sticky topbar, 72px source ribbon, act heading, and
  control body. At 390×844 the primary action is therefore below the body. `position: sticky` does
  not make an element that occurs later in document flow visible before it is reached, so the CTA is
  not persistently available and one act still spans more than one screen. Provenance, stacked
  experiments, and the expandable trail are repaired, but the cited one-act-per-screen/sticky-action
  failure is not.
- **S2-5 — PASS.** The cited controls now have at least 44px targets; light/dark muted tokens are
  separated; pause, scrub, and reduced-motion static reveal exist; the text equivalent includes the
  equation, relationship, status, metric, comparator, threshold, credibility, and reference; choice
  groups are programmatically labeled and act transitions move focus to the heading.

## Operation / attempt clarification — PASS

`SPEC.md`, `EDUCATION.md`, and `TASKS.md` consistently define exactly three semantic operations:
interpret, compile, revise. There is at most one total transport/5xx retry across that flow, hence at
most four HTTP attempts; every attempt reserves quota. Experiment switching, reflection, and
transfer are local/deterministic and reserve no call.

## Gate result

The fresh S0 count is **0**. PLAN-6 **may not proceed** because TASKS requires every PLAN-5R finding
to pass focused recheck and S1-4/S2-4 still fail. Repair only those two bounded defects, then recheck
them without reopening PLAN-4, thresholds, or idea selection.
