// Hour-zero executable evidence for NOETHER's frozen golden examples.
// Pure Node.js: no product code or third-party dependency is trusted here.

const TWO_PI = 2 * Math.PI;
const IC = Object.freeze({ x: 0.6, y: 0, vx: 0, vy: Math.sqrt(7 / 3) });
const CIRCULAR_IC = Object.freeze({ x: 1, y: 0, vx: 0, vy: 1 });
const GOLDEN_TOTAL_TIME = 4 * TWO_PI;
const GOLDEN_DT = 0.0005;
const GOLDEN_SAMPLE_EVERY = 20;
const GOLDEN_STEP_COUNT = Math.round(GOLDEN_TOTAL_TIME / GOLDEN_DT);
const EXPECTED_PAIRED_SAMPLE_COUNT = 1
  + Math.floor(GOLDEN_STEP_COUNT / GOLDEN_SAMPLE_EVERY)
  + (GOLDEN_STEP_COUNT % GOLDEN_SAMPLE_EVERY === 0 ? 0 : 1);

const REQUEST_SNAPSHOT = Object.freeze({
  utterance: "I have this eccentric orbit dataset. What if gravity is a little different around this orbit?",
});

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

const canonicalInterpretation = deepFreeze({
  schemaVersion: "noether.interpretation.v2",
  utterance: REQUEST_SNAPSHOT.utterance,
  thoughtUnits: [
    {
      id: "observed-orbit",
      kind: "observation",
      paraphrase: "The learner has an eccentric-orbit dataset to explain.",
      quotedUserWords: "eccentric orbit dataset",
      loadBearing: true,
    },
    {
      id: "different-gravity",
      kind: "question",
      paraphrase: "The learner wonders which physical property of gravity differs around this orbit.",
      quotedUserWords: "gravity is a little different around this orbit",
      loadBearing: true,
    },
  ],
  thoughtLinks: [
    { fromId: "different-gravity", toId: "observed-orbit", relation: "questions" },
  ],
  ambiguityStatus: "ambiguous",
  candidates: [
    {
      id: "exponent",
      label: "Different radial falloff",
      semanticClass: "radial_exponent_change",
      paraphrase: "Keep the strength scale but make radial falloff slightly steeper.",
      quotedUserWords: ["gravity is a little different"],
      premiseIds: ["observed-orbit", "different-gravity"],
      hiddenAssumptions: ["The change depends on radius, not only source strength."],
      executableInV1: true,
    },
    {
      id: "strength",
      label: "Weaker source",
      semanticClass: "source_strength_change",
      paraphrase: "Keep inverse-square falloff but make the source weaker.",
      quotedUserWords: ["gravity is a little different"],
      premiseIds: ["observed-orbit", "different-gravity"],
      hiddenAssumptions: ["The radial shape remains inverse-square."],
      executableInV1: true,
    },
    {
      id: "environment",
      label: "Environmental correction",
      semanticClass: "environment_dependent_correction",
      paraphrase: "Add a correction that depends on the surrounding environment.",
      quotedUserWords: ["around this orbit"],
      premiseIds: ["observed-orbit", "different-gravity"],
      hiddenAssumptions: ["An unmodeled environmental variable changes the force."],
      executableInV1: false,
    },
  ],
  clarifyingQuestion: "Does the source change, the distance dependence change, or does the environment add a correction?",
});

const canonicalCompilation = deepFreeze({
  schemaVersion: "noether.compilation.v2",
  interpretationId: "meaning-exponent",
  model: {
    schemaVersion: "noether.central-force.v1",
    kind: "power_law",
    mu: 1,
    epsilon: 0.1,
    referenceLength: 1,
  },
  predictions: [
    {
      experimentId: "kepler-circular-r1-v1",
      expectedSignature: "closes",
      expectedSeparation: "overlapping",
      rationale: "At the reference radius, both force laws begin with the same acceleration.",
    },
    {
      experimentId: "kepler-eccentric-a1-e04-v1",
      expectedSignature: "precesses",
      expectedSeparation: "separating",
      rationale: "The eccentric orbit samples radii where the changed falloff accumulates a visible phase difference.",
    },
  ],
  assumptions: ["The nondimensional reference length is one."],
});

const canonicalDeterministicPlan = deepFreeze({
  testPlans: [
    {
      experimentId: "kepler-circular-r1-v1",
      initialState: [1, 0, 0, 1],
      referenceId: "kepler-circular-r1-v1",
      observables: ["radial_span", "position_rmse"],
      interval: [0, 4 * TWO_PI],
      positionRmseTolerance: 0.05,
    },
    {
      experimentId: "kepler-eccentric-a1-e04-v1",
      initialState: [0.6, 0, 0, Math.sqrt(7 / 3)],
      referenceId: "kepler-eccentric-a1-e04-v1",
      observables: ["periapsis_advance", "position_rmse"],
      interval: [0, 4 * TWO_PI],
      positionRmseTolerance: 0.05,
    },
  ],
});

const revisionRequest = deepFreeze({
  fromSemanticClass: "radial_exponent_change",
  trigger: {
    code: "REFERENCE_DISAGREEMENT",
    observedPeriapsisAdvance: 0.3529808168651041,
    allowedAbsoluteAdvance: 0.02,
  },
  userClarification: "Maybe I meant weaker everywhere, not a faster falloff.",
});

const semanticRevision = deepFreeze({
  revisionId: "revision-001",
  fromSemanticClass: "radial_exponent_change",
  toSemanticClass: "source_strength_change",
  semanticDelta: "Change the source-strength scale while restoring inverse-square radial falloff.",
  compilation: {
    schemaVersion: "noether.compilation.v2",
    interpretationId: "meaning-strength",
    model: {
      schemaVersion: "noether.central-force.v1",
      kind: "inverse_square",
      mu: 0.8,
    },
    predictions: [
      {
        experimentId: "kepler-circular-r1-v1",
        expectedSignature: "closes",
        expectedSeparation: "separating",
        rationale: "The frozen initial velocity is no longer circular, but inverse-square motion still closes.",
      },
      {
        experimentId: "kepler-eccentric-a1-e04-v1",
        expectedSignature: "closes",
        expectedSeparation: "separating",
        rationale: "Inverse-square motion still closes, but changed source strength alters the orbit and period relative to the reference.",
      },
    ],
    assumptions: ["The force retains inverse-square radial shape."],
  },
});

