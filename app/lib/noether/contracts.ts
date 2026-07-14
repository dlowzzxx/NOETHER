/**
 * Runtime contracts for NOETHER's deterministic authority boundary.
 *
 * GPT payloads enter this module as `unknown`. A payload is never trusted merely
 * because TypeScript says it has a shape: every key, enum, bound, reference, and
 * source quote is checked before product code may use it.
 */

export const INTERPRETATION_SCHEMA = "noether.interpretation.v2" as const;
export const COMPILATION_SCHEMA = "noether.compilation.v2" as const;
export const MODEL_SCHEMA = "noether.central-force.v1" as const;
export const REPLAY_SCHEMA = "noether.belief-replay.v1" as const;
export const FAILURE_PACKET_SCHEMA = "noether.failure-packet.v1" as const;
export const COMPILE_REQUEST_SCHEMA = "noether.compile-request.v1" as const;

export const CIRCULAR_EXPERIMENT_ID = "kepler-circular-r1-v1" as const;
export const ECCENTRIC_EXPERIMENT_ID = "kepler-eccentric-a1-e04-v1" as const;
export const EXPERIMENT_IDS = [CIRCULAR_EXPERIMENT_ID, ECCENTRIC_EXPERIMENT_ID] as const;
export const TWO_PI = 2 * Math.PI;
export const GOLDEN_TOTAL_TIME = 4 * TWO_PI;
export const GOLDEN_DT = 0.0005;
export const GOLDEN_SAMPLE_EVERY = 20;
export const GOLDEN_STEP_COUNT = Math.round(GOLDEN_TOTAL_TIME / GOLDEN_DT);
export const EXPECTED_PAIRED_SAMPLE_COUNT = 1
  + Math.floor(GOLDEN_STEP_COUNT / GOLDEN_SAMPLE_EVERY)
  + (GOLDEN_STEP_COUNT % GOLDEN_SAMPLE_EVERY === 0 ? 0 : 1);
export const SOLVER_RMSE_THRESHOLD = 0.001;
export const REFERENCE_RMSE_THRESHOLD = 0.05;

export type ExperimentId = (typeof EXPERIMENT_IDS)[number];
export type SemanticClass =
  | "radial_exponent_change"
  | "source_strength_change"
  | "environment_dependent_correction"
  | "other_in_domain";
export type ThoughtKind = "observation" | "question" | "analogy" | "causal_claim" | "uncertainty";
export type ThoughtRelation = "supports" | "depends_on" | "analogizes" | "contradicts" | "questions";

export interface RequestSnapshot {
  readonly utterance: string;
}

export interface ThoughtUnit {
  readonly id: string;
  readonly kind: ThoughtKind;
  readonly paraphrase: string;
  readonly quotedUserWords: string;
  readonly loadBearing: boolean;
}

export interface ThoughtLink {
  readonly fromId: string;
  readonly toId: string;
  readonly relation: ThoughtRelation;
}

export interface InterpretationCandidate {
  readonly id: string;
  readonly label: string;
  readonly semanticClass: SemanticClass;
  readonly paraphrase: string;
  readonly quotedUserWords: readonly string[];
  readonly premiseIds: readonly string[];
  readonly hiddenAssumptions: readonly string[];
  readonly executableInV1: boolean;
}

export interface Interpretation {
  readonly schemaVersion: typeof INTERPRETATION_SCHEMA;
  readonly utterance: string;
  readonly thoughtUnits: readonly ThoughtUnit[];
  readonly thoughtLinks: readonly ThoughtLink[];
  readonly ambiguityStatus: "unambiguous" | "ambiguous";
  readonly candidates: readonly InterpretationCandidate[];
  readonly clarifyingQuestion: string | null;
}

export interface InverseSquareModel {
  readonly schemaVersion: typeof MODEL_SCHEMA;
  readonly kind: "inverse_square";
  readonly mu: number;
}

export interface PowerLawModel {
  readonly schemaVersion: typeof MODEL_SCHEMA;
  readonly kind: "power_law";
  readonly mu: number;
  readonly epsilon: number;
  readonly referenceLength: number;
}

export type CentralForceModel = InverseSquareModel | PowerLawModel;

export interface ExperimentPrediction {
  readonly experimentId: ExperimentId;
  readonly expectedSignature: "closes" | "precesses" | "escapes" | "unknown";
  readonly expectedSeparation: "overlapping" | "separating" | "unknown";
  readonly rationale: string;
}

export interface Compilation {
  readonly schemaVersion: typeof COMPILATION_SCHEMA;
  readonly interpretationId: string;
  readonly model: CentralForceModel;
  readonly predictions: readonly ExperimentPrediction[];
  readonly assumptions: readonly string[];
}

export interface TestPlan {
  readonly experimentId: ExperimentId;
  readonly initialState: readonly [number, number, number, number];
  readonly referenceId: ExperimentId;
  readonly observables: readonly string[];
  readonly interval: readonly [number, number];
  readonly positionRmseTolerance: number;
}

export interface DeterministicPlan {
  readonly testPlans: readonly TestPlan[];
}

export interface ThoughtMapReview {
  readonly thoughtUnitId: string;
  readonly action: "approve" | "correct" | "reject";
  readonly correctedParaphrase: string | null;
}

export interface SelectedMeaning {
  readonly id: string;
  readonly baseInterpretationId: string;
  readonly mode: "accept" | "edit";
  readonly editedParaphrase: string | null;
  readonly approvedPremiseIds: readonly string[];
}

export interface ForkContrast {
  readonly selectedMeaningId: string;
  readonly comparedInterpretationId: string;
  readonly changedQuantity: string;
  readonly heldFixedQuantity: string;
}

export interface LearnerPrediction {
  readonly interpretationId: string;
  readonly expectedSignature: "closes" | "precesses" | "escapes" | "unsure";
  readonly chosenExperiment: "circular" | "eccentric";
  readonly reason: string;
  readonly confidence: number;
}

export interface LearnerCommitment {
  readonly thoughtMapReview: readonly ThoughtMapReview[];
  readonly selectedMeaning: SelectedMeaning;
  readonly forkContrast: ForkContrast;
  readonly learnerPrediction: LearnerPrediction;
}

export interface BeliefDiff {
  readonly beforeMeaning: string;
  readonly afterMeaning: string;
  readonly changeDriver: "evidence" | "clarification" | "both" | "no_change";
  readonly remainsUntested: string;
}

