import assert from "node:assert/strict";
import test from "node:test";

import {
  CANONICAL_BELIEF_REPLAY,
  CANONICAL_COMPILATION,
  CANONICAL_DETERMINISTIC_PLAN,
  CANONICAL_FAILURE_PACKET,
  CANONICAL_INTERPRETATION,
  CANONICAL_LEARNER_COMMITMENT,
  CANONICAL_LEARNER_STATE,
  CANONICAL_REVISION_REQUEST,
  CANONICAL_SEMANTIC_REVISION,
  REQUEST_SNAPSHOT,
  UNAMBIGUOUS_STRENGTH_INTERPRETATION,
  UNAMBIGUOUS_STRENGTH_REQUEST,
  buildCompileRequest,
  completionStatus,
  validateBeliefReplay,
  validateCentralForceHypothesis,
  validateCompilation,
  validateDeterministicPlan,
  validateFailurePacket,
  validateInterpretation,
  validateLearnerCommitment,
  validateLearnerPrediction,
  validateLearnerState,
  validateModel,
  validateRevision,
  validateRevisionRequest,
} from "../lib/noether/index.ts";

type Mutable<T> = T extends readonly (infer Item)[]
  ? Mutable<Item>[]
  : T extends object
    ? { -readonly [Key in keyof T]: Mutable<T[Key]> }
    : T;

function clone<T>(value: T): Mutable<T> {
  return structuredClone(value) as Mutable<T>;
}

function expectCode(errors: readonly string[], code: string): void {
  assert.ok(errors.includes(code), `Expected ${code}; received ${errors.join(", ")}`);
}

test("canonical v2 contracts and G10 unambiguous interpretation pass", () => {
  assert.deepEqual(validateInterpretation(CANONICAL_INTERPRETATION, REQUEST_SNAPSHOT), []);
  assert.deepEqual(validateInterpretation(UNAMBIGUOUS_STRENGTH_INTERPRETATION, UNAMBIGUOUS_STRENGTH_REQUEST), []);
  assert.deepEqual(validateCompilation(CANONICAL_COMPILATION), []);
  assert.deepEqual(validateModel(CANONICAL_COMPILATION.model), []);
  assert.deepEqual(validateDeterministicPlan(CANONICAL_DETERMINISTIC_PLAN), []);
  assert.deepEqual(validateLearnerCommitment(CANONICAL_LEARNER_COMMITMENT, CANONICAL_INTERPRETATION), []);
  assert.deepEqual(validateLearnerState(CANONICAL_LEARNER_STATE, CANONICAL_INTERPRETATION), []);
  assert.deepEqual(validateFailurePacket(CANONICAL_FAILURE_PACKET), []);
  assert.deepEqual(validateRevisionRequest(CANONICAL_REVISION_REQUEST), []);
  assert.deepEqual(validateRevision(CANONICAL_SEMANTIC_REVISION), []);
  assert.deepEqual(validateBeliefReplay(CANONICAL_BELIEF_REPLAY, CANONICAL_LEARNER_STATE), []);
  assert.equal(completionStatus(CANONICAL_LEARNER_STATE, CANONICAL_BELIEF_REPLAY, CANONICAL_INTERPRETATION), "COMPLETE");
});

test("v1 domain gate accepts central-force language and refuses unrelated topics", () => {
  assert.deepEqual(validateCentralForceHypothesis(CANONICAL_INTERPRETATION.utterance), []);
  assert.deepEqual(validateCentralForceHypothesis("What if the pull gets weaker farther away?"), []);
  expectCode(validateCentralForceHypothesis("The weather is sunny today."), "OUT_OF_DOMAIN");
  expectCode(validateCentralForceHypothesis("Could quantum fields explain consciousness?"), "OUT_OF_DOMAIN");
});

test("compile request is independent of the learner prediction and deeply immutable", () => {
  const request = buildCompileRequest(
    CANONICAL_INTERPRETATION,
    CANONICAL_LEARNER_COMMITMENT,
    CANONICAL_DETERMINISTIC_PLAN,
  );
  const serialized = JSON.stringify(request);
  for (const forbidden of ["expectedSignature", "chosenExperiment", "confidence", "reason"]) {
    assert.equal(serialized.includes(`\"${forbidden}\"`), false, `${forbidden} leaked into compile request`);
  }
  assert.equal(Object.isFrozen(request), true);
  assert.equal(Object.isFrozen(request.premiseOverlays), true);
  assert.equal(Object.isFrozen(request.selectedMeaning), true);
  assert.throws(() => {
    (request.selectedMeaning as { id: string }).id = "mutated";
  }, TypeError);
});