const canonicalLearnerState = deepFreeze({
  thoughtMapReview: [
    { thoughtUnitId: "observed-orbit", action: "approve", correctedParaphrase: null },
    { thoughtUnitId: "different-gravity", action: "approve", correctedParaphrase: null },
  ],
  selectedMeaning: {
    id: "meaning-exponent",
    baseInterpretationId: "exponent",
    mode: "accept",
    editedParaphrase: null,
    approvedPremiseIds: ["observed-orbit", "different-gravity"],
  },
  forkContrast: {
    selectedMeaningId: "meaning-exponent",
    comparedInterpretationId: "strength",
    changedQuantity: "how force changes with radius",
    heldFixedQuantity: "the source-strength scale",
  },
  learnerPrediction: {
    interpretationId: "meaning-exponent",
    expectedSignature: "closes",
    chosenExperiment: "circular",
    reason: "At one radius, the two laws may produce the same pull.",
    confidence: 4,
  },
  beliefDiff: {
    beforeMeaning: "Gravity falls off faster with distance.",
    afterMeaning: "Gravity may instead be weaker everywhere.",
    changeDriver: "both",
    remainsUntested: "Whether either model matches observational gravity data.",
  },
  evidenceReflection: {
    nondiscriminationExplanation: "The circular test sampled the radius where both force factors match.",
    coherenceVsReferenceExplanation: "Stable invariants show reliable execution, not agreement with the named reference.",
  },
  revisionDecision: {
    revisionId: "revision-001",
    decision: "accept",
    resultingRunId: "run-002",
  },
  transferProbe: {
    promptId: "orbit-radius-transfer-v1",
    selectedOrbit: "B",
    response: "Orbit B samples a wider range of radii, so the falloff laws separate more.",
    submittedBeforeFeedback: true,
  },
});

const canonicalBeliefReplay = deepFreeze({
  schemaVersion: "noether.belief-replay.v1",
  events: [
    ["request_frozen", "learner", "request-001"],
    ["interpretation_received", "gpt", "interpretation-001"],
    ["thought_review_committed", "learner", "review-001"],
    ["meaning_committed", "learner", "meaning-exponent"],
    ["learner_prediction_committed", "learner", "prediction-001"],
    ["compilation_received", "gpt", "compilation-001"],
    ["experiment_reported", "engine", "run-001-circular"],
    ["experiment_reported", "engine", "run-001-eccentric"],
    ["evidence_reflection_committed", "learner", "reflection-001"],
    ["belief_diff_committed", "learner", "belief-diff-001"],
    ["revision_received", "gpt", "revision-001"],
    ["revision_decided", "learner", "revision-decision-001"],
    ["revision_run_reported", "engine", "run-002"],
    ["transfer_submitted", "learner", "transfer-001"],
    ["complete", "engine", "replay-001"],
  ].map(([type, actor, snapshotId], index) => ({ sequence: index + 1, type, actor, snapshotId })),
});

function exactKeyErrors(value, allowedKeys, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [`${label}_NOT_OBJECT`];
  const allowed = new Set(allowedKeys);
  const errors = Object.keys(value)
    .filter((key) => !allowed.has(key))
    .map((key) => `${label}_UNKNOWN_KEY:${key}`);
  for (const key of allowedKeys) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) errors.push(`${label}_MISSING_KEY:${key}`);
  }
  return errors;
}

function validateLearnerPrediction(prediction) {
  const errors = exactKeyErrors(
    prediction,
    ["interpretationId", "expectedSignature", "chosenExperiment", "reason", "confidence"],
    "LEARNER_PREDICTION",
  );
  if (
    !prediction?.interpretationId
    || !["closes", "precesses", "escapes", "unsure"].includes(prediction.expectedSignature)
    || !["circular", "eccentric"].includes(prediction.chosenExperiment)
    || typeof prediction.reason !== "string"
    || prediction.reason.length < 1
    || !Number.isInteger(prediction.confidence)
    || prediction.confidence < 1
    || prediction.confidence > 5
  ) errors.push("PREDICTION_REQUIRED");
  return errors;
}

function isBoundedText(value, maximum) {
  return typeof value === "string" && value.trim().length >= 1 && value.length <= maximum;
}

