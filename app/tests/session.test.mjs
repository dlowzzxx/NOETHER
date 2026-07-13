import assert from "node:assert/strict";
import test from "node:test";

import {
  CIRCULAR_EXPERIMENT_ID,
  ECCENTRIC_EXPERIMENT_ID,
  SessionTransitionError,
  createSession,
  getSessionCapabilities,
  getSnapshot,
  transitionSession,
} from "../lib/session.ts";

const prediction = Object.freeze({
  interpretationId: "meaning-local-1",
  expectedSignature: "precesses",
  chosenExperiment: "eccentric",
  reason: "Sampling more radii should expose a change in radial falloff.",
  confidence: 3,
});

const reflection = Object.freeze({
  nondiscriminationExplanation:
    "The circular test stayed at the radius where the two laws predict the same force.",
  coherenceVsReferenceExplanation:
    "A stable numerical orbit can still separate from the named inverse-square reference.",
});

const beliefDiff = Object.freeze({
  beforeMeaning: "I treated different gravity as one change.",
  afterMeaning: "Changing strength and changing radial falloff are different worlds.",
  changeDriver: "both",
  remainsUntested: "Whether an environmental correction explains a real dataset.",
});

const transfer = Object.freeze({
  promptId: "orbit-radius-transfer-v1",
  selectedOrbit: "B",
  response: "Orbit B spans more radii, so it better tests a change in radial falloff.",
  submittedBeforeFeedback: true,
});

function expectCode(fn, code) {
  assert.throws(fn, (error) => {
    assert.ok(error instanceof SessionTransitionError);
    assert.equal(error.code, code);
    return true;
  });
}

function advanceToPredicting(sessionId = "test-session") {
  let session = createSession(sessionId);
  session = transitionSession(session, { type: "start_capture" });
  session = transitionSession(session, {
    type: "freeze_request",
    utterance: "What if gravity is a little different around this orbit?",
  });
  session = transitionSession(session, {
    type: "receive_interpretation",
    interpretation: {
      schemaVersion: "noether.interpretation.v2",
      utterance: "What if gravity is a little different around this orbit?",
    },
  });
  session = transitionSession(session, {
    type: "commit_thought_review",
    review: [{ thoughtUnitId: "u1", action: "approve" }],
  });
  session = transitionSession(session, {
    type: "select_meaning",
    selectedMeaning: {
      id: "meaning-local-1",
      baseInterpretationId: "radial-world",
      mode: "accept",
    },
  });
  session = transitionSession(session, {
    type: "commit_contrast",
    contrast: {
      selectedMeaningId: "meaning-local-1",
      comparedInterpretationId: "strength-world",
      changedQuantity: "radial falloff",
      heldFixedQuantity: "source strength at the reference radius",
    },
  });
  return session;
}

function advanceToRunning(sessionId = "test-session") {
  let session = advanceToPredicting(sessionId);
  session = transitionSession(session, {
    type: "commit_prediction",
    prediction,
  });
  session = transitionSession(session, {
    type: "receive_compilation",
    compilation: {
      schemaVersion: "noether.compilation.v2",
      interpretationId: "meaning-local-1",
    },
  });
  return session;
}

function reportBothExperiments(session) {
  session = transitionSession(session, {
    type: "report_experiment",
    report: {
      experimentId: ECCENTRIC_EXPERIMENT_ID,
      runId: "run-eccentric",
      status: "DISCRIMINATING",
    },
  });
  session = transitionSession(session, { type: "start_next_experiment" });
  session = transitionSession(session, {
    type: "report_experiment",
    report: {
      experimentId: CIRCULAR_EXPERIMENT_ID,
      runId: "run-circular",
      status: "NON_DISCRIMINATING",
    },
  });
  return session;
}