test("source anchoring rejects rewritten utterances, outside quotes, and unresolved links", () => {
  const rewritten = clone(CANONICAL_INTERPRETATION);
  rewritten.utterance = "Gravity falls off faster, so that must be what I said.";
  expectCode(validateInterpretation(rewritten, REQUEST_SNAPSHOT), "RETURNED_UTTERANCE_MISMATCH");

  const thoughtQuote = clone(CANONICAL_INTERPRETATION);
  thoughtQuote.thoughtUnits[0]!.quotedUserWords = "words never supplied";
  expectCode(validateInterpretation(thoughtQuote, REQUEST_SNAPSHOT), "THOUGHT_QUOTE_NOT_IN_REQUEST");

  const candidateQuote = clone(CANONICAL_INTERPRETATION);
  candidateQuote.candidates[0]!.quotedUserWords = ["invented learner quote"];
  expectCode(validateInterpretation(candidateQuote, REQUEST_SNAPSHOT), "CANDIDATE_QUOTE_NOT_IN_REQUEST");

  const brokenLink = clone(CANONICAL_INTERPRETATION);
  brokenLink.thoughtLinks[0]!.toId = "missing-unit";
  expectCode(validateInterpretation(brokenLink, REQUEST_SNAPSHOT), "UNRESOLVED_THOUGHT_LINK");

  const brokenPremise = clone(CANONICAL_INTERPRETATION);
  brokenPremise.candidates[0]!.premiseIds = ["missing-unit"];
  expectCode(validateInterpretation(brokenPremise, REQUEST_SNAPSHOT), "UNRESOLVED_CANDIDATE_PREMISE");

  const nonLoadBearingPremise = clone(CANONICAL_INTERPRETATION);
  nonLoadBearingPremise.thoughtUnits[0]!.loadBearing = false;
  expectCode(validateInterpretation(nonLoadBearingPremise, REQUEST_SNAPSHOT), "PREMISE_NOT_LOAD_BEARING");
});

test("interpretation candidates must differ in meaning and report executable scope honestly", () => {
  const duplicate = clone(CANONICAL_INTERPRETATION);
  duplicate.candidates[1] = {
    ...clone(duplicate.candidates[0]!),
    id: "copied-strength",
    semanticClass: "source_strength_change",
  };
  expectCode(validateInterpretation(duplicate, REQUEST_SNAPSHOT), "DUPLICATE_CANDIDATE_MEANING");

  const punctuationDuplicate = clone(CANONICAL_INTERPRETATION);
  punctuationDuplicate.candidates[1]!.paraphrase = "KEEP the strength scale—but make radial falloff slightly steeper!!!";
  expectCode(validateInterpretation(punctuationDuplicate, REQUEST_SNAPSHOT), "DUPLICATE_CANDIDATE_MEANING");

  const dishonestExecutable = clone(CANONICAL_INTERPRETATION);
  dishonestExecutable.candidates[2]!.executableInV1 = true;
  expectCode(validateInterpretation(dishonestExecutable, REQUEST_SNAPSHOT), "CANDIDATE_EXECUTABILITY_MISMATCH");
});

test("strict GPT boundary rejects extra properties, authority language, and executable text", () => {
  const extra = clone(CANONICAL_INTERPRETATION) as unknown as Record<string, unknown>;
  extra.selectedModel = CANONICAL_COMPILATION.model;
  expectCode(validateInterpretation(extra, REQUEST_SNAPSHOT), "INTERPRETATION_UNKNOWN_KEY:selectedModel");

  const nestedExtra = clone(CANONICAL_INTERPRETATION) as unknown as {
    thoughtUnits: Array<Record<string, unknown>>;
  };
  nestedExtra.thoughtUnits[0]!.confidence = 0.99;
  expectCode(validateInterpretation(nestedExtra, REQUEST_SNAPSHOT), "THOUGHT_UNIT_UNKNOWN_KEY:confidence");

  const authority = clone(CANONICAL_COMPILATION);
  authority.predictions[0]!.rationale = "This proves the correct model.";
  expectCode(validateCompilation(authority), "MODEL_AUTHORITY_LANGUAGE");

  const codeText = clone(CANONICAL_COMPILATION);
  codeText.assumptions = ["```javascript\nconst force = () => 1\n```"];
  expectCode(validateCompilation(codeText), "MODEL_CODE_SHAPED_TEXT");

  const codeField = { ...clone(CANONICAL_COMPILATION.model), forceCode: "return 1" };
  expectCode(validateModel(codeField), "MODEL_CODE_FIELD_FORBIDDEN");

  const threshold = { ...clone(CANONICAL_COMPILATION.model), positionRmseThreshold: 0.05 };
  expectCode(validateModel(threshold), "MODEL_SUPPLIED_THRESHOLD");
});