function validateLearnerState(value, interpretation) {
  const errors = exactKeyErrors(
    value,
    [
      "thoughtMapReview",
      "selectedMeaning",
      "forkContrast",
      "learnerPrediction",
      "beliefDiff",
      "evidenceReflection",
      "revisionDecision",
      "transferProbe",
    ],
    "LEARNER_STATE",
  );
  const reviewById = new Map();
  for (const entry of value?.thoughtMapReview ?? []) {
    errors.push(...exactKeyErrors(
      entry,
      ["thoughtUnitId", "action", "correctedParaphrase"],
      "THOUGHT_REVIEW",
    ));
    reviewById.set(entry.thoughtUnitId, entry);
    if (!["approve", "correct", "reject"].includes(entry.action)) errors.push("THOUGHT_REVIEW_ACTION_INVALID");
    if (entry.action === "correct" && !entry.correctedParaphrase) errors.push("CORRECTION_TEXT_REQUIRED");
    if (entry.action !== "correct" && entry.correctedParaphrase !== null) errors.push("CORRECTION_TEXT_MUST_BE_NULL");
  }
  errors.push(...exactKeyErrors(
    value?.selectedMeaning,
    ["id", "baseInterpretationId", "mode", "editedParaphrase", "approvedPremiseIds"],
    "SELECTED_MEANING",
  ));
  if (!value?.selectedMeaning?.id || !["accept", "edit"].includes(value?.selectedMeaning?.mode)) {
    errors.push("SELECTED_MEANING_REQUIRED");
  }
  if (value?.selectedMeaning?.mode === "edit" && !value.selectedMeaning.editedParaphrase) {
    errors.push("EDITED_MEANING_REQUIRED");
  }
  if (value?.selectedMeaning?.mode === "accept" && value.selectedMeaning.editedParaphrase !== null) {
    errors.push("EDITED_MEANING_MUST_BE_NULL");
  }
  const approvedPremiseList = value?.selectedMeaning?.approvedPremiseIds ?? [];
  if (new Set(approvedPremiseList).size !== approvedPremiseList.length) {
    errors.push("DUPLICATE_APPROVED_PREMISE");
  }
  const baseCandidate = interpretation?.candidates?.find(
    (candidate) => candidate.id === value?.selectedMeaning?.baseInterpretationId,
  );
  if (!baseCandidate) errors.push("UNKNOWN_BASE_INTERPRETATION");
  const approvedPremises = new Set(value?.selectedMeaning?.approvedPremiseIds ?? []);
  for (const premiseId of baseCandidate?.premiseIds ?? []) {
    const review = reviewById.get(premiseId);
    if (!review || review.action === "reject" || !approvedPremises.has(premiseId)) {
      errors.push("SELECTED_PREMISE_NOT_APPROVED");
    }
  }
  for (const unit of interpretation?.thoughtUnits ?? []) {
    if (unit.loadBearing && !reviewById.has(unit.id)) errors.push("LOAD_BEARING_REVIEW_REQUIRED");
  }
  errors.push(...exactKeyErrors(
    value?.forkContrast,
    ["selectedMeaningId", "comparedInterpretationId", "changedQuantity", "heldFixedQuantity"],
    "FORK_CONTRAST",
  ));
  if (value?.forkContrast?.selectedMeaningId !== value?.selectedMeaning?.id) {
    errors.push("FORK_CONTRAST_MEANING_MISMATCH");
  }
  if (
    !isBoundedText(value?.forkContrast?.changedQuantity, 140)
    || !isBoundedText(value?.forkContrast?.heldFixedQuantity, 140)
  ) errors.push("FORK_CONTRAST_REQUIRED");
  errors.push(...validateLearnerPrediction(value?.learnerPrediction));
  if (value?.learnerPrediction?.interpretationId !== value?.selectedMeaning?.id) {
    errors.push("PREDICTION_MEANING_MISMATCH");
  }
  errors.push(...exactKeyErrors(
    value?.beliefDiff,
    ["beforeMeaning", "afterMeaning", "changeDriver", "remainsUntested"],
    "BELIEF_DIFF",
  ));
  if (
    !isBoundedText(value?.beliefDiff?.beforeMeaning, 280)
    || !isBoundedText(value?.beliefDiff?.afterMeaning, 280)
    || !["evidence", "clarification", "both", "no_change"].includes(value?.beliefDiff?.changeDriver)
    || !isBoundedText(value?.beliefDiff?.remainsUntested, 280)
  ) errors.push("BELIEF_DIFF_REQUIRED");
  errors.push(...exactKeyErrors(
    value?.evidenceReflection,
    ["nondiscriminationExplanation", "coherenceVsReferenceExplanation"],
    "EVIDENCE_REFLECTION",
  ));
  if (
    !isBoundedText(value?.evidenceReflection?.nondiscriminationExplanation, 280)
    || !isBoundedText(value?.evidenceReflection?.coherenceVsReferenceExplanation, 280)
  ) errors.push("EVIDENCE_REFLECTION_REQUIRED");
  errors.push(...exactKeyErrors(
    value?.revisionDecision,
    ["revisionId", "decision", "resultingRunId"],
    "REVISION_DECISION",
  ));
  if (value?.revisionDecision?.decision === "accept" && !value.revisionDecision.resultingRunId) {
    errors.push("ACCEPTED_REVISION_RUN_REQUIRED");
  }
  if (value?.revisionDecision?.decision === "decline" && value.revisionDecision.resultingRunId !== null) {
    errors.push("DECLINED_REVISION_RUN_MUST_BE_NULL");
  }
  if (!["accept", "decline"].includes(value?.revisionDecision?.decision)) {
    errors.push("REVISION_DECISION_REQUIRED");
  }
  errors.push(...exactKeyErrors(
    value?.transferProbe,
    ["promptId", "selectedOrbit", "response", "submittedBeforeFeedback"],
    "TRANSFER_PROBE",
  ));
  if (
    value?.transferProbe?.promptId !== "orbit-radius-transfer-v1"
    || !["A", "B", "unsure"].includes(value?.transferProbe?.selectedOrbit)
    || !isBoundedText(value?.transferProbe?.response, 280)
  ) errors.push("TRANSFER_RESPONSE_REQUIRED");
  if (value?.transferProbe?.submittedBeforeFeedback !== true) errors.push("TRANSFER_BEFORE_FEEDBACK_REQUIRED");
  return errors;
}

function validateDeterministicPlan(value) {
  const errors = exactKeyErrors(value, ["testPlans"], "DETERMINISTIC_PLAN");
  const expectedIds = new Set(["kepler-circular-r1-v1", "kepler-eccentric-a1-e04-v1"]);
  const returnedIds = new Set();
  for (const plan of value?.testPlans ?? []) {
    errors.push(...exactKeyErrors(
      plan,
      ["experimentId", "initialState", "referenceId", "observables", "interval", "positionRmseTolerance"],
      "TEST_PLAN",
    ));
    returnedIds.add(plan.experimentId);
  }
  if (
    value?.testPlans?.length !== 2
    || returnedIds.size !== 2
    || [...expectedIds].some((id) => !returnedIds.has(id))
  ) errors.push("TEST_PLAN_IDS_REQUIRED");
  return errors;
}

function completionStatus(learnerState, replay, interpretation) {
  if (
    validateLearnerState(learnerState, interpretation).length !== 0
    || validateBeliefReplay(replay, learnerState).length !== 0
  ) {
    return "REFLECTION_INCOMPLETE";
  }
  return "COMPLETE";
}

function buildCompileRequest(interpretation, learnerState, deterministicPlan) {
  const selectedMeaning = learnerState.selectedMeaning;
  const baseInterpretation = interpretation.candidates.find(
    (candidate) => candidate.id === selectedMeaning.baseInterpretationId,
  );
  const reviewById = new Map(learnerState.thoughtMapReview.map((review) => [review.thoughtUnitId, review]));
  return {
    schemaVersion: "noether.compile-request.v1",
    utterance: interpretation.utterance,
    baseInterpretation,
    selectedMeaning,
    premiseOverlays: selectedMeaning.approvedPremiseIds.map((premiseId) => {
      const unit = interpretation.thoughtUnits.find((candidateUnit) => candidateUnit.id === premiseId);
      const review = reviewById.get(premiseId);
      return {
        premiseId,
        originalParaphrase: unit.paraphrase,
        learnerParaphrase: review.action === "correct" ? review.correctedParaphrase : unit.paraphrase,
      };
    }),
    domain: "nondimensional-central-force-v1",
    experiments: deterministicPlan.testPlans.map(({ experimentId, initialState }) => ({
      experimentId,
      initialState,
    })),
  };
}

