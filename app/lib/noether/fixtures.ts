/** Checked-in planning fixtures. These are never represented as live model output. */

import {
  CIRCULAR_EXPERIMENT_ID,
  COMPILATION_SCHEMA,
  ECCENTRIC_EXPERIMENT_ID,
  FAILURE_PACKET_SCHEMA,
  GOLDEN_TOTAL_TIME,
  INTERPRETATION_SCHEMA,
  MODEL_SCHEMA,
  REFERENCE_RMSE_THRESHOLD,
  REPLAY_SCHEMA,
  SOLVER_RMSE_THRESHOLD,
  deepFreeze,
} from "./contracts.ts";
import type {
  BeliefReplay,
  Compilation,
  DeepReadonly,
  DeterministicPlan,
  FailurePacket,
  Interpretation,
  LearnerCommitment,
  LearnerState,
  RequestSnapshot,
  RevisionRequest,
  SemanticRevision,
} from "./contracts.ts";

export const FIXTURE_PROVENANCE = "CANONICAL PLANNING FIXTURE" as const;

export const REQUEST_SNAPSHOT: DeepReadonly<RequestSnapshot> = deepFreeze({
  utterance: "I have this eccentric orbit dataset. What if gravity is a little different around this orbit?",
});

export const CANONICAL_INTERPRETATION: DeepReadonly<Interpretation> = deepFreeze({
  schemaVersion: INTERPRETATION_SCHEMA,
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

export const UNAMBIGUOUS_STRENGTH_REQUEST: DeepReadonly<RequestSnapshot> = deepFreeze({
  utterance: "make gravity exactly twice as strong",
});

export const UNAMBIGUOUS_STRENGTH_INTERPRETATION: DeepReadonly<Interpretation> = deepFreeze({
  schemaVersion: INTERPRETATION_SCHEMA,
  utterance: UNAMBIGUOUS_STRENGTH_REQUEST.utterance,
  thoughtUnits: [
    {
      id: "twice-strength",
      kind: "causal_claim",
      paraphrase: "The learner asks to change source strength while retaining the radial law.",
      quotedUserWords: "gravity exactly twice as strong",
      loadBearing: true,
    },
  ],
  thoughtLinks: [],
  ambiguityStatus: "unambiguous",
  candidates: [
    {
      id: "twice-source",
      label: "Twice the source strength",
      semanticClass: "source_strength_change",
      paraphrase: "Double the source-strength scale without changing inverse-square falloff.",
      quotedUserWords: ["twice as strong"],
      premiseIds: ["twice-strength"],
      hiddenAssumptions: ["The requested factor applies to the source-strength scale."],
      executableInV1: true,
    },
  ],
  clarifyingQuestion: null,
});

export const CANONICAL_COMPILATION: DeepReadonly<Compilation> = deepFreeze({
  schemaVersion: COMPILATION_SCHEMA,
  interpretationId: "meaning-exponent",
  model: {
    schemaVersion: MODEL_SCHEMA,
    kind: "power_law",
    mu: 1,
    epsilon: 0.1,
    referenceLength: 1,
  },
  predictions: [
    {
      experimentId: CIRCULAR_EXPERIMENT_ID,
      expectedSignature: "closes",
      expectedSeparation: "overlapping",
      rationale: "At the reference radius, both force laws begin with the same acceleration.",
    },
    {
      experimentId: ECCENTRIC_EXPERIMENT_ID,
      expectedSignature: "precesses",
      expectedSeparation: "separating",
      rationale: "The eccentric orbit samples radii where the changed falloff accumulates a visible phase difference.",
    },
  ],
  assumptions: ["The nondimensional reference length is one."],
});

export const CANONICAL_DETERMINISTIC_PLAN: DeepReadonly<DeterministicPlan> = deepFreeze({
  testPlans: [
    {
      experimentId: CIRCULAR_EXPERIMENT_ID,
      initialState: [1, 0, 0, 1],
      referenceId: CIRCULAR_EXPERIMENT_ID,
      observables: ["radial_span", "position_rmse"],
      interval: [0, GOLDEN_TOTAL_TIME],
      positionRmseTolerance: REFERENCE_RMSE_THRESHOLD,
    },
    {
      experimentId: ECCENTRIC_EXPERIMENT_ID,
      initialState: [0.6, 0, 0, Math.sqrt(7 / 3)],
      referenceId: ECCENTRIC_EXPERIMENT_ID,
      observables: ["periapsis_advance", "position_rmse"],
      interval: [0, GOLDEN_TOTAL_TIME],
      positionRmseTolerance: REFERENCE_RMSE_THRESHOLD,
    },
  ],
});

export const CANONICAL_LEARNER_COMMITMENT: DeepReadonly<LearnerCommitment> = deepFreeze({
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
});

export const CANONICAL_LEARNER_STATE: DeepReadonly<LearnerState> = deepFreeze({
  ...CANONICAL_LEARNER_COMMITMENT,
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

export const CANONICAL_BELIEF_REPLAY: DeepReadonly<BeliefReplay> = deepFreeze({
  schemaVersion: REPLAY_SCHEMA,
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
  ].map(([type, actor, snapshotId], index) => ({
    sequence: index + 1,
    type,
    actor,
    snapshotId,
  })) as BeliefReplay["events"],
});

export const CANONICAL_REVISION_REQUEST: DeepReadonly<RevisionRequest> = deepFreeze({
  fromSemanticClass: "radial_exponent_change",
  trigger: {
    code: "REFERENCE_DISAGREEMENT",
    observedPeriapsisAdvance: 0.3529808168651041,
    allowedAbsoluteAdvance: 0.02,
  },
  userClarification: "Maybe I meant weaker everywhere, not a faster falloff.",
});

export const CANONICAL_SEMANTIC_REVISION: DeepReadonly<SemanticRevision> = deepFreeze({
  revisionId: "revision-001",
  fromSemanticClass: "radial_exponent_change",
  toSemanticClass: "source_strength_change",
  semanticDelta: "Change the source-strength scale while restoring inverse-square radial falloff.",
  compilation: {
    schemaVersion: COMPILATION_SCHEMA,
    interpretationId: "meaning-strength",
    model: {
      schemaVersion: MODEL_SCHEMA,
      kind: "inverse_square",
      mu: 0.8,
    },
    predictions: [
      {
        experimentId: CIRCULAR_EXPERIMENT_ID,
        expectedSignature: "closes",
        expectedSeparation: "separating",
        rationale: "The frozen initial velocity is no longer circular, but inverse-square motion still closes.",
      },
      {
        experimentId: ECCENTRIC_EXPERIMENT_ID,
        expectedSignature: "closes",
        expectedSeparation: "separating",
        rationale: "Inverse-square motion still closes, but changed source strength alters the orbit and period relative to the reference.",
      },
    ],
    assumptions: ["The force retains inverse-square radial shape."],
  },
});

export const CANONICAL_FAILURE_PACKET: DeepReadonly<FailurePacket> = deepFreeze({
  schemaVersion: FAILURE_PACKET_SCHEMA,
  runId: "run-001-eccentric",
  experimentId: ECCENTRIC_EXPERIMENT_ID,
  validationCodes: [],
  interval: [0, GOLDEN_TOTAL_TIME],
  provenance: {
    referenceId: ECCENTRIC_EXPERIMENT_ID,
    source: "analytic/synthetic inverse-square baseline generated by NOETHER",
    evidenceType: "synthetic",
    fitStatus: "held_out",
  },
  solverPositionRmse: 0.000009159096726634062,
  referencePositionRmse: 0.9335933258372409,
  solverThreshold: SOLVER_RMSE_THRESHOLD,
  referenceThreshold: REFERENCE_RMSE_THRESHOLD,
  energyDrift: 3.43e-7,
  angularMomentumDrift: 2.37e-14,
  discrimination: {
    experimentId: ECCENTRIC_EXPERIMENT_ID,
    comparedModelIds: ["power-law-e01", "inverse-square-mu1"],
    observable: "position_rmse",
    measuredSeparation: 0.9335933258372409,
    separationThreshold: REFERENCE_RMSE_THRESHOLD,
    status: "DISCRIMINATING",
    reasonCode: "ABOVE_THRESHOLD",
  },
});