test("model validator enforces dimension, range, finite-number, version, and kind laws", () => {
  const missingScale = {
    schemaVersion: "noether.central-force.v1",
    kind: "power_law",
    mu: 1,
    epsilon: 0.1,
  };
  expectCode(validateModel(missingScale), "DIMENSIONLESS_RATIO_REQUIRED");
  expectCode(validateModel({ ...missingScale, referenceLength: 1000 }), "REFERENCE_LENGTH_OUT_OF_RANGE");
  expectCode(validateModel({ schemaVersion: "noether.central-force.v1", kind: "inverse_square", mu: 0.5 }), "MU_OUT_OF_RANGE");
  expectCode(validateModel({ schemaVersion: "noether.central-force.v1", kind: "inverse_square", mu: 5 }), "MU_OUT_OF_RANGE");
  expectCode(validateModel({ schemaVersion: "noether.central-force.v1", kind: "inverse_square", mu: Number.NaN }), "MU_OUT_OF_RANGE");
  expectCode(validateModel({ ...missingScale, referenceLength: Number.POSITIVE_INFINITY }), "DIMENSIONLESS_RATIO_REQUIRED");
  expectCode(validateModel({ schemaVersion: "noether.central-force.v2", kind: "inverse_square", mu: 1 }), "UNSUPPORTED_SCHEMA");
  expectCode(validateModel({ schemaVersion: "noether.central-force.v1", kind: "newtonian-ish", mu: 1 }), "UNSUPPORTED_FORCE_LAW");
});

test("compilation requires exactly one prediction for each frozen experiment", () => {
  const duplicate = clone(CANONICAL_COMPILATION);
  duplicate.predictions = [duplicate.predictions[0]!, clone(duplicate.predictions[0]!)];
  expectCode(validateCompilation(duplicate), "TWO_UNIQUE_EXPERIMENT_PREDICTIONS_REQUIRED");

  const missing = clone(CANONICAL_COMPILATION);
  missing.predictions = [missing.predictions[0]!];
  expectCode(validateCompilation(missing), "TWO_UNIQUE_EXPERIMENT_PREDICTIONS_REQUIRED");

  const generatedThreshold = clone(CANONICAL_COMPILATION) as unknown as {
    predictions: Array<Record<string, unknown>>;
  };
  generatedThreshold.predictions[0]!.generatedThreshold = 0.05;
  expectCode(validateCompilation(generatedThreshold), "EXPERIMENT_PREDICTION_UNKNOWN_KEY:generatedThreshold");
});

test("learner commitment gates prediction, review, contrast, premise approval, and edited meaning", () => {
  const missingReason = clone(CANONICAL_LEARNER_COMMITMENT);
  missingReason.learnerPrediction.reason = "";
  expectCode(validateLearnerPrediction(missingReason.learnerPrediction), "PREDICTION_REQUIRED");

  const missingReview = clone(CANONICAL_LEARNER_COMMITMENT);
  missingReview.thoughtMapReview = missingReview.thoughtMapReview.slice(1);
  expectCode(validateLearnerCommitment(missingReview, CANONICAL_INTERPRETATION), "LOAD_BEARING_REVIEW_REQUIRED");

  const rejectedPremise = clone(CANONICAL_LEARNER_COMMITMENT);
  rejectedPremise.thoughtMapReview[1]!.action = "reject";
  expectCode(validateLearnerCommitment(rejectedPremise, CANONICAL_INTERPRETATION), "SELECTED_PREMISE_NOT_APPROVED");

  const missingContrast = clone(CANONICAL_LEARNER_COMMITMENT);
  missingContrast.forkContrast.changedQuantity = "";
  expectCode(validateLearnerCommitment(missingContrast, CANONICAL_INTERPRETATION), "FORK_CONTRAST_REQUIRED");

  const editedWithoutOverlay = clone(CANONICAL_LEARNER_COMMITMENT);
  editedWithoutOverlay.selectedMeaning.mode = "edit";
  expectCode(validateLearnerCommitment(editedWithoutOverlay, CANONICAL_INTERPRETATION), "EDITED_MEANING_REQUIRED");

  const correctionWithoutText = clone(CANONICAL_LEARNER_COMMITMENT);
  correctionWithoutText.thoughtMapReview[0]!.action = "correct";
  expectCode(validateLearnerCommitment(correctionWithoutText, CANONICAL_INTERPRETATION), "CORRECTION_TEXT_REQUIRED");
});