function validateModel(model) {
  const modelKeys = model?.kind === "power_law"
    ? ["schemaVersion", "kind", "mu", "epsilon", "referenceLength"]
    : ["schemaVersion", "kind", "mu"];
  const errors = exactKeyErrors(model, modelKeys, "MODEL");
  if (model?.schemaVersion !== "noether.central-force.v1") errors.push("UNSUPPORTED_SCHEMA");
  if (!Number.isFinite(model?.mu) || model.mu < 0.8 || model.mu > 1.2) errors.push("MU_OUT_OF_RANGE");
  if (model?.kind === "power_law") {
    if (!Number.isFinite(model.epsilon) || Math.abs(model.epsilon) > 0.5) {
      errors.push("EPSILON_OUT_OF_RANGE");
    }
    if (!Number.isFinite(model.referenceLength) || model.referenceLength <= 0) {
      errors.push("DIMENSIONLESS_RATIO_REQUIRED");
    } else if (model.referenceLength > 10) {
      errors.push("REFERENCE_LENGTH_OUT_OF_RANGE");
    }
  } else if (model?.kind !== "inverse_square") {
    errors.push("UNSUPPORTED_FORCE_LAW");
  }
  return errors;
}

function validateInterpretation(value, requestSnapshot) {
  const errors = exactKeyErrors(
    value,
    ["schemaVersion", "utterance", "thoughtUnits", "thoughtLinks", "ambiguityStatus", "candidates", "clarifyingQuestion"],
    "INTERPRETATION",
  );
  if (value?.schemaVersion !== "noether.interpretation.v2") errors.push("UNSUPPORTED_INTERPRETATION_SCHEMA");
  if (value?.utterance !== requestSnapshot?.utterance) errors.push("RETURNED_UTTERANCE_MISMATCH");
  const requestUtterance = requestSnapshot?.utterance ?? "";
  const ids = new Set();
  for (const unit of value?.thoughtUnits ?? []) {
    errors.push(...exactKeyErrors(
      unit,
      ["id", "kind", "paraphrase", "quotedUserWords", "loadBearing"],
      "THOUGHT_UNIT",
    ));
    if (ids.has(unit.id)) errors.push("DUPLICATE_THOUGHT_ID");
    ids.add(unit.id);
    if (typeof unit.loadBearing !== "boolean") errors.push("THOUGHT_LOAD_BEARING_REQUIRED");
    if (!unit.quotedUserWords || !requestUtterance.includes(unit.quotedUserWords)) {
      errors.push("THOUGHT_QUOTE_NOT_IN_REQUEST");
    }
  }
  for (const link of value?.thoughtLinks ?? []) {
    errors.push(...exactKeyErrors(link, ["fromId", "toId", "relation"], "THOUGHT_LINK"));
    if (!ids.has(link.fromId) || !ids.has(link.toId)) errors.push("UNRESOLVED_THOUGHT_LINK");
  }
  for (const candidate of value?.candidates ?? []) {
    errors.push(...exactKeyErrors(
      candidate,
      [
        "id",
        "label",
        "semanticClass",
        "paraphrase",
        "quotedUserWords",
        "premiseIds",
        "hiddenAssumptions",
        "executableInV1",
      ],
      "INTERPRETATION_CANDIDATE",
    ));
    for (const quote of candidate.quotedUserWords ?? []) {
      if (!quote || !requestUtterance.includes(quote)) errors.push("CANDIDATE_QUOTE_NOT_IN_REQUEST");
    }
    const premiseIds = new Set(candidate.premiseIds ?? []);
    if (!candidate.premiseIds?.length || premiseIds.size !== candidate.premiseIds.length) {
      errors.push("CANDIDATE_PREMISES_REQUIRED");
    }
    for (const premiseId of premiseIds) {
      const premise = value?.thoughtUnits?.find((unit) => unit.id === premiseId);
      if (!premise) errors.push("UNRESOLVED_CANDIDATE_PREMISE");
      else if (!premise.loadBearing) errors.push("PREMISE_NOT_LOAD_BEARING");
    }
  }
  return errors;
}

function validateCompilation(value) {
  const errors = exactKeyErrors(
    value,
    ["schemaVersion", "interpretationId", "model", "predictions", "assumptions"],
    "COMPILATION",
  );
  if (value?.schemaVersion !== "noether.compilation.v2") errors.push("UNSUPPORTED_COMPILATION_SCHEMA");
  errors.push(...validateModel(value?.model));
  const expectedIds = new Set(["kepler-circular-r1-v1", "kepler-eccentric-a1-e04-v1"]);
  const returnedIds = new Set();
  for (const prediction of value?.predictions ?? []) {
    errors.push(...exactKeyErrors(
      prediction,
      ["experimentId", "expectedSignature", "expectedSeparation", "rationale"],
      "EXPERIMENT_PREDICTION",
    ));
    returnedIds.add(prediction.experimentId);
    if (!["closes", "precesses", "escapes", "unknown"].includes(prediction.expectedSignature)) {
      errors.push("INVALID_EXPECTED_SIGNATURE");
    }
    if (!["overlapping", "separating", "unknown"].includes(prediction.expectedSeparation)) {
      errors.push("INVALID_EXPECTED_SEPARATION");
    }
  }
  if (
    value?.predictions?.length !== 2
    || returnedIds.size !== 2
    || [...expectedIds].some((id) => !returnedIds.has(id))
  ) errors.push("TWO_UNIQUE_EXPERIMENT_PREDICTIONS_REQUIRED");
  return errors;
}

function validateRevisionRequest(value) {
  const errors = exactKeyErrors(
    value,
    ["fromSemanticClass", "trigger", "userClarification"],
    "REVISION_REQUEST",
  );
  errors.push(...exactKeyErrors(
    value?.trigger,
    ["code", "observedPeriapsisAdvance", "allowedAbsoluteAdvance"],
    "REVISION_TRIGGER",
  ));
  return errors;
}

function validateRevision(value) {
  const errors = exactKeyErrors(
    value,
    ["revisionId", "fromSemanticClass", "toSemanticClass", "semanticDelta", "compilation"],
    "REVISION",
  );
  errors.push(...validateCompilation(value?.compilation));
  return errors;
}

