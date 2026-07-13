# PLAN-5R — narrow Education close review

**Scope:** fresh review of only the uncommitted PLAN-5E delta from base `d5fa455`. Idea selection
and the 18 previously verified PLAN-4 findings were not reopened. No product, planning, task, or
evidence file was edited by this review.

**Verdict: PASS at the S0 gate — 0 S0, 7 S1, 5 S2.** This is not permission to close PLAN-6:
TASKS requires every PLAN-5R finding to be fixed and rechecked first.

## What survived the attack

- The new canonical sentence is genuinely ambiguous: source strength, radial falloff, and an
  environmental correction are materially different semantic classes rather than rewordings.
- The intended compile request contains the selected meaning and the two frozen initial states but
  none of the learner's signature, experiment, reason, or confidence. Interpretation, compile, and
  revision remain the only three semantic model operations; experiment switching, reflection, and
  transfer remain local.
- Precommit controls avoid the evaluative `trap` / `probe` names. Those teaching labels appear only
  after the first result, and the frozen transfer fields contain no preselected answer or feedback.
- The DAG now contains `PLAN-5E -> PLAN-5R -> PLAN-6`; H7 still blocks M0-2; contracts, engine,
  fixture flow, live API, revision, replay, and unrehearsed evaluation have downstream owners.
- The golden physics survived direct execution. Circular reference RMSE is
  `2.1101370199804377e-7 <= 0.05` and reports `NON_DISCRIMINATING`; eccentric reference RMSE is
  `0.9335933258372409 > 0.05` and reports `DISCRIMINATING`; solver RMSEs remain below `0.001`.
  The eccentric advance remains `0.3529808168651041 rad/orbit` (~20.2 degrees).

## S1 — must fix and recheck before PLAN-6

### S1-1 — The checked fixture is not a strict interpretation-v2 fixture, and compilation v2 has no fixture

`SPEC.md:79-104` defines the complete interpretation response and `SPEC.md:265-266` requires
`additionalProperties:false`. The object tagged `noether.interpretation.v2` at
`evidence/hour_zero_golden.js:8-72` also contains `selectedModel` and `deterministicTestPlan`.
The validator at `evidence/hour_zero_golden.js:175-195` does not reject extra keys, so this invalid
strict response reports no errors. The evidence file also never constructs a
`noether.compilation.v2` response with the two required predictions from `SPEC.md:117-130`.

**Failure:** M0-1 either rejects the canonical fixture it is told to accept or weakens the strict
schema. Split interpretation, compilation, deterministic plan, learner state, and revision into
separately valid fixtures and test exact keys plus both unique experiment prediction ids.

### S1-2 — Exact-quote validation is not anchored to the learner's request snapshot

`SPEC.md:109-110` and `validateInterpretation()` compare quotes only with the `utterance` returned
by GPT (`evidence/hour_zero_golden.js:175-195`). They never require that returned utterance to equal
the original request. A response may replace `gravity feels odd` with `gravity falls off faster`,
quote its own replacement, and pass. The V3 reference demonstrates the same break: its Thought
Buffer is editable (`design-reference.html:612-615`) while the ribbon and quote nodes are fixed
(`design-reference.html:596-599,725,738`), and review gating never synchronizes or reinterprets it.

**Failure:** the artifact can certify invented words as exact learner language. Freeze the request
utterance client-side, require byte-for-byte response equality, validate quotes against that frozen
value, add a mismatched-returned-utterance test, and bind or lock the reference buffer.

### S1-3 — Load-bearing review and learner-edited meaning cannot be represented