function advanceToRevisionDecision(sessionId = "test-session") {
  let session = reportBothExperiments(advanceToRunning(sessionId));
  session = transitionSession(session, { type: "begin_evidence_reflection" });
  session = transitionSession(session, {
    type: "commit_evidence_reflection",
    reflection,
  });
  session = transitionSession(session, {
    type: "commit_belief_diff",
    beliefDiff,
  });
  session = transitionSession(session, { type: "begin_revision" });
  session = transitionSession(session, {
    type: "receive_revision",
    revision: {
      revisionId: "revision-1",
      fromSemanticClass: "radial_exponent_change",
      toSemanticClass: "source_strength_change",
    },
  });
  session = transitionSession(session, { type: "begin_revision_decision" });
  return session;
}

test("CAPTURE -> FORK freezes the request and appends contiguous replay events", () => {
  const initial = createSession("capture");
  assert.equal(initial.phase, "idle");
  assert.equal(getSessionCapabilities(initial).act, "CAPTURE");

  const capturing = transitionSession(initial, { type: "start_capture" });
  const request = {
    type: "freeze_request",
    utterance: "What if gravity changes with distance?",
  };
  const interpreting = transitionSession(capturing, request);

  assert.equal(interpreting.phase, "interpreting");
  assert.equal(getSessionCapabilities(interpreting).act, "FORK");
  assert.deepEqual(interpreting.replay.events, [
    {
      sequence: 1,
      type: "request_frozen",
      actor: "learner",
      snapshotId: "capture:snapshot:0001",
    },
  ]);
  assert.deepEqual(getSnapshot(interpreting, interpreting.records.request).data, {
    utterance: request.utterance,
  });
  assert.equal(initial.replay.events.length, 0);
});

test("compile, GPT prediction, and trajectory remain locked until their gates", () => {
  const predicting = advanceToPredicting("gates");
  let capabilities = getSessionCapabilities(predicting);
  assert.equal(predicting.phase, "predicting");
  assert.equal(capabilities.canCompile, false);
  assert.equal(capabilities.canRevealGptPrediction, false);
  assert.equal(capabilities.canRenderTrajectory, false);

  expectCode(
    () =>
      transitionSession(predicting, {
        type: "receive_compilation",
        compilation: { schemaVersion: "noether.compilation.v2" },
      }),
    "PREDICTION_REQUIRED",
  );

  const compiling = transitionSession(predicting, {
    type: "commit_prediction",
    prediction,
  });
  capabilities = getSessionCapabilities(compiling);
  assert.equal(compiling.phase, "compiling");
  assert.equal(capabilities.canCompile, true);
  assert.equal(capabilities.canRevealGptPrediction, false);
  assert.equal(capabilities.canRenderTrajectory, false);

  const running = transitionSession(compiling, {
    type: "receive_compilation",
    compilation: { schemaVersion: "noether.compilation.v2" },
  });
  capabilities = getSessionCapabilities(running);
  assert.equal(running.phase, "running_experiment");
  assert.equal(running.activeExperimentId, ECCENTRIC_EXPERIMENT_ID);
  assert.equal(capabilities.canRevealGptPrediction, true);
  assert.equal(capabilities.canRenderTrajectory, false);

  const reported = transitionSession(running, {
    type: "report_experiment",
    report: {
      experimentId: ECCENTRIC_EXPERIMENT_ID,
      runId: "run-eccentric",
    },
  });
  assert.equal(getSessionCapabilities(reported).canRenderTrajectory, true);
});