function validateBeliefReplay(value, learnerState) {
  const errors = exactKeyErrors(value, ["schemaVersion", "events"], "BELIEF_REPLAY");
  if (value?.schemaVersion !== "noether.belief-replay.v1") errors.push("UNSUPPORTED_REPLAY_SCHEMA");
  const allowedTypes = new Set([
    "request_frozen",
    "interpretation_received",
    "thought_review_committed",
    "meaning_committed",
    "learner_prediction_committed",
    "compilation_received",
    "experiment_reported",
    "evidence_reflection_committed",
    "belief_diff_committed",
    "revision_received",
    "revision_decided",
    "revision_run_reported",
    "transfer_submitted",
    "complete",
  ]);
  const allowedActors = new Set(["learner", "gpt", "engine"]);
  const events = value?.events ?? [];
  events.forEach((event, index) => {
    errors.push(...exactKeyErrors(event, ["sequence", "type", "actor", "snapshotId"], "REPLAY_EVENT"));
    if (event.sequence !== index + 1) errors.push("REPLAY_SEQUENCE_NOT_CONTIGUOUS");
    if (!allowedTypes.has(event.type)) errors.push("REPLAY_EVENT_TYPE_UNSUPPORTED");
    if (!allowedActors.has(event.actor)) errors.push("REPLAY_EVENT_ACTOR_UNSUPPORTED");
    if (!event.snapshotId) errors.push("REPLAY_SNAPSHOT_REQUIRED");
  });
  const indexes = (type) => events
    .map((event, index) => (event.type === type ? index : -1))
    .filter((index) => index >= 0);
  const oneIndex = (type) => indexes(type)[0] ?? -1;
  const experimentIndexes = indexes("experiment_reported");
  const experimentSnapshots = new Set(experimentIndexes.map((index) => events[index].snapshotId));
  if (experimentIndexes.length !== 2 || experimentSnapshots.size !== 2) {
    errors.push("TWO_DISTINCT_EXPERIMENT_REPORTS_REQUIRED");
  }
  for (const requiredType of [
    "evidence_reflection_committed",
    "belief_diff_committed",
    "revision_received",
    "revision_decided",
    "transfer_submitted",
    "complete",
  ]) {
    if (indexes(requiredType).length !== 1) errors.push(`REPLAY_EVENT_COUNT_INVALID:${requiredType}`);
  }
  const evidenceIndex = oneIndex("evidence_reflection_committed");
  const beliefIndex = oneIndex("belief_diff_committed");
  const revisionIndex = oneIndex("revision_received");
  const decisionIndex = oneIndex("revision_decided");
  const revisionRunIndex = oneIndex("revision_run_reported");
  const transferIndex = oneIndex("transfer_submitted");
  const completeIndex = oneIndex("complete");
  if (
    experimentIndexes.some((index) => index >= evidenceIndex)
    || evidenceIndex < 0
    || beliefIndex <= evidenceIndex
    || revisionIndex <= beliefIndex
    || decisionIndex <= revisionIndex
    || transferIndex <= decisionIndex
    || completeIndex !== events.length - 1
    || completeIndex <= transferIndex
  ) errors.push("REPLAY_EVENT_ORDER_INVALID");
  if (learnerState?.revisionDecision?.decision === "accept") {
    if (revisionRunIndex <= decisionIndex || revisionRunIndex >= transferIndex) {
      errors.push("ACCEPTED_REVISION_RUN_ORDER_INVALID");
    }
  } else if (learnerState?.revisionDecision?.decision === "decline" && revisionRunIndex >= 0) {
    errors.push("DECLINED_REVISION_MUST_NOT_RUN");
  }
  return errors;
}

function acceleration(model, x, y) {
  const radius = Math.hypot(x, y);
  const epsilon = model.kind === "power_law" ? model.epsilon : 0;
  const r0 = model.kind === "power_law" ? model.referenceLength : 1;
  const scale = -model.mu * (r0 / radius) ** epsilon / radius ** 3;
  return [scale * x, scale * y];
}

function verlet(model, totalTime, dt, sampleEvery = 20, initialState = IC) {
  let { x, y, vx, vy } = initialState;
  let [ax, ay] = acceleration(model, x, y);
  const samples = [{ x, y }];
  const steps = Math.round(totalTime / dt);
  for (let step = 1; step <= steps; step += 1) {
    vx += 0.5 * dt * ax;
    vy += 0.5 * dt * ay;
    x += dt * vx;
    y += dt * vy;
    [ax, ay] = acceleration(model, x, y);
    vx += 0.5 * dt * ax;
    vy += 0.5 * dt * ay;
    if (step % sampleEvery === 0 || step === steps) samples.push({ x, y });
  }
  return { x, y, samples };
}

function derivative(model, state) {
  const [ax, ay] = acceleration(model, state.x, state.y);
  return { x: state.vx, y: state.vy, vx: ax, vy: ay };
}

function add(state, derivativeValue, scale) {
  return {
    x: state.x + derivativeValue.x * scale,
    y: state.y + derivativeValue.y * scale,
    vx: state.vx + derivativeValue.vx * scale,
    vy: state.vy + derivativeValue.vy * scale,
  };
}