Interpretation v2 has neither a load-bearing flag nor candidate-to-thought-unit premise ids
(`SPEC.md:84-103`), yet learner state must review load-bearing units and prevent a rejected unit
from supporting the selected interpretation (`SPEC.md:167-200`). The contract also promises a
selected/**edited** interpretation (`SPEC.md:157`), while `forkContrast` stores only candidate ids
and contrast prose (`SPEC.md:172-176`); the compile builder can resend only the original GPT
candidate (`evidence/hour_zero_golden.js:143-153`).

**Failure:** deterministic code cannot tell whether a rejected premise still feeds compilation, and
an edit must either disappear or mutate the immutable GPT snapshot. Add explicit premise linkage
and a separate learner-owned edited-meaning overlay (or declare every returned unit load-bearing
and remove unsupported edit language), then add rejection/linkage tests.

### S1-4 — Completion cannot observe two mandatory learner outcomes

EDUCATION requires the completed artifact to record the learner's own explanation of circular
nondiscrimination and their distinction between internal coherence and named-reference agreement
(`EDUCATION.md:187-198`). Neither response exists in the learner records at `SPEC.md:167-195`.
Instead, the reference supplies both explanations itself (`design-reference.html:1115-1128`), and
`completionStatus()` accepts any belief-diff object plus a true transfer flag
(`evidence/hour_zero_golden.js:136-140,307-308`).

**Failure:** a run can be `COMPLETE` without demonstrating H5 criteria 4 or 5. Add bounded
learner-owned fields and completion/event-order checks for both responses; make M0-1/M0-4 and H5
use the same observable rubric.

### S1-5 — Revision, decision, rerun, and transfer order is not enforced

The law is learner belief diff -> GPT revision -> accept/run or decline -> transfer
(`EDUCATION.md:131-135`). V3 exposes the exact proposed Run 002 before the empty learner fields and
shows revision plus transfer controls together (`design-reference.html:676-710,807-812`); its gate
checks only eventual conjunction (`design-reference.html:961-966`). The lifecycle also permits
`reflecting -> transfer -> complete` without the promised revision proposal and has no explicit
decline edge (`SPEC.md:292-300`). No learner record stores accept/decline or its order.

**Failure:** GPT can anchor the learner-authored diff, transfer can be answered before the revision
decision/rerun, and a declined path still looks like linked Run 002. Add ordered immutable events or
states, hide the GPT proposal until the diff is committed, record accept/decline, and reveal transfer
only after the revision action is resolved.

### S1-6 — V3 accepts World B but always runs and narrates World A

World B is executable (`design-reference.html:756-759`) and the gate permits it
(`design-reference.html:954-957`), but `selectedWorld` is used only for display
(`design-reference.html:989-995`). The GPT ledger, fixed trajectories/results, and Rebuild lineage
always tell the exponent/falloff story (`design-reference.html:787-790,807-812,1101-1128`).

**Failure steps:** select the weaker-source world, complete the contrast, commit, and run. The UI
reports precession from a falloff model and later claims the learner originally selected falloff.
Either connect each executable selection to its matching fixture/model/predictions or constrain the
reference to the single explicitly labeled golden selection.

### S1-7 — Insufficient/non-finite samples can receive a false deterministic verdict

The frozen rule requires `INCONCLUSIVE / INSUFFICIENT_OBSERVATIONS` for insufficient paired samples
(`SPEC.md:213-233`). `positionRmse()` and `classifyDiscrimination()` have no minimum-count or finite
guard (`evidence/hour_zero_golden.js:257-278`). A read-only direct probe with three empty sample
arrays returned:

```json
{"status":"NON_DISCRIMINATING","reasonCode":"BELOW_THRESHOLD","solverPositionRmse":null,"referencePositionRmse":null}
```

(`null` is JSON's rendering of the internal `NaN`.) One initial-state-only pair similarly produces
zero separation and the same false verdict. Freeze the minimum applicable sample count, reject every
non-finite sample/metric, and add empty/one-point/mismatched/non-finite plus reference-credibility
cases to M0-3.

## S2 — concrete inconsistencies/reference defects

### S2-1 — Commitment prose and lifecycle retain stale alternatives

`SPEC.md:62-63` allows experiment A, B, or `unsure`, but the record and V3 accept only circular or
eccentric (`SPEC.md:178-183`; `design-reference.html:647-652`). The lifecycle then places
`choosing_experiment` after a prediction record that already contains the choice
(`SPEC.md:292-297`). Pick one contract and remove the dead value/state.

### S2-2 — The pending lab already shows full evidence

Entering or switching a lab calls `drawOrbit(1)` (`design-reference.html:1066-1072,1137-1144`),
rendering the complete overlap/rosette while the band says `No evidence revealed`
(`design-reference.html:797,1079-1086`). This is after commitment, so it is not a precommit S0/S1
leak, but it makes the Run control and lifecycle dishonest. Render initial conditions or an empty
chamber until Run completes.

### S2-3 — The reference's “immutable replay” remains mutable

Completion changes only button/tape presentation; Act-5 fields and choices remain live and their
listeners can re-enable completion (`design-reference.html:1012-1050`). Revisiting acts recomputes
tape states, and correction inputs are omitted from the commitment-disable selector
(`design-reference.html:909-935,1032-1034`). Snapshot and lock completed learner/revision/transfer
records; history controls must inspect copies rather than edit the live DOM.

### S2-4 — The 390px layout is still a long desktop stack, not one act per screen

At <=760px the workspace becomes a block, a ~viewport-high control panel precedes a 520px stage,
and the CTA belongs to the earlier panel (`design-reference.html:522-537`). Required Capture/Fork
actions therefore sit below the disabled CTA and require scrolling down and back. Experiment choices
remain two columns, the belief tape is not expandable, and provenance disappears at <=1040px
(`design-reference.html:498,536,565-573`). This contradicts DESIGN's mobile act/provenance law and
must block H7 approval of the reference.

### S2-5 — Source inspection finds unresolved accessibility failures

- Review targets are 30px and lab/run targets 40px, below the 44px law
  (`design-reference.html:307-315,402-420`).
- `#6f6f65` secondary text measures 3.07:1 on `#24241f` and 3.90:1 on `#0a0a08`, below AA for the
  8-12px text that uses it (`design-reference.html:14,286-330,414`).
- There is no pause or scrub control; reduced motion only jumps the 1.5s animation to its endpoint
  (`design-reference.html:776-783,1089-1099`).
- The canvas equivalent contains only experiment/status/reference and omits the required equation,
  relationship, metric/comparator, and threshold (`design-reference.html:801-804,1130-1133`).
- Signature/experiment button sets use visual labels rather than programmatic group labels, and
  act transitions do not move focus to the new heading (`design-reference.html:638-652,909-936`).

These are reference/H7 failures, not evidence that product code already fails.

## Read-only evidence run

- `node evidence/hour_zero_golden.js` — PASS for its current assertions and printed golden numbers.
- `node evidence/epsilon_precession_test.js` — PASS.
- `node --check evidence/hour_zero_golden.js` — PASS.
- Inline V3 JavaScript parsed with `new Function` — PASS.
- `git diff --check d5fa455 --` — PASS (only the existing local CRLF warnings).
- Independent contrast computation and the empty-sample classifier probe produced the values quoted
  above.

## Close requirement

No new S0 exists. PLAN-5R therefore passes the requested S0 gate, but PLAN-6 is not ready. Fix and
recheck all seven S1 findings and disposition/recheck all five S2 findings without reopening idea
selection or altering the previously verified numerical thresholds.