test("BREAK enforces chosen-first order, distinct reports, and both-run reflection gate", () => {
  const running = advanceToRunning("experiments");

  expectCode(
    () =>
      transitionSession(running, {
        type: "report_experiment",
        report: {
          experimentId: CIRCULAR_EXPERIMENT_ID,
          runId: "wrong-first",
        },
      }),
    "EXPERIMENT_ORDER_VIOLATION",
  );

  const first = transitionSession(running, {
    type: "report_experiment",
    report: {
      experimentId: ECCENTRIC_EXPERIMENT_ID,
      runId: "run-eccentric",
    },
  });
  assert.equal(first.phase, "reported_experiment");
  assert.equal(first.records.experimentReports.length, 1);

  expectCode(
    () => transitionSession(first, { type: "begin_evidence_reflection" }),
    "BOTH_EXPERIMENTS_REQUIRED",
  );

  const secondRunning = transitionSession(first, {
    type: "start_next_experiment",
  });
  assert.equal(secondRunning.activeExperimentId, CIRCULAR_EXPERIMENT_ID);

  expectCode(
    () =>
      transitionSession(secondRunning, {
        type: "report_experiment",
        report: {
          experimentId: ECCENTRIC_EXPERIMENT_ID,
          runId: "duplicate",
        },
      }),
    "EXPERIMENT_ORDER_VIOLATION",
  );

  const both = transitionSession(secondRunning, {
    type: "report_experiment",
    report: {
      experimentId: CIRCULAR_EXPERIMENT_ID,
      runId: "run-circular",
    },
  });
  assert.equal(both.phase, "reported_both");
  assert.equal(both.records.experimentReports.length, 2);
  assert.equal(getSessionCapabilities(both).canBeginEvidenceReflection, true);
});

test("REBUILD enforces reflection -> belief diff -> revision -> accepted reported run -> transfer", () => {
  let session = reportBothExperiments(advanceToRunning("accepted"));
  session = transitionSession(session, { type: "begin_evidence_reflection" });

  expectCode(
    () =>
      transitionSession(session, {
        type: "commit_belief_diff",
        beliefDiff,
      }),
    "EVIDENCE_REFLECTION_REQUIRED",
  );

  session = transitionSession(session, {
    type: "commit_evidence_reflection",
    reflection,
  });
  session = transitionSession(session, {
    type: "commit_belief_diff",
    beliefDiff,
  });
  assert.equal(session.phase, "belief_diff_committed");

  expectCode(
    () =>
      transitionSession(session, {
        type: "receive_revision",
        revision: { revisionId: "revision-too-early" },
      }),
    "INVALID_TRANSITION",
  );

  session = transitionSession(session, { type: "begin_revision" });
  session = transitionSession(session, {
    type: "receive_revision",
    revision: { revisionId: "revision-1" },
  });
  assert.equal(getSessionCapabilities(session).canRevealRevision, true);
  session = transitionSession(session, { type: "begin_revision_decision" });
  session = transitionSession(session, {
    type: "decide_revision",
    decision: {
      revisionId: "revision-1",
      decision: "accept",
      resultingRunId: "revision-run-1",
    },
  });

  expectCode(
    () => transitionSession(session, { type: "begin_transfer" }),
    "REVISION_RUN_REQUIRED",
  );

  session = transitionSession(session, { type: "start_revision_run" });
  expectCode(
    () =>
      transitionSession(session, {
        type: "report_revision_run",
        report: { runId: "wrong-run" },
      }),
    "REVISION_RUN_MISMATCH",
  );

  session = transitionSession(session, {
    type: "report_revision_run",
    report: { runId: "revision-run-1" },
  });
  session = transitionSession(session, { type: "begin_transfer" });
  session = transitionSession(session, { type: "submit_transfer", transfer });

  assert.equal(session.phase, "complete");
  assert.equal(getSessionCapabilities(session).isComplete, true);
  assert.deepEqual(
    session.replay.events.map((event) => event.type),
    [
      "request_frozen",
      "interpretation_received",
      "thought_review_committed",
      "meaning_committed",
      "learner_prediction_committed",
      "compilation_received",
      "experiment_reported",
      "experiment_reported",
      "evidence_reflection_committed",
      "belief_diff_committed",
      "revision_received",
      "revision_decided",
      "revision_run_reported",
      "transfer_submitted",
      "complete",
    ],
  );
  assert.deepEqual(
    session.replay.events.map((event) => event.sequence),
    Array.from({ length: 15 }, (_, index) => index + 1),
  );
});