function rk4(model, totalTime, dt, sampleEvery = 20, initialState = IC) {
  let state = { ...initialState };
  const samples = [{ x: state.x, y: state.y }];
  const steps = Math.round(totalTime / dt);
  for (let step = 1; step <= steps; step += 1) {
    const k1 = derivative(model, state);
    const k2 = derivative(model, add(state, k1, dt / 2));
    const k3 = derivative(model, add(state, k2, dt / 2));
    const k4 = derivative(model, add(state, k3, dt));
    state = {
      x: state.x + (dt / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
      y: state.y + (dt / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
      vx: state.vx + (dt / 6) * (k1.vx + 2 * k2.vx + 2 * k3.vx + k4.vx),
      vy: state.vy + (dt / 6) * (k1.vy + 2 * k2.vy + 2 * k3.vy + k4.vy),
    };
    if (step % sampleEvery === 0 || step === steps) samples.push({ x: state.x, y: state.y });
  }
  return { ...state, samples };
}

function positionRmse(left, right) {
  if (left.length !== right.length) throw new Error("Sample lengths differ.");
  const meanSquared = left.reduce((sum, point, index) => {
    const dx = point.x - right[index].x;
    const dy = point.y - right[index].y;
    return sum + dx * dx + dy * dy;
  }, 0) / left.length;
  return Math.sqrt(meanSquared);
}

function classifyDiscrimination(candidatePrimary, candidateIndependent, referencePrimary) {
  const sampleSets = [candidatePrimary?.samples, candidateIndependent?.samples, referencePrimary?.samples];
  if (sampleSets.some((samples) => !Array.isArray(samples) || samples.length !== EXPECTED_PAIRED_SAMPLE_COUNT)) {
    return {
      status: "INCONCLUSIVE",
      reasonCode: "INSUFFICIENT_OBSERVATIONS",
      solverPositionRmse: null,
      referencePositionRmse: null,
    };
  }
  if (sampleSets.some((samples) => samples.some(
    (point) => !Number.isFinite(point?.x) || !Number.isFinite(point?.y),
  ))) {
    return {
      status: "INCONCLUSIVE",
      reasonCode: "NUMERICAL_UNCERTAINTY",
      solverPositionRmse: null,
      referencePositionRmse: null,
    };
  }
  const solverPositionRmse = positionRmse(candidatePrimary.samples, candidateIndependent.samples);
  const referencePositionRmse = positionRmse(candidatePrimary.samples, referencePrimary.samples);
  if (!Number.isFinite(solverPositionRmse) || !Number.isFinite(referencePositionRmse) || solverPositionRmse > 0.001) {
    return { status: "INCONCLUSIVE", reasonCode: "NUMERICAL_UNCERTAINTY", solverPositionRmse, referencePositionRmse };
  }
  return {
    status: referencePositionRmse > 0.05 ? "DISCRIMINATING" : "NON_DISCRIMINATING",
    reasonCode: referencePositionRmse > 0.05 ? "ABOVE_THRESHOLD" : "BELOW_THRESHOLD",
    solverPositionRmse,
    referencePositionRmse,
  };
}

const validErrors = validateModel(canonicalCompilation.model);
const missingScaleErrors = validateModel({
  schemaVersion: "noether.central-force.v1",
  kind: "power_law",
  mu: 1,
  epsilon: 0.1,
});
const upperScaleErrors = validateModel({
  schemaVersion: "noether.central-force.v1",
  kind: "power_law",
  mu: 1,
  epsilon: 0.1,
  referenceLength: 1000,
});
const muRangeErrors = validateModel({
  schemaVersion: "noether.central-force.v1",
  kind: "inverse_square",
  mu: 0.5,
});
const semanticClasses = new Set(canonicalInterpretation.candidates.map((candidate) => candidate.semanticClass));
const interpretationErrors = validateInterpretation(canonicalInterpretation, REQUEST_SNAPSHOT);
const interpretationUnknownKeyErrors = validateInterpretation({
  ...canonicalInterpretation,
  selectedModel: canonicalCompilation.model,
}, REQUEST_SNAPSHOT);
const interpretationNestedUnknownKeyErrors = validateInterpretation({
  ...canonicalInterpretation,
  thoughtUnits: [
    { ...canonicalInterpretation.thoughtUnits[0], confidence: 0.99 },
    canonicalInterpretation.thoughtUnits[1],
  ],
}, REQUEST_SNAPSHOT);
const mismatchedUtteranceErrors = validateInterpretation({
  ...canonicalInterpretation,
  utterance: "Gravity falls off faster, so that must be what I said.",
}, REQUEST_SNAPSHOT);
const outsideQuoteErrors = validateInterpretation({
  ...canonicalInterpretation,
  thoughtUnits: [
    { ...canonicalInterpretation.thoughtUnits[0], quotedUserWords: "words the learner never used" },
    canonicalInterpretation.thoughtUnits[1],
  ],
}, REQUEST_SNAPSHOT);
const compilationErrors = validateCompilation(canonicalCompilation);
const compilationUnknownKeyErrors = validateCompilation({
  ...canonicalCompilation,
  deterministicTestPlan: canonicalDeterministicPlan,
});
const compilationNestedUnknownKeyErrors = validateCompilation({
  ...canonicalCompilation,
  predictions: [
    { ...canonicalCompilation.predictions[0], generatedThreshold: 0.05 },
    canonicalCompilation.predictions[1],
  ],
});
const duplicatePredictionErrors = validateCompilation({
  ...canonicalCompilation,
  predictions: [canonicalCompilation.predictions[0], canonicalCompilation.predictions[0]],
});
const deterministicPlanErrors = validateDeterministicPlan(canonicalDeterministicPlan);
const learnerStateErrors = validateLearnerState(canonicalLearnerState, canonicalInterpretation);
const rejectedSelectedPremiseErrors = validateLearnerState({
  ...canonicalLearnerState,
  thoughtMapReview: canonicalLearnerState.thoughtMapReview.map((review) => (
    review.thoughtUnitId === "different-gravity" ? { ...review, action: "reject" } : review
  )),
}, canonicalInterpretation);
const revisionRequestErrors = validateRevisionRequest(revisionRequest);
const revisionErrors = validateRevision(semanticRevision);
const replayErrors = validateBeliefReplay(canonicalBeliefReplay, canonicalLearnerState);
const outOfOrderReplayErrors = validateBeliefReplay({
  ...canonicalBeliefReplay,
  events: canonicalBeliefReplay.events.map((event) => {
    if (event.sequence === 10) return { ...event, type: "revision_received", actor: "gpt" };
    if (event.sequence === 11) return { ...event, type: "belief_diff_committed", actor: "learner" };
    return event;
  }),
}, canonicalLearnerState);
const learnerPredictionErrors = validateLearnerPrediction(canonicalLearnerState.learnerPrediction);
const missingPredictionErrors = validateLearnerPrediction({
  ...canonicalLearnerState.learnerPrediction,
  reason: "",
});
const completeStatus = completionStatus(
  canonicalLearnerState,
  canonicalBeliefReplay,
  canonicalInterpretation,
);
const incompleteStatus = completionStatus(
  { learnerPrediction: canonicalLearnerState.learnerPrediction },
  canonicalBeliefReplay,
  canonicalInterpretation,
);
const emptyExplanationStatus = completionStatus(
  {
    ...canonicalLearnerState,
    evidenceReflection: {
      nondiscriminationExplanation: "",
      coherenceVsReferenceExplanation: "",
    },
  },
  canonicalBeliefReplay,
  canonicalInterpretation,
);
const compileRequest = buildCompileRequest(
  canonicalInterpretation,
  canonicalLearnerState,
  canonicalDeterministicPlan,
);
const compileRequestText = JSON.stringify(compileRequest);
const leakedLearnerCommitment = ["expectedSignature", "chosenExperiment", "reason", "confidence"]
  .filter((field) => compileRequestText.includes(field));

const reference = { schemaVersion: "noether.central-force.v1", kind: "inverse_square", mu: 1 };
const exponentCandidate = canonicalCompilation.model;
const strengthCandidate = semanticRevision.compilation.model;
const referenceVerlet = verlet(reference, GOLDEN_TOTAL_TIME, GOLDEN_DT, GOLDEN_SAMPLE_EVERY);
const exponentVerlet = verlet(exponentCandidate, GOLDEN_TOTAL_TIME, GOLDEN_DT, GOLDEN_SAMPLE_EVERY);
const exponentRk4 = rk4(exponentCandidate, GOLDEN_TOTAL_TIME, GOLDEN_DT, GOLDEN_SAMPLE_EVERY);
const strengthVerlet = verlet(strengthCandidate, GOLDEN_TOTAL_TIME, GOLDEN_DT, GOLDEN_SAMPLE_EVERY);
const circularReferenceVerlet = verlet(
  reference,
  GOLDEN_TOTAL_TIME,
  GOLDEN_DT,
  GOLDEN_SAMPLE_EVERY,
  CIRCULAR_IC,
);
const circularExponentVerlet = verlet(
  exponentCandidate,
  GOLDEN_TOTAL_TIME,
  GOLDEN_DT,
  GOLDEN_SAMPLE_EVERY,
  CIRCULAR_IC,
);
const circularExponentRk4 = rk4(
  exponentCandidate,
  GOLDEN_TOTAL_TIME,
  GOLDEN_DT,
  GOLDEN_SAMPLE_EVERY,
  CIRCULAR_IC,
);
const circularDiscrimination = classifyDiscrimination(
  circularExponentVerlet,
  circularExponentRk4,
  circularReferenceVerlet,
);
const eccentricDiscrimination = classifyDiscrimination(exponentVerlet, exponentRk4, referenceVerlet);

const emptyDiscrimination = classifyDiscrimination(
  { samples: [] },
  { samples: [] },
  { samples: [] },
);
const onePointDiscrimination = classifyDiscrimination(
  { samples: [{ x: 1, y: 0 }] },
  { samples: [{ x: 1, y: 0 }] },
  { samples: [{ x: 1, y: 0 }] },
);
const mismatchedDiscrimination = classifyDiscrimination(
  exponentVerlet,
  { samples: exponentRk4.samples.slice(0, -1) },
  referenceVerlet,
);
const nonFiniteCoordinateSamples = exponentRk4.samples.map((point, index) => (
  index === 0 ? { x: Number.NaN, y: point.y } : point
));
const nonFiniteCoordinateDiscrimination = classifyDiscrimination(
  exponentVerlet,
  { samples: nonFiniteCoordinateSamples },
  referenceVerlet,
);
const overflowingMetricSamples = exponentRk4.samples.map((point, index) => (
  index === 0 ? { x: Number.MAX_VALUE, y: point.y } : point
));
const nonFiniteMetricDiscrimination = classifyDiscrimination(
  exponentVerlet,
  { samples: overflowingMetricSamples },
  referenceVerlet,
);
const solverDisagreementSamples = exponentRk4.samples.map((point) => ({ x: point.x + 0.01, y: point.y }));
const solverDisagreementDiscrimination = classifyDiscrimination(
  exponentVerlet,
  { samples: solverDisagreementSamples },
  referenceVerlet,
);

const results = {
  interpretation: {
    schemaVersion: canonicalInterpretation.schemaVersion,
    thoughtUnitCount: canonicalInterpretation.thoughtUnits.length,
    thoughtLinkCount: canonicalInterpretation.thoughtLinks.length,
    errors: interpretationErrors,
    candidateCount: canonicalInterpretation.candidates.length,
    distinctSemanticClasses: semanticClasses.size,
  },
  contractValidation: {
    interpretationUnknownKeyErrors,
    interpretationNestedUnknownKeyErrors,
    mismatchedUtteranceErrors,
    outsideQuoteErrors,
    compilationErrors,
    compilationUnknownKeyErrors,
    compilationNestedUnknownKeyErrors,
    duplicatePredictionErrors,
    deterministicPlanErrors,
    learnerStateErrors,
    rejectedSelectedPremiseErrors,
    revisionRequestErrors,
    revisionErrors,
    replayErrors,
    outOfOrderReplayErrors,
  },
  learnerState: {
    learnerPredictionErrors,
    missingPredictionErrors,
    completeStatus,
    incompleteStatus,
    emptyExplanationStatus,
    leakedLearnerCommitment,
  },
  validation: { validErrors, missingScaleErrors, upperScaleErrors, muRangeErrors },
  exponentCandidate: {
    solverPositionRmse: positionRmse(exponentVerlet.samples, exponentRk4.samples),
    referencePositionRmse: positionRmse(exponentVerlet.samples, referenceVerlet.samples),
  },
  experimentDiscrimination: {
    expectedPairedSampleCount: EXPECTED_PAIRED_SAMPLE_COUNT,
    circular: circularDiscrimination,
    eccentric: eccentricDiscrimination,
    adversarial: {
      empty: emptyDiscrimination,
      onePoint: onePointDiscrimination,
      mismatched: mismatchedDiscrimination,
      nonFiniteCoordinate: nonFiniteCoordinateDiscrimination,
      nonFiniteMetric: nonFiniteMetricDiscrimination,
      solverDisagreement: solverDisagreementDiscrimination,
    },
  },
  strengthCandidate: {
    referencePositionRmse: positionRmse(strengthVerlet.samples, referenceVerlet.samples),
  },
  semanticRevision: {
    fromClass: semanticRevision.fromSemanticClass,
    toClass: semanticRevision.toSemanticClass,
    modelKindChanged: exponentCandidate.kind !== strengthCandidate.kind,
  },
};

console.log(JSON.stringify(results, null, 2));

if (semanticClasses.size < 2) throw new Error("Compiler fixture must expose competing meanings.");
if (interpretationErrors.length !== 0) {
  throw new Error(`Interpretation fixture rejected: ${interpretationErrors.join(", ")}`);
}
if (!interpretationUnknownKeyErrors.includes("INTERPRETATION_UNKNOWN_KEY:selectedModel")) {
  throw new Error("Strict interpretation-v2 must reject unknown top-level keys.");
}
if (!interpretationNestedUnknownKeyErrors.includes("THOUGHT_UNIT_UNKNOWN_KEY:confidence")) {
  throw new Error("Strict interpretation-v2 must reject unknown nested keys.");
}
if (!mismatchedUtteranceErrors.includes("RETURNED_UTTERANCE_MISMATCH")) {
  throw new Error("Returned utterance must match the immutable learner request snapshot byte-for-byte.");
}
if (!outsideQuoteErrors.includes("THOUGHT_QUOTE_NOT_IN_REQUEST")) {
  throw new Error("Thought-unit quotes must be exact substrings of the immutable request snapshot.");
}
if (compilationErrors.length !== 0) {
  throw new Error(`Compilation fixture rejected: ${compilationErrors.join(", ")}`);
}
if (!compilationUnknownKeyErrors.includes("COMPILATION_UNKNOWN_KEY:deterministicTestPlan")) {
  throw new Error("Strict compilation-v2 must reject deterministic plans supplied as GPT fields.");
}
if (!compilationNestedUnknownKeyErrors.includes("EXPERIMENT_PREDICTION_UNKNOWN_KEY:generatedThreshold")) {
  throw new Error("Strict compilation-v2 must reject generated thresholds in predictions.");
}
if (!duplicatePredictionErrors.includes("TWO_UNIQUE_EXPERIMENT_PREDICTIONS_REQUIRED")) {
  throw new Error("Compilation-v2 must contain exactly one prediction for each frozen experiment.");
}
for (const [name, errors] of [
  ["deterministic plan", deterministicPlanErrors],
  ["learner state", learnerStateErrors],
  ["revision request", revisionRequestErrors],
  ["revision", revisionErrors],
  ["belief replay", replayErrors],
]) {
  if (errors.length !== 0) throw new Error(`Canonical ${name} fixture rejected: ${errors.join(", ")}`);
}
if (!rejectedSelectedPremiseErrors.includes("SELECTED_PREMISE_NOT_APPROVED")) {
  throw new Error("A rejected premise must not feed the selected learner meaning.");
}
if (!outOfOrderReplayErrors.includes("REPLAY_EVENT_ORDER_INVALID")) {
  throw new Error("Belief replay must reject a GPT revision that precedes the learner belief diff.");
}
if (learnerPredictionErrors.length !== 0) throw new Error("Complete learner prediction must pass.");
if (!missingPredictionErrors.includes("PREDICTION_REQUIRED")) {
  throw new Error("Compile/run must reject an incomplete learner prediction.");
}
if (
  completeStatus !== "COMPLETE"
  || incompleteStatus !== "REFLECTION_INCOMPLETE"
  || emptyExplanationStatus !== "REFLECTION_INCOMPLETE"
) {
  throw new Error("Reflection and transfer must gate complete status.");
}
if (leakedLearnerCommitment.length !== 0) {
  throw new Error(`Compile request leaked learner commitment: ${leakedLearnerCommitment.join(", ")}`);
}
if (validErrors.length !== 0) throw new Error(`Valid model rejected: ${validErrors.join(", ")}`);
if (!missingScaleErrors.includes("DIMENSIONLESS_RATIO_REQUIRED")) {
  throw new Error("Exponent change without reference length must be rejected.");
}
if (!upperScaleErrors.includes("REFERENCE_LENGTH_OUT_OF_RANGE")) {
  throw new Error("Reference length above the frozen upper bound must be rejected.");
}
if (!muRangeErrors.includes("MU_OUT_OF_RANGE")) {
  throw new Error("Source strength outside the certified box must be rejected.");
}
if (results.exponentCandidate.solverPositionRmse > 1e-3) {
  throw new Error("Independent solvers disagree beyond the numerical-credibility threshold.");
}
if (results.exponentCandidate.referencePositionRmse <= 0.05) {
  throw new Error("Exponent candidate should fail the named reference benchmark.");
}
if (EXPECTED_PAIRED_SAMPLE_COUNT !== 2515) {
  throw new Error(`Frozen four-period cadence must yield exactly 2515 samples, got ${EXPECTED_PAIRED_SAMPLE_COUNT}.`);
}
for (const [name, trajectory] of [
  ["reference Verlet", referenceVerlet],
  ["exponent Verlet", exponentVerlet],
  ["exponent RK4", exponentRk4],
  ["circular reference Verlet", circularReferenceVerlet],
  ["circular exponent Verlet", circularExponentVerlet],
  ["circular exponent RK4", circularExponentRk4],
]) {
  if (trajectory.samples.length !== EXPECTED_PAIRED_SAMPLE_COUNT) {
    throw new Error(`${name} produced ${trajectory.samples.length} samples; expected ${EXPECTED_PAIRED_SAMPLE_COUNT}.`);
  }
}
if (circularDiscrimination.status !== "NON_DISCRIMINATING") {
  throw new Error(`Circular experiment must be NON_DISCRIMINATING, got ${circularDiscrimination.status}.`);
}
if (eccentricDiscrimination.status !== "DISCRIMINATING") {
  throw new Error(`Eccentric experiment must be DISCRIMINATING, got ${eccentricDiscrimination.status}.`);
}
for (const [name, result] of [
  ["empty", emptyDiscrimination],
  ["one-point", onePointDiscrimination],
  ["mismatched", mismatchedDiscrimination],
]) {
  if (result.status !== "INCONCLUSIVE" || result.reasonCode !== "INSUFFICIENT_OBSERVATIONS") {
    throw new Error(`${name} samples must be INCONCLUSIVE / INSUFFICIENT_OBSERVATIONS.`);
  }
}
for (const [name, result] of [
  ["non-finite coordinate", nonFiniteCoordinateDiscrimination],
  ["non-finite metric", nonFiniteMetricDiscrimination],
  ["solver disagreement", solverDisagreementDiscrimination],
]) {
  if (result.status !== "INCONCLUSIVE" || result.reasonCode !== "NUMERICAL_UNCERTAINTY") {
    throw new Error(`${name} must be INCONCLUSIVE / NUMERICAL_UNCERTAINTY.`);
  }
}
if (!results.semanticRevision.modelKindChanged) {
  throw new Error("Golden revision must change semantic class, not merely tune epsilon.");
}
if (results.strengthCandidate.referencePositionRmse <= 0.05) {
  throw new Error("Semantic revision is a new hypothesis, not an automatic evidence pass.");
}