export interface EvidenceReflection {
  readonly nondiscriminationExplanation: string;
  readonly coherenceVsReferenceExplanation: string;
}

export interface RevisionDecision {
  readonly revisionId: string;
  readonly decision: "accept" | "decline";
  readonly resultingRunId: string | null;
}

export interface TransferProbe {
  readonly promptId: "orbit-radius-transfer-v1";
  readonly selectedOrbit: "A" | "B" | "unsure";
  readonly response: string;
  readonly submittedBeforeFeedback: true;
}

export interface LearnerState extends LearnerCommitment {
  readonly beliefDiff: BeliefDiff;
  readonly evidenceReflection: EvidenceReflection;
  readonly revisionDecision: RevisionDecision;
  readonly transferProbe: TransferProbe;
}

export type ReplayEventType =
  | "request_frozen"
  | "interpretation_received"
  | "thought_review_committed"
  | "meaning_committed"
  | "learner_prediction_committed"
  | "compilation_received"
  | "experiment_reported"
  | "evidence_reflection_committed"
  | "belief_diff_committed"
  | "revision_received"
  | "revision_decided"
  | "revision_run_reported"
  | "transfer_submitted"
  | "complete";

export interface ReplayEvent {
  readonly sequence: number;
  readonly type: ReplayEventType;
  readonly actor: "learner" | "gpt" | "engine";
  readonly snapshotId: string;
}

export interface BeliefReplay {
  readonly schemaVersion: typeof REPLAY_SCHEMA;
  readonly events: readonly ReplayEvent[];
}

export interface ExperimentDiscriminationRecord {
  readonly experimentId: ExperimentId;
  readonly comparedModelIds: readonly [string, string];
  readonly observable: "position_rmse";
  readonly measuredSeparation: number | null;
  readonly separationThreshold: number;
  readonly status: "DISCRIMINATING" | "NON_DISCRIMINATING" | "INCONCLUSIVE";
  readonly reasonCode:
    | "BELOW_THRESHOLD"
    | "ABOVE_THRESHOLD"
    | "NUMERICAL_UNCERTAINTY"
    | "INSUFFICIENT_OBSERVATIONS";
}

export interface FailurePacket {
  readonly schemaVersion: typeof FAILURE_PACKET_SCHEMA;
  readonly runId: string;
  readonly experimentId: ExperimentId;
  readonly validationCodes: readonly string[];
  readonly interval: readonly [number, number];
  readonly provenance: {
    readonly referenceId: ExperimentId;
    readonly source: "analytic/synthetic inverse-square baseline generated by NOETHER";
    readonly evidenceType: "synthetic";
    readonly fitStatus: "held_out";
  };
  readonly solverPositionRmse: number | null;
  readonly referencePositionRmse: number | null;
  readonly solverThreshold: number;
  readonly referenceThreshold: number;
  readonly energyDrift: number | null;
  readonly angularMomentumDrift: number | null;
  readonly discrimination: ExperimentDiscriminationRecord;
}

export interface RevisionRequest {
  readonly fromSemanticClass: SemanticClass;
  readonly trigger: {
    readonly code: "REFERENCE_DISAGREEMENT" | "NUMERICAL_UNCERTAINTY" | "NON_DISCRIMINATING_TEST";
    readonly observedPeriapsisAdvance: number | null;
    readonly allowedAbsoluteAdvance: number;
  };
  readonly userClarification: string;
}

export interface SemanticRevision {
  readonly revisionId: string;
  readonly fromSemanticClass: SemanticClass;
  readonly toSemanticClass: SemanticClass;
  readonly semanticDelta: string;
  readonly compilation: Compilation;
}

export interface CompileRequest {
  readonly schemaVersion: typeof COMPILE_REQUEST_SCHEMA;
  readonly utterance: string;
  readonly baseInterpretation: InterpretationCandidate;
  readonly selectedMeaning: SelectedMeaning;
  readonly premiseOverlays: readonly {
    readonly premiseId: string;
    readonly originalParaphrase: string;
    readonly learnerParaphrase: string;
  }[];
  readonly domain: "nondimensional-central-force-v1";
  readonly experiments: readonly {
    readonly experimentId: ExperimentId;
    readonly initialState: readonly [number, number, number, number];
  }[];
}

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T extends object
      ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
      : T;

export function deepFreeze<T>(value: T): DeepReadonly<T> {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value as DeepReadonly<T>;
}

export function immutableSnapshot<T>(value: T): DeepReadonly<T> {
  return deepFreeze(structuredClone(value));
}

export class ContractValidationError extends Error {
  readonly codes: readonly string[];

  constructor(label: string, codes: readonly string[]) {
    super(`${label} rejected: ${codes.join(", ")}`);
    this.name = "ContractValidationError";
    this.codes = Object.freeze([...codes]);
  }
}

type UnknownRecord = Record<string, unknown>;