test("declining records null, forbids a revision run, and unlocks transfer directly", () => {
  let session = advanceToRevisionDecision("declined");
  session = transitionSession(session, {
    type: "decide_revision",
    decision: {
      revisionId: "revision-1",
      decision: "decline",
      resultingRunId: null,
    },
  });
  assert.equal(session.phase, "declined");
  assert.equal(getSessionCapabilities(session).canBeginTransfer, true);

  expectCode(
    () => transitionSession(session, { type: "start_revision_run" }),
    "INVALID_TRANSITION",
  );

  session = transitionSession(session, { type: "begin_transfer" });
  session = transitionSession(session, { type: "submit_transfer", transfer });

  assert.equal(session.phase, "complete");
  assert.equal(
    session.replay.events.some((event) => event.type === "revision_run_reported"),
    false,
  );
  assert.deepEqual(
    session.replay.events.slice(-3).map((event) => event.type),
    ["revision_decided", "transfer_submitted", "complete"],
  );
});

test("snapshots are detached, deeply frozen, append-only, and post-complete mutation is rejected", () => {
  const initial = createSession("immutability");
  const capturing = transitionSession(initial, { type: "start_capture" });
  const interpretation = {
    utterance: "What if gravity changes?",
    candidates: [{ id: "world-a", label: "Falloff changes" }],
  };
  let session = transitionSession(capturing, {
    type: "freeze_request",
    utterance: interpretation.utterance,
  });
  const beforeInterpretation = session;
  session = transitionSession(session, {
    type: "receive_interpretation",
    interpretation,
  });

  interpretation.candidates[0].label = "MUTATED OUTSIDE";
  const saved = getSnapshot(session, session.records.interpretation);
  assert.equal(saved.data.candidates[0].label, "Falloff changes");
  assert.equal(Object.isFrozen(session), true);
  assert.equal(Object.isFrozen(session.snapshots), true);
  assert.equal(Object.isFrozen(saved), true);
  assert.equal(Object.isFrozen(saved.data), true);
  assert.equal(Object.isFrozen(saved.data.candidates), true);
  assert.equal(Object.isFrozen(saved.data.candidates[0]), true);
  assert.equal(beforeInterpretation.replay.events.length, 1);
  assert.equal(Object.keys(beforeInterpretation.snapshots).length, 1);
  assert.equal(session.replay.events.length, 2);
  assert.equal(Object.keys(session.snapshots).length, 2);

  let complete = advanceToRevisionDecision("post-complete");
  complete = transitionSession(complete, {
    type: "decide_revision",
    decision: {
      revisionId: "revision-1",
      decision: "decline",
      resultingRunId: null,
    },
  });
  complete = transitionSession(complete, { type: "begin_transfer" });
  complete = transitionSession(complete, {
    type: "submit_transfer",
    transfer,
  });
  const eventCount = complete.replay.events.length;
  expectCode(
    () => transitionSession(complete, { type: "start_capture" }),
    "SESSION_COMPLETE",
  );
  assert.equal(complete.replay.events.length, eventCount);
});

test("invalid learner records cannot unlock later stages", () => {
  const predicting = advanceToPredicting("invalid-records");
  expectCode(
    () =>
      transitionSession(predicting, {
        type: "commit_prediction",
        prediction: { ...prediction, reason: "", confidence: 6 },
      }),
    "INVALID_PAYLOAD",
  );

  let reflecting = reportBothExperiments(advanceToRunning("invalid-reflection"));
  reflecting = transitionSession(reflecting, {
    type: "begin_evidence_reflection",
  });
  expectCode(
    () =>
      transitionSession(reflecting, {
        type: "commit_evidence_reflection",
        reflection: {
          nondiscriminationExplanation: "",
          coherenceVsReferenceExplanation: "The concepts differ.",
        },
      }),
    "INVALID_PAYLOAD",
  );

  const deciding = advanceToRevisionDecision("invalid-decision");
  expectCode(
    () =>
      transitionSession(deciding, {
        type: "decide_revision",
        decision: {
          revisionId: "different-revision",
          decision: "decline",
          resultingRunId: null,
        },
      }),
    "REVISION_DECISION_INVALID",
  );
  expectCode(
    () =>
      transitionSession(deciding, {
        type: "decide_revision",
        decision: {
          revisionId: "revision-1",
          decision: "maybe",
          resultingRunId: null,
        },
      }),
    "REVISION_DECISION_INVALID",
  );
});