test("reflection, revision decision, and transfer are required for completion", () => {
  const emptyReflection = clone(CANONICAL_LEARNER_STATE);
  emptyReflection.evidenceReflection.nondiscriminationExplanation = "";
  expectCode(validateLearnerState(emptyReflection, CANONICAL_INTERPRETATION), "EVIDENCE_REFLECTION_REQUIRED");
  assert.equal(completionStatus(emptyReflection, CANONICAL_BELIEF_REPLAY, CANONICAL_INTERPRETATION), "REFLECTION_INCOMPLETE");

  const acceptedWithoutRun = clone(CANONICAL_LEARNER_STATE);
  acceptedWithoutRun.revisionDecision.resultingRunId = null;
  expectCode(validateLearnerState(acceptedWithoutRun, CANONICAL_INTERPRETATION), "ACCEPTED_REVISION_RUN_REQUIRED");

  const missingTransfer = clone(CANONICAL_LEARNER_STATE);
  missingTransfer.transferProbe.response = "";
  expectCode(validateLearnerState(missingTransfer, CANONICAL_INTERPRETATION), "TRANSFER_RESPONSE_REQUIRED");
});

test("belief replay rejects reordering, duplicate sequence, unresolved accepted run, and post-complete mutation", () => {
  const revisionBeforeBelief = clone(CANONICAL_BELIEF_REPLAY);
  const belief = revisionBeforeBelief.events[9]!;
  revisionBeforeBelief.events[9] = revisionBeforeBelief.events[10]!;
  revisionBeforeBelief.events[10] = belief;
  expectCode(validateBeliefReplay(revisionBeforeBelief, CANONICAL_LEARNER_STATE), "REPLAY_EVENT_ORDER_INVALID");

  const duplicateSequence = clone(CANONICAL_BELIEF_REPLAY);
  duplicateSequence.events[1]!.sequence = 1;
  expectCode(validateBeliefReplay(duplicateSequence, CANONICAL_LEARNER_STATE), "REPLAY_SEQUENCE_NOT_CONTIGUOUS");

  const missingRevisionRun = clone(CANONICAL_BELIEF_REPLAY);
  missingRevisionRun.events.splice(12, 1);
  missingRevisionRun.events.forEach((event, index) => { event.sequence = index + 1; });
  expectCode(validateBeliefReplay(missingRevisionRun, CANONICAL_LEARNER_STATE), "REPLAY_EVENT_ORDER_INVALID");
  expectCode(validateBeliefReplay(missingRevisionRun, CANONICAL_LEARNER_STATE), "ACCEPTED_REVISION_RUN_ORDER_INVALID");

  const postComplete = clone(CANONICAL_BELIEF_REPLAY);
  postComplete.events.push({ sequence: 16, type: "transfer_submitted", actor: "learner", snapshotId: "late-transfer" });
  expectCode(validateBeliefReplay(postComplete, CANONICAL_LEARNER_STATE), "REPLAY_EVENT_ORDER_INVALID");
});

test("declined revision forbids a revision run but permits the canonical remaining order", () => {
  const state = clone(CANONICAL_LEARNER_STATE);
  state.revisionDecision.decision = "decline";
  state.revisionDecision.resultingRunId = null;
  const replay = clone(CANONICAL_BELIEF_REPLAY);
  replay.events.splice(12, 1);
  replay.events.forEach((event, index) => { event.sequence = index + 1; });
  assert.deepEqual(validateLearnerState(state, CANONICAL_INTERPRETATION), []);
  assert.deepEqual(validateBeliefReplay(replay, state), []);

  const replayWithRun = clone(CANONICAL_BELIEF_REPLAY);
  expectCode(validateBeliefReplay(replayWithRun, state), "DECLINED_REVISION_MUST_NOT_RUN");
});

test("fixture snapshots are deeply frozen", () => {
  assert.equal(Object.isFrozen(CANONICAL_INTERPRETATION), true);
  assert.equal(Object.isFrozen(CANONICAL_INTERPRETATION.candidates), true);
  assert.equal(Object.isFrozen(CANONICAL_INTERPRETATION.candidates[0]), true);
  assert.equal(Object.isFrozen(CANONICAL_BELIEF_REPLAY.events), true);
  assert.throws(() => {
    (CANONICAL_INTERPRETATION.candidates[0] as { label: string }).label = "silently changed";
  }, TypeError);
});