const AUTHORITY_LANGUAGE = /\b(?:true|correct|certified|proved|validated|genius|brilliant)\b/i;
const CODE_SHAPED_TEXT = /(?:```|<\s*script\b|javascript\s*:|\b(?:eval|require)\s*\(|\bfunction\s*\(|=>|\bimport\s+.+\s+from\b)/i;
const STABLE_ID = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const THOUGHT_KINDS = new Set<unknown>(["observation", "question", "analogy", "causal_claim", "uncertainty"]);
const THOUGHT_RELATIONS = new Set<unknown>(["supports", "depends_on", "analogizes", "contradicts", "questions"]);
const SEMANTIC_CLASSES = new Set<unknown>([
  "radial_exponent_change",
  "source_strength_change",
  "environment_dependent_correction",
  "other_in_domain",
]);
const EXPERIMENT_ID_SET = new Set<unknown>(EXPERIMENT_IDS);

function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function exactKeyErrors(value: unknown, allowedKeys: readonly string[], label: string): string[] {
  if (!isRecord(value)) return [`${label}_NOT_OBJECT`];
  const allowed = new Set(allowedKeys);
  const errors = Object.keys(value)
    .filter((key) => !allowed.has(key))
    .map((key) => `${label}_UNKNOWN_KEY:${key}`);
  for (const key of allowedKeys) {
    if (!Object.hasOwn(value, key)) errors.push(`${label}_MISSING_KEY:${key}`);
  }
  return errors;
}

function isBoundedText(value: unknown, maximum: number): value is string {
  return typeof value === "string" && value.trim().length >= 1 && value.length <= maximum;
}

function isStableId(value: unknown): value is string {
  return typeof value === "string" && STABLE_ID.test(value);
}

function validateProposalText(value: unknown, maximum: number, errors: string[], label: string): void {
  if (!isBoundedText(value, maximum)) {
    errors.push(`${label}_TEXT_INVALID`);
    return;
  }
  if (AUTHORITY_LANGUAGE.test(value)) errors.push("MODEL_AUTHORITY_LANGUAGE");
  if (CODE_SHAPED_TEXT.test(value)) errors.push("MODEL_CODE_SHAPED_TEXT");
}

function normalizeMeaningText(value: unknown): string {
  return typeof value === "string"
    ? value.toLocaleLowerCase("en-US").replace(/[^a-z0-9]+/g, " ").trim()
    : "";
}

function candidateMeaningFingerprint(candidate: UnknownRecord): string {
  const assumptions = Array.isArray(candidate.hiddenAssumptions)
    ? candidate.hiddenAssumptions.map(normalizeMeaningText).sort()
    : [];
  const premises = Array.isArray(candidate.premiseIds)
    ? candidate.premiseIds.map(normalizeMeaningText).sort()
    : [];
  return [
    normalizeMeaningText(candidate.label),
    normalizeMeaningText(candidate.paraphrase),
    assumptions.join("|"),
    premises.join("|"),
  ].join("::");
}

const CENTRAL_FORCE_ANCHOR = /\b(?:gravity|gravitational|orbit|orbital|kepler|inverse square|central force|force law|periapsis|precession|radial|radius|trajectory|satellite|planet|falloff)\b/i;
const CENTRAL_PULL = /\b(?:pull|attraction|force)\b/i;
const DISTANCE_RELATION = /\b(?:distance|radius|near|far|farther|closer|away|stronger|weaker|falloff)\b/i;

/**
 * Conservative v1 domain gate. It deliberately asks vague inputs to clarify
 * instead of letting a host model relabel arbitrary text as central-force
 * mechanics. Passing this gate says only that NOETHER may offer a bounded
 * interpretation; it does not make the hypothesis executable or physically valid.
 */
export function validateCentralForceHypothesis(value: unknown): string[] {
  if (!isBoundedText(value, 500)) return ["HYPOTHESIS_OUT_OF_RANGE"];
  if (CENTRAL_FORCE_ANCHOR.test(value)) return [];
  if (CENTRAL_PULL.test(value) && DISTANCE_RELATION.test(value)) return [];
  return ["OUT_OF_DOMAIN"];
}

function uniqueStrings(value: unknown, minimum: number, maximum: number): value is string[] {
  return Array.isArray(value)
    && value.length >= minimum
    && value.length <= maximum
    && value.every((item) => typeof item === "string")
    && new Set(value).size === value.length;
}

export function validateInterpretation(value: unknown, requestSnapshot: RequestSnapshot): string[] {
  const errors = exactKeyErrors(value, [
    "schemaVersion",
    "utterance",
    "thoughtUnits",
    "thoughtLinks",
    "ambiguityStatus",
    "candidates",
    "clarifyingQuestion",
  ], "INTERPRETATION");
  if (!isRecord(value)) return errors;
  if (value.schemaVersion !== INTERPRETATION_SCHEMA) errors.push("UNSUPPORTED_INTERPRETATION_SCHEMA");
  if (value.utterance !== requestSnapshot.utterance) errors.push("RETURNED_UTTERANCE_MISMATCH");
  if (!isBoundedText(value.utterance, 500)) errors.push("UTTERANCE_OUT_OF_RANGE");

  const thoughtUnits = Array.isArray(value.thoughtUnits) ? value.thoughtUnits : [];
  if (thoughtUnits.length < 1 || thoughtUnits.length > 8) errors.push("THOUGHT_UNIT_COUNT_OUT_OF_RANGE");
  const unitIds = new Set<string>();
  const unitsById = new Map<string, UnknownRecord>();
  for (const unit of thoughtUnits) {
    errors.push(...exactKeyErrors(unit, ["id", "kind", "paraphrase", "quotedUserWords", "loadBearing"], "THOUGHT_UNIT"));
    if (!isRecord(unit)) continue;
    if (!isStableId(unit.id)) errors.push("THOUGHT_ID_INVALID");
    else if (unitIds.has(unit.id)) errors.push("DUPLICATE_THOUGHT_ID");
    else {
      unitIds.add(unit.id);
      unitsById.set(unit.id, unit);
    }
    if (!THOUGHT_KINDS.has(unit.kind)) errors.push("THOUGHT_KIND_INVALID");
    validateProposalText(unit.paraphrase, 280, errors, "THOUGHT_PARAPHRASE");
    if (
      typeof unit.quotedUserWords !== "string"
      || unit.quotedUserWords.length < 1
      || !requestSnapshot.utterance.includes(unit.quotedUserWords)
    ) errors.push("THOUGHT_QUOTE_NOT_IN_REQUEST");
    if (typeof unit.loadBearing !== "boolean") errors.push("THOUGHT_LOAD_BEARING_REQUIRED");
  }

  const thoughtLinks = Array.isArray(value.thoughtLinks) ? value.thoughtLinks : [];
  if (!Array.isArray(value.thoughtLinks) || thoughtLinks.length > 10) errors.push("THOUGHT_LINK_COUNT_OUT_OF_RANGE");
  const linkKeys = new Set<string>();
  for (const link of thoughtLinks) {
    errors.push(...exactKeyErrors(link, ["fromId", "toId", "relation"], "THOUGHT_LINK"));
    if (!isRecord(link)) continue;
    if (!unitIds.has(String(link.fromId)) || !unitIds.has(String(link.toId))) errors.push("UNRESOLVED_THOUGHT_LINK");
    if (!THOUGHT_RELATIONS.has(link.relation)) errors.push("THOUGHT_RELATION_INVALID");
    const key = `${String(link.fromId)}:${String(link.toId)}:${String(link.relation)}`;
    if (linkKeys.has(key)) errors.push("DUPLICATE_THOUGHT_LINK");
    linkKeys.add(key);
  }

  if (value.ambiguityStatus !== "ambiguous" && value.ambiguityStatus !== "unambiguous") {
    errors.push("AMBIGUITY_STATUS_INVALID");
  }
  const candidates = Array.isArray(value.candidates) ? value.candidates : [];
  if (candidates.length < 1 || candidates.length > 4) errors.push("CANDIDATE_COUNT_OUT_OF_RANGE");
  const candidateIds = new Set<string>();
  const semanticClasses = new Set<string>();
  const candidateParaphrases = new Set<string>();
  const candidateFingerprints = new Set<string>();
  for (const candidate of candidates) {
    errors.push(...exactKeyErrors(candidate, [
      "id",
      "label",
      "semanticClass",
      "paraphrase",
      "quotedUserWords",
      "premiseIds",
      "hiddenAssumptions",
      "executableInV1",
    ], "INTERPRETATION_CANDIDATE"));
    if (!isRecord(candidate)) continue;
    if (!isStableId(candidate.id)) errors.push("CANDIDATE_ID_INVALID");
    else if (candidateIds.has(candidate.id)) errors.push("DUPLICATE_CANDIDATE_ID");
    else candidateIds.add(candidate.id);
    if (!SEMANTIC_CLASSES.has(candidate.semanticClass)) errors.push("SEMANTIC_CLASS_UNSUPPORTED");
    else semanticClasses.add(String(candidate.semanticClass));
    validateProposalText(candidate.label, 100, errors, "CANDIDATE_LABEL");
    validateProposalText(candidate.paraphrase, 280, errors, "CANDIDATE_PARAPHRASE");
    const normalizedParaphrase = normalizeMeaningText(candidate.paraphrase);
    const fingerprint = candidateMeaningFingerprint(candidate);
    if (
      normalizedParaphrase.length > 0
      && (candidateParaphrases.has(normalizedParaphrase) || candidateFingerprints.has(fingerprint))
    ) errors.push("DUPLICATE_CANDIDATE_MEANING");
    candidateParaphrases.add(normalizedParaphrase);
    candidateFingerprints.add(fingerprint);
    if (!Array.isArray(candidate.quotedUserWords) || candidate.quotedUserWords.length > 3) {
      errors.push("CANDIDATE_QUOTES_INVALID");
    } else {
      for (const quote of candidate.quotedUserWords) {
        if (typeof quote !== "string" || quote.length < 1 || !requestSnapshot.utterance.includes(quote)) {
          errors.push("CANDIDATE_QUOTE_NOT_IN_REQUEST");
        }
      }
    }
    if (!uniqueStrings(candidate.premiseIds, 1, 8)) {
      errors.push("CANDIDATE_PREMISES_REQUIRED");
    } else {
      for (const premiseId of candidate.premiseIds) {
        const premise = unitsById.get(premiseId);
        if (!premise) errors.push("UNRESOLVED_CANDIDATE_PREMISE");
        else if (premise.loadBearing !== true) errors.push("PREMISE_NOT_LOAD_BEARING");
      }
    }
    if (!Array.isArray(candidate.hiddenAssumptions) || candidate.hiddenAssumptions.length > 5) {
      errors.push("HIDDEN_ASSUMPTIONS_INVALID");
    } else {
      for (const assumption of candidate.hiddenAssumptions) {
        validateProposalText(assumption, 280, errors, "HIDDEN_ASSUMPTION");
      }
    }
    if (typeof candidate.executableInV1 !== "boolean") {
      errors.push("EXECUTABLE_FLAG_REQUIRED");
    } else if (SEMANTIC_CLASSES.has(candidate.semanticClass)) {
      const shouldBeExecutable = candidate.semanticClass === "radial_exponent_change"
        || candidate.semanticClass === "source_strength_change";
      if (candidate.executableInV1 !== shouldBeExecutable) {
        errors.push("CANDIDATE_EXECUTABILITY_MISMATCH");
      }
    }
  }
  if (value.ambiguityStatus === "ambiguous" && semanticClasses.size < 2) {
    errors.push("MATERIAL_SEMANTIC_FORK_REQUIRED");
  }
  if (value.clarifyingQuestion !== null) {
    validateProposalText(value.clarifyingQuestion, 280, errors, "CLARIFYING_QUESTION");
  } else if (value.ambiguityStatus === "ambiguous") {
    errors.push("CLARIFYING_QUESTION_REQUIRED");
  }
  return errors;
}

export function validateModel(value: unknown): string[] {
  const record = isRecord(value) ? value : undefined;
  const kind = record?.kind;
  const allowed = kind === "power_law"
    ? ["schemaVersion", "kind", "mu", "epsilon", "referenceLength"]
    : ["schemaVersion", "kind", "mu"];
  const errors = exactKeyErrors(value, allowed, "MODEL");
  if (!record) return errors;
  for (const key of Object.keys(record)) {
    if (/threshold|tolerance/i.test(key)) errors.push("MODEL_SUPPLIED_THRESHOLD");
    if (/^(?:code|source|expression|script|function|forceCode)$/i.test(key)) errors.push("MODEL_CODE_FIELD_FORBIDDEN");
  }
  if (record.schemaVersion !== MODEL_SCHEMA) errors.push("UNSUPPORTED_SCHEMA");
  if (record.kind !== "inverse_square" && record.kind !== "power_law") errors.push("UNSUPPORTED_FORCE_LAW");
  if (typeof record.mu !== "number" || !Number.isFinite(record.mu) || record.mu < 0.8 || record.mu > 1.2) {
    errors.push("MU_OUT_OF_RANGE");
  }
  if (record.kind === "power_law") {
    if (
      typeof record.epsilon !== "number"
      || !Number.isFinite(record.epsilon)
      || record.epsilon < -0.5
      || record.epsilon > 0.5
    ) errors.push("EPSILON_OUT_OF_RANGE");
    if (typeof record.referenceLength !== "number" || !Number.isFinite(record.referenceLength) || record.referenceLength <= 0) {
      errors.push("DIMENSIONLESS_RATIO_REQUIRED");
    } else if (record.referenceLength > 10) {
      errors.push("REFERENCE_LENGTH_OUT_OF_RANGE");
    }
  }
  return errors;
}

export function validateCompilation(value: unknown): string[] {
  const errors = exactKeyErrors(value, ["schemaVersion", "interpretationId", "model", "predictions", "assumptions"], "COMPILATION");
  if (!isRecord(value)) return errors;
  if (value.schemaVersion !== COMPILATION_SCHEMA) errors.push("UNSUPPORTED_COMPILATION_SCHEMA");
  if (!isStableId(value.interpretationId)) errors.push("INTERPRETATION_ID_INVALID");
  errors.push(...validateModel(value.model));
  const predictions = Array.isArray(value.predictions) ? value.predictions : [];
  const returnedIds = new Set<unknown>();
  for (const prediction of predictions) {
    errors.push(...exactKeyErrors(prediction, ["experimentId", "expectedSignature", "expectedSeparation", "rationale"], "EXPERIMENT_PREDICTION"));
    if (!isRecord(prediction)) continue;
    if (!EXPERIMENT_ID_SET.has(prediction.experimentId)) errors.push("EXPERIMENT_ID_UNSUPPORTED");
    returnedIds.add(prediction.experimentId);
    if (!["closes", "precesses", "escapes", "unknown"].includes(String(prediction.expectedSignature))) {
      errors.push("INVALID_EXPECTED_SIGNATURE");
    }
    if (!["overlapping", "separating", "unknown"].includes(String(prediction.expectedSeparation))) {
      errors.push("INVALID_EXPECTED_SEPARATION");
    }
    validateProposalText(prediction.rationale, 280, errors, "PREDICTION_RATIONALE");
  }
  if (
    predictions.length !== 2
    || returnedIds.size !== 2
    || EXPERIMENT_IDS.some((id) => !returnedIds.has(id))
  ) errors.push("TWO_UNIQUE_EXPERIMENT_PREDICTIONS_REQUIRED");
  if (!Array.isArray(value.assumptions) || value.assumptions.length > 8) {
    errors.push("ASSUMPTIONS_INVALID");
  } else {
    for (const assumption of value.assumptions) validateProposalText(assumption, 280, errors, "ASSUMPTION");
  }
  for (const forbidden of ["expectedSignature", "chosenExperiment", "reason", "confidence"]) {
    if (Object.hasOwn(value, forbidden)) errors.push(`LEARNER_COMMITMENT_FIELD_FORBIDDEN:${forbidden}`);
  }
  return errors;
}

export function validateDeterministicPlan(value: unknown): string[] {
  const errors = exactKeyErrors(value, ["testPlans"], "DETERMINISTIC_PLAN");
  if (!isRecord(value)) return errors;
  const plans = Array.isArray(value.testPlans) ? value.testPlans : [];
  const returnedIds = new Set<unknown>();
  for (const plan of plans) {
    errors.push(...exactKeyErrors(plan, ["experimentId", "initialState", "referenceId", "observables", "interval", "positionRmseTolerance"], "TEST_PLAN"));
    if (!isRecord(plan)) continue;
    if (!EXPERIMENT_ID_SET.has(plan.experimentId)) errors.push("TEST_PLAN_EXPERIMENT_UNSUPPORTED");
    returnedIds.add(plan.experimentId);
    if (plan.referenceId !== plan.experimentId) errors.push("TEST_PLAN_REFERENCE_MISMATCH");
    if (!Array.isArray(plan.initialState) || plan.initialState.length !== 4 || !plan.initialState.every(Number.isFinite)) {
      errors.push("TEST_PLAN_INITIAL_STATE_INVALID");
    }
    if (!Array.isArray(plan.interval)
      || plan.interval.length !== 2
      || plan.interval[0] !== 0
      || plan.interval[1] !== GOLDEN_TOTAL_TIME) errors.push("TEST_PLAN_INTERVAL_INVALID");
    if (plan.positionRmseTolerance !== REFERENCE_RMSE_THRESHOLD) errors.push("TEST_PLAN_THRESHOLD_INVALID");
    const expectedObservables = plan.experimentId === CIRCULAR_EXPERIMENT_ID
      ? ["radial_span", "position_rmse"]
      : ["periapsis_advance", "position_rmse"];
    const observables = Array.isArray(plan.observables) ? plan.observables : [];
    if (observables.length !== 2
      || expectedObservables.some((observable) => !observables.includes(observable))) {
      errors.push("TEST_PLAN_OBSERVABLES_INVALID");
    }
  }
  if (plans.length !== 2 || returnedIds.size !== 2 || EXPERIMENT_IDS.some((id) => !returnedIds.has(id))) {
    errors.push("TEST_PLAN_IDS_REQUIRED");
  }
  return errors;
}

export function validateLearnerPrediction(value: unknown): string[] {
  const errors = exactKeyErrors(value, ["interpretationId", "expectedSignature", "chosenExperiment", "reason", "confidence"], "LEARNER_PREDICTION");
  if (!isRecord(value)) {
    errors.push("PREDICTION_REQUIRED");
    return errors;
  }
  if (
    !isStableId(value.interpretationId)
    || !["closes", "precesses", "escapes", "unsure"].includes(String(value.expectedSignature))
    || !["circular", "eccentric"].includes(String(value.chosenExperiment))
    || !isBoundedText(value.reason, 280)
    || !Number.isInteger(value.confidence)
    || Number(value.confidence) < 1
    || Number(value.confidence) > 5
  ) errors.push("PREDICTION_REQUIRED");
  return errors;
}

function validateCommitmentParts(value: UnknownRecord, interpretation: Interpretation, errors: string[]): void {
  const reviews = Array.isArray(value.thoughtMapReview) ? value.thoughtMapReview : [];
  const reviewById = new Map<string, UnknownRecord>();
  for (const review of reviews) {
    errors.push(...exactKeyErrors(review, ["thoughtUnitId", "action", "correctedParaphrase"], "THOUGHT_REVIEW"));
    if (!isRecord(review)) continue;
    if (!isStableId(review.thoughtUnitId) || !interpretation.thoughtUnits.some((unit) => unit.id === review.thoughtUnitId)) {
      errors.push("UNKNOWN_THOUGHT_REVIEW_ID");
      continue;
    }
    if (reviewById.has(review.thoughtUnitId)) errors.push("DUPLICATE_THOUGHT_REVIEW");
    reviewById.set(review.thoughtUnitId, review);
    if (!["approve", "correct", "reject"].includes(String(review.action))) errors.push("THOUGHT_REVIEW_ACTION_INVALID");
    if (review.action === "correct" && !isBoundedText(review.correctedParaphrase, 280)) errors.push("CORRECTION_TEXT_REQUIRED");
    if (review.action !== "correct" && review.correctedParaphrase !== null) errors.push("CORRECTION_TEXT_MUST_BE_NULL");
  }
  for (const unit of interpretation.thoughtUnits) {
    if (unit.loadBearing && !reviewById.has(unit.id)) errors.push("LOAD_BEARING_REVIEW_REQUIRED");
  }

  errors.push(...exactKeyErrors(value.selectedMeaning, ["id", "baseInterpretationId", "mode", "editedParaphrase", "approvedPremiseIds"], "SELECTED_MEANING"));
  const selected = isRecord(value.selectedMeaning) ? value.selectedMeaning : undefined;
  const baseCandidate = interpretation.candidates.find((candidate) => candidate.id === selected?.baseInterpretationId);
  if (!selected || !isStableId(selected.id) || (selected.mode !== "accept" && selected.mode !== "edit")) {
    errors.push("SELECTED_MEANING_REQUIRED");
  }
  if (!baseCandidate) errors.push("UNKNOWN_BASE_INTERPRETATION");
  if (selected?.mode === "edit" && !isBoundedText(selected.editedParaphrase, 280)) errors.push("EDITED_MEANING_REQUIRED");
  if (selected?.mode === "accept" && selected.editedParaphrase !== null) errors.push("EDITED_MEANING_MUST_BE_NULL");
  if (!uniqueStrings(selected?.approvedPremiseIds, 1, 8)) {
    errors.push("APPROVED_PREMISES_REQUIRED");
  } else if (baseCandidate) {
    const approved = new Set(selected.approvedPremiseIds);
    for (const premiseId of selected.approvedPremiseIds) {
      if (!baseCandidate.premiseIds.includes(premiseId)) errors.push("APPROVED_PREMISE_NOT_IN_MEANING");
    }
    for (const premiseId of baseCandidate.premiseIds) {
      const review = reviewById.get(premiseId);
      if (!approved.has(premiseId) || !review || review.action === "reject") errors.push("SELECTED_PREMISE_NOT_APPROVED");
    }
  }

  errors.push(...exactKeyErrors(value.forkContrast, ["selectedMeaningId", "comparedInterpretationId", "changedQuantity", "heldFixedQuantity"], "FORK_CONTRAST"));
  const contrast = isRecord(value.forkContrast) ? value.forkContrast : undefined;
  if (contrast?.selectedMeaningId !== selected?.id) errors.push("FORK_CONTRAST_MEANING_MISMATCH");
  if (!interpretation.candidates.some((candidate) => candidate.id === contrast?.comparedInterpretationId)
    || contrast?.comparedInterpretationId === selected?.baseInterpretationId) errors.push("FORK_COMPARISON_INVALID");
  if (!isBoundedText(contrast?.changedQuantity, 140) || !isBoundedText(contrast?.heldFixedQuantity, 140)) {
    errors.push("FORK_CONTRAST_REQUIRED");
  }

  errors.push(...validateLearnerPrediction(value.learnerPrediction));
  const prediction = isRecord(value.learnerPrediction) ? value.learnerPrediction : undefined;
  if (prediction?.interpretationId !== selected?.id) errors.push("PREDICTION_MEANING_MISMATCH");
}

export function validateLearnerCommitment(value: unknown, interpretation: Interpretation): string[] {
  const errors = exactKeyErrors(value, ["thoughtMapReview", "selectedMeaning", "forkContrast", "learnerPrediction"], "LEARNER_COMMITMENT");
  if (!isRecord(value)) return errors;
  validateCommitmentParts(value, interpretation, errors);
  return errors;
}

export function validateLearnerState(value: unknown, interpretation: Interpretation): string[] {
  const errors = exactKeyErrors(value, [
    "thoughtMapReview",
    "selectedMeaning",
    "forkContrast",
    "learnerPrediction",
    "beliefDiff",
    "evidenceReflection",
    "revisionDecision",
    "transferProbe",
  ], "LEARNER_STATE");
  if (!isRecord(value)) return errors;
  validateCommitmentParts(value, interpretation, errors);

  errors.push(...exactKeyErrors(value.beliefDiff, ["beforeMeaning", "afterMeaning", "changeDriver", "remainsUntested"], "BELIEF_DIFF"));
  const belief = isRecord(value.beliefDiff) ? value.beliefDiff : undefined;
  if (!isBoundedText(belief?.beforeMeaning, 280)
    || !isBoundedText(belief?.afterMeaning, 280)
    || !["evidence", "clarification", "both", "no_change"].includes(String(belief?.changeDriver))
    || !isBoundedText(belief?.remainsUntested, 280)) errors.push("BELIEF_DIFF_REQUIRED");

  errors.push(...exactKeyErrors(value.evidenceReflection, ["nondiscriminationExplanation", "coherenceVsReferenceExplanation"], "EVIDENCE_REFLECTION"));
  const reflection = isRecord(value.evidenceReflection) ? value.evidenceReflection : undefined;
  if (!isBoundedText(reflection?.nondiscriminationExplanation, 280)
    || !isBoundedText(reflection?.coherenceVsReferenceExplanation, 280)) errors.push("EVIDENCE_REFLECTION_REQUIRED");

  errors.push(...exactKeyErrors(value.revisionDecision, ["revisionId", "decision", "resultingRunId"], "REVISION_DECISION"));
  const decision = isRecord(value.revisionDecision) ? value.revisionDecision : undefined;
  if (!isStableId(decision?.revisionId) || !["accept", "decline"].includes(String(decision?.decision))) {
    errors.push("REVISION_DECISION_REQUIRED");
  } else if (decision.decision === "accept" && !isStableId(decision.resultingRunId)) {
    errors.push("ACCEPTED_REVISION_RUN_REQUIRED");
  } else if (decision.decision === "decline" && decision.resultingRunId !== null) {
    errors.push("DECLINED_REVISION_RUN_MUST_BE_NULL");
  }

  errors.push(...exactKeyErrors(value.transferProbe, ["promptId", "selectedOrbit", "response", "submittedBeforeFeedback"], "TRANSFER_PROBE"));
  const transfer = isRecord(value.transferProbe) ? value.transferProbe : undefined;
  if (transfer?.promptId !== "orbit-radius-transfer-v1"
    || !["A", "B", "unsure"].includes(String(transfer?.selectedOrbit))
    || !isBoundedText(transfer?.response, 280)) errors.push("TRANSFER_RESPONSE_REQUIRED");
  if (transfer?.submittedBeforeFeedback !== true) errors.push("TRANSFER_BEFORE_FEEDBACK_REQUIRED");
  return errors;
}

const REPLAY_ACTOR: Readonly<Record<ReplayEventType, ReplayEvent["actor"]>> = {
  request_frozen: "learner",
  interpretation_received: "gpt",
  thought_review_committed: "learner",
  meaning_committed: "learner",
  learner_prediction_committed: "learner",
  compilation_received: "gpt",
  experiment_reported: "engine",
  evidence_reflection_committed: "learner",
  belief_diff_committed: "learner",
  revision_received: "gpt",
  revision_decided: "learner",
  revision_run_reported: "engine",
  transfer_submitted: "learner",
  complete: "engine",
};

export function validateBeliefReplay(value: unknown, learnerState: LearnerState): string[] {
  const errors = exactKeyErrors(value, ["schemaVersion", "events"], "BELIEF_REPLAY");
  if (!isRecord(value)) return errors;
  if (value.schemaVersion !== REPLAY_SCHEMA) errors.push("UNSUPPORTED_REPLAY_SCHEMA");
  const events = Array.isArray(value.events) ? value.events : [];
  const snapshotIds = new Set<string>();
  for (let index = 0; index < events.length; index += 1) {
    const event = events[index];
    errors.push(...exactKeyErrors(event, ["sequence", "type", "actor", "snapshotId"], "REPLAY_EVENT"));
    if (!isRecord(event)) continue;
    if (event.sequence !== index + 1) errors.push("REPLAY_SEQUENCE_NOT_CONTIGUOUS");
    if (!Object.hasOwn(REPLAY_ACTOR, String(event.type))) errors.push("REPLAY_EVENT_TYPE_UNSUPPORTED");
    else if (event.actor !== REPLAY_ACTOR[event.type as ReplayEventType]) errors.push("REPLAY_EVENT_ACTOR_INVALID");
    if (!isStableId(event.snapshotId)) errors.push("REPLAY_SNAPSHOT_REQUIRED");
    else if (snapshotIds.has(event.snapshotId)) errors.push("DUPLICATE_REPLAY_SNAPSHOT");
    else snapshotIds.add(event.snapshotId);
  }
  const types = events.map((event) => isRecord(event) ? String(event.type) : "invalid");
  const accepted = learnerState.revisionDecision.decision === "accept";
  const expected: string[] = [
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
    ...(accepted ? ["revision_run_reported"] : []),
    "transfer_submitted",
    "complete",
  ];
  if (types.length !== expected.length || expected.some((type, index) => types[index] !== type)) {
    errors.push("REPLAY_EVENT_ORDER_INVALID");
  }
  const experimentEvents = events.slice(6, 8).filter(isRecord);
  if (experimentEvents.length !== 2
    || experimentEvents[0]?.snapshotId === experimentEvents[1]?.snapshotId) {
    errors.push("TWO_DISTINCT_EXPERIMENT_REPORTS_REQUIRED");
  }
  if (accepted && !types.includes("revision_run_reported")) errors.push("ACCEPTED_REVISION_RUN_ORDER_INVALID");
  if (!accepted && types.includes("revision_run_reported")) errors.push("DECLINED_REVISION_MUST_NOT_RUN");
  return errors;
}

export function validateExperimentDiscrimination(value: unknown): string[] {
  const errors = exactKeyErrors(value, [
    "experimentId",
    "comparedModelIds",
    "observable",
    "measuredSeparation",
    "separationThreshold",
    "status",
    "reasonCode",
  ], "EXPERIMENT_DISCRIMINATION");
  if (!isRecord(value)) return errors;
  if (!EXPERIMENT_ID_SET.has(value.experimentId)) errors.push("EXPERIMENT_ID_UNSUPPORTED");
  if (!Array.isArray(value.comparedModelIds)
    || value.comparedModelIds.length !== 2
    || !value.comparedModelIds.every(isStableId)) errors.push("COMPARED_MODEL_IDS_INVALID");
  if (value.observable !== "position_rmse") errors.push("DISCRIMINATION_OBSERVABLE_INVALID");
  if (value.separationThreshold !== REFERENCE_RMSE_THRESHOLD) errors.push("DISCRIMINATION_THRESHOLD_INVALID");
  const status = value.status;
  const reason = value.reasonCode;
  if (status === "INCONCLUSIVE") {
    if (value.measuredSeparation !== null
      || !["NUMERICAL_UNCERTAINTY", "INSUFFICIENT_OBSERVATIONS"].includes(String(reason))) {
      errors.push("INCONCLUSIVE_DISCRIMINATION_INVALID");
    }
  } else if (status === "DISCRIMINATING") {
    if (typeof value.measuredSeparation !== "number"
      || !Number.isFinite(value.measuredSeparation)
      || value.measuredSeparation <= REFERENCE_RMSE_THRESHOLD
      || reason !== "ABOVE_THRESHOLD") errors.push("DISCRIMINATING_RESULT_INVALID");
  } else if (status === "NON_DISCRIMINATING") {
    if (typeof value.measuredSeparation !== "number"
      || !Number.isFinite(value.measuredSeparation)
      || value.measuredSeparation > REFERENCE_RMSE_THRESHOLD
      || reason !== "BELOW_THRESHOLD") errors.push("NON_DISCRIMINATING_RESULT_INVALID");
  } else errors.push("DISCRIMINATION_STATUS_INVALID");
  return errors;
}

export function validateFailurePacket(value: unknown): string[] {
  const errors = exactKeyErrors(value, [
    "schemaVersion",
    "runId",
    "experimentId",
    "validationCodes",
    "interval",
    "provenance",
    "solverPositionRmse",
    "referencePositionRmse",
    "solverThreshold",
    "referenceThreshold",
    "energyDrift",
    "angularMomentumDrift",
    "discrimination",
  ], "FAILURE_PACKET");
  if (!isRecord(value)) return errors;
  if (value.schemaVersion !== FAILURE_PACKET_SCHEMA) errors.push("UNSUPPORTED_FAILURE_PACKET_SCHEMA");
  if (!isStableId(value.runId)) errors.push("FAILURE_RUN_ID_INVALID");
  if (!EXPERIMENT_ID_SET.has(value.experimentId)) errors.push("EXPERIMENT_ID_UNSUPPORTED");
  if (!Array.isArray(value.validationCodes) || !value.validationCodes.every((code) => typeof code === "string")) {
    errors.push("FAILURE_VALIDATION_CODES_INVALID");
  }
  if (!Array.isArray(value.interval)
    || value.interval.length !== 2
    || value.interval[0] !== 0
    || value.interval[1] !== GOLDEN_TOTAL_TIME) errors.push("FAILURE_INTERVAL_INVALID");
  errors.push(...exactKeyErrors(value.provenance, ["referenceId", "source", "evidenceType", "fitStatus"], "PROVENANCE"));
  if (isRecord(value.provenance)) {
    if (value.provenance.referenceId !== value.experimentId
      || value.provenance.source !== "analytic/synthetic inverse-square baseline generated by NOETHER"
      || value.provenance.evidenceType !== "synthetic"
      || value.provenance.fitStatus !== "held_out") errors.push("REFERENCE_PROVENANCE_INVALID");
  }
  for (const key of ["solverPositionRmse", "referencePositionRmse", "energyDrift", "angularMomentumDrift"] as const) {
    const metric = value[key];
    if (metric !== null && (typeof metric !== "number" || !Number.isFinite(metric))) errors.push(`FAILURE_METRIC_INVALID:${key}`);
  }
  if (value.solverThreshold !== SOLVER_RMSE_THRESHOLD || value.referenceThreshold !== REFERENCE_RMSE_THRESHOLD) {
    errors.push("FAILURE_THRESHOLD_INVALID");
  }
  errors.push(...validateExperimentDiscrimination(value.discrimination));
  return errors;
}

export function validateRevisionRequest(value: unknown): string[] {
  const errors = exactKeyErrors(value, ["fromSemanticClass", "trigger", "userClarification"], "REVISION_REQUEST");
  if (!isRecord(value)) return errors;
  if (!SEMANTIC_CLASSES.has(value.fromSemanticClass)) errors.push("REVISION_FROM_CLASS_INVALID");
  errors.push(...exactKeyErrors(value.trigger, ["code", "observedPeriapsisAdvance", "allowedAbsoluteAdvance"], "REVISION_TRIGGER"));
  if (isRecord(value.trigger)) {
    if (!["REFERENCE_DISAGREEMENT", "NUMERICAL_UNCERTAINTY", "NON_DISCRIMINATING_TEST"].includes(String(value.trigger.code))) {
      errors.push("REVISION_TRIGGER_CODE_INVALID");
    }
    if (value.trigger.observedPeriapsisAdvance !== null
      && (typeof value.trigger.observedPeriapsisAdvance !== "number" || !Number.isFinite(value.trigger.observedPeriapsisAdvance))) {
      errors.push("REVISION_TRIGGER_METRIC_INVALID");
    }
    if (typeof value.trigger.allowedAbsoluteAdvance !== "number"
      || !Number.isFinite(value.trigger.allowedAbsoluteAdvance)
      || value.trigger.allowedAbsoluteAdvance !== 0.02) errors.push("REVISION_TRIGGER_THRESHOLD_INVALID");
  }
  if (!isBoundedText(value.userClarification, 280)) errors.push("REVISION_CLARIFICATION_REQUIRED");
  return errors;
}

export function validateRevision(value: unknown): string[] {
  const errors = exactKeyErrors(value, ["revisionId", "fromSemanticClass", "toSemanticClass", "semanticDelta", "compilation"], "REVISION");
  if (!isRecord(value)) return errors;
  if (!isStableId(value.revisionId)) errors.push("REVISION_ID_INVALID");
  if (!SEMANTIC_CLASSES.has(value.fromSemanticClass) || !SEMANTIC_CLASSES.has(value.toSemanticClass)) {
    errors.push("REVISION_SEMANTIC_CLASS_INVALID");
  } else if (value.fromSemanticClass === value.toSemanticClass) errors.push("SEMANTIC_REVISION_REQUIRED");
  validateProposalText(value.semanticDelta, 280, errors, "SEMANTIC_DELTA");
  errors.push(...validateCompilation(value.compilation));
  return errors;
}

export function completionStatus(
  learnerState: unknown,
  replay: unknown,
  interpretation: Interpretation,
): "COMPLETE" | "REFLECTION_INCOMPLETE" {
  const stateErrors = validateLearnerState(learnerState, interpretation);
  if (stateErrors.length > 0) return "REFLECTION_INCOMPLETE";
  return validateBeliefReplay(replay, learnerState as LearnerState).length === 0
    ? "COMPLETE"
    : "REFLECTION_INCOMPLETE";
}

export function buildCompileRequest(
  interpretation: Interpretation,
  learnerCommitment: LearnerCommitment,
  deterministicPlan: DeterministicPlan,
): DeepReadonly<CompileRequest> {
  const errors = [
    ...validateInterpretation(interpretation, { utterance: interpretation.utterance }),
    ...validateLearnerCommitment(learnerCommitment, interpretation),
    ...validateDeterministicPlan(deterministicPlan),
  ];
  if (errors.length > 0) throw new ContractValidationError("compile request", errors);
  const selected = learnerCommitment.selectedMeaning;
  const baseInterpretation = interpretation.candidates.find((candidate) => candidate.id === selected.baseInterpretationId);
  if (!baseInterpretation) throw new ContractValidationError("compile request", ["UNKNOWN_BASE_INTERPRETATION"]);
  const reviewById = new Map(learnerCommitment.thoughtMapReview.map((review) => [review.thoughtUnitId, review]));
  const request: CompileRequest = {
    schemaVersion: COMPILE_REQUEST_SCHEMA,
    utterance: interpretation.utterance,
    baseInterpretation,
    selectedMeaning: selected,
    premiseOverlays: selected.approvedPremiseIds.map((premiseId) => {
      const unit = interpretation.thoughtUnits.find((candidateUnit) => candidateUnit.id === premiseId);
      const review = reviewById.get(premiseId);
      if (!unit || !review) throw new ContractValidationError("compile request", ["SELECTED_PREMISE_NOT_APPROVED"]);
      return {
        premiseId,
        originalParaphrase: unit.paraphrase,
        learnerParaphrase: review.action === "correct" ? String(review.correctedParaphrase) : unit.paraphrase,
      };
    }),
    domain: "nondimensional-central-force-v1",
    experiments: deterministicPlan.testPlans.map((plan) => ({
      experimentId: plan.experimentId,
      initialState: plan.initialState,
    })),
  };
  return immutableSnapshot(request);
}
