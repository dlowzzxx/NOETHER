import { createHash } from "node:crypto";

import {
  INTERPRETATION_SCHEMA,
  REFERENCE_RMSE_THRESHOLD,
  SOLVER_RMSE_THRESHOLD,
  validateCompilation,
  validateCentralForceHypothesis,
  validateInterpretation,
  validateRevision,
} from "../../app/lib/noether/contracts.ts";
import type {
  CentralForceModel,
  ExperimentId,
  Interpretation,
  SemanticClass,
  SemanticRevision,
} from "../../app/lib/noether/contracts.ts";
import { runExperiment } from "../../app/lib/noether/engine.ts";

import {
  compileCommittedWorldInputSchema,
  committedWorldSchema,
  proposeInterpretationsInputSchema,
  proposeRevisionInputSchema,
  runExperimentInputSchema,
} from "./schemas.ts";
import type {
  CommittedWorld,
  CompileCommittedWorldInput,
  ProposeInterpretationsInput,
  ProposeRevisionInput,
  RunExperimentInput,
} from "./schemas.ts";

export class CompanionValidationError extends Error {
  readonly codes: readonly string[];

  constructor(label: string, codes: readonly string[]) {
    super(`${label} rejected: ${codes.join(", ")}`);
    this.name = "CompanionValidationError";
    this.codes = Object.freeze([...codes]);
  }
}

function assertContract(label: string, codes: readonly string[]): void {
  if (codes.length > 0) throw new CompanionValidationError(label, codes);
}

function assertSemanticModelCompatibility(
  semanticClass: SemanticClass,
  model: CentralForceModel,
): void {
  if (semanticClass === "radial_exponent_change" && model.kind !== "power_law") {
    throw new CompanionValidationError("world compilation", ["SEMANTIC_MODEL_KIND_MISMATCH"]);
  }
  if (semanticClass === "source_strength_change" && model.kind !== "inverse_square") {
    throw new CompanionValidationError("world compilation", ["SEMANTIC_MODEL_KIND_MISMATCH"]);
  }
  if (semanticClass === "environment_dependent_correction" || semanticClass === "other_in_domain") {
    throw new CompanionValidationError("world compilation", ["SEMANTIC_CLASS_NOT_EXECUTABLE_IN_V1"]);
  }
}

function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, child]) => [key, stableValue(child)]),
    );
  }
  return value;
}

function digest(prefix: "interpretation" | "world" | "evidence", value: unknown): string {
  const hex = createHash("sha256")
    .update(JSON.stringify(stableValue(value)))
    .digest("hex")
    .slice(0, 32);
  return `${prefix}_${hex}`;
}

function committedWorldToken(input: CompileCommittedWorldInput): string {
  return digest("world", input);
}

function assertInterpretationProposal(value: CompileCommittedWorldInput["interpretationProposal"]): Interpretation {
  const interpretation = value.interpretation as Interpretation;
  assertContract(
    "interpretation proposal",
    validateInterpretation(interpretation, { utterance: interpretation.utterance }),
  );
  if (value.interpretationToken !== digest("interpretation", interpretation)) {
    throw new CompanionValidationError("interpretation proposal", ["INTERPRETATION_TOKEN_MISMATCH"]);
  }
  return interpretation;
}

function assertCommittedWorld(value: unknown): CommittedWorld {
  const parsed = committedWorldSchema.safeParse(value);
  if (!parsed.success) {
    throw new CompanionValidationError("committed world", ["COMMITTED_WORLD_SHAPE_INVALID"]);
  }
  const { committedWorldToken: suppliedToken, ...payload } = parsed.data;
  const interpretation = assertInterpretationProposal(payload.interpretationProposal);
  assertContract("committed world", validateCompilation(payload.compilation));
  if (payload.compilation.interpretationId !== payload.commitmentReceipt.selectedMeaningId) {
    throw new CompanionValidationError("committed world", ["COMMITMENT_COMPILATION_MISMATCH"]);
  }
  const selectedCandidate = interpretation.candidates.find(
    (candidate) => candidate.id === payload.commitmentReceipt.selectedCandidateId,
  );
  if (!selectedCandidate) {
    throw new CompanionValidationError("committed world", ["SELECTED_CANDIDATE_NOT_IN_PROPOSAL"]);
  }
  if (!selectedCandidate.executableInV1) {
    throw new CompanionValidationError("committed world", ["SELECTED_CANDIDATE_NOT_EXECUTABLE"]);
  }
  if (selectedCandidate.semanticClass !== payload.commitmentReceipt.selectedSemanticClass) {
    throw new CompanionValidationError("committed world", ["SELECTED_SEMANTIC_CLASS_MISMATCH"]);
  }
  assertSemanticModelCompatibility(
    payload.commitmentReceipt.selectedSemanticClass,
    payload.compilation.model as CentralForceModel,
  );
  if (suppliedToken !== committedWorldToken(payload)) {
    throw new CompanionValidationError("committed world", ["COMMITTED_WORLD_TOKEN_MISMATCH"]);
  }
  return parsed.data;
}

function trajectoryPreview(
  samples: readonly { readonly x: number; readonly y: number }[],
  maximum = 96,
): readonly { readonly x: number; readonly y: number }[] {
  if (samples.length <= maximum) return samples.map(({ x, y }) => ({ x, y }));
  const preview: { x: number; y: number }[] = [];
  for (let index = 0; index < maximum; index += 1) {
    const sourceIndex = Math.round(index * (samples.length - 1) / (maximum - 1));
    const point = samples[sourceIndex]!;
    preview.push({ x: point.x, y: point.y });
  }
  return preview;
}

export function proposeInterpretations(rawInput: unknown) {
  const input: ProposeInterpretationsInput = proposeInterpretationsInputSchema.parse(rawInput);
  assertContract("hypothesis domain", validateCentralForceHypothesis(input.hypothesis));
  const interpretation: Interpretation = {
    schemaVersion: INTERPRETATION_SCHEMA,
    utterance: input.hypothesis,
    thoughtUnits: input.thoughtUnits as Interpretation["thoughtUnits"],
    thoughtLinks: input.thoughtLinks as Interpretation["thoughtLinks"],
    ambiguityStatus: input.ambiguityStatus,
    candidates: input.candidates as Interpretation["candidates"],
    clarifyingQuestion: input.clarifyingQuestion,
  };
  assertContract(
    "interpretation proposal",
    validateInterpretation(interpretation, { utterance: input.hypothesis }),
  );
  return {
    stage: "interpretations_proposed" as const,
    hypothesis: input.hypothesis,
    interpretationToken: digest("interpretation", interpretation),
    interpretation,
    learnerActionRequired: "review_or_correct_then_choose" as const,
    authorityNotice: "These are competing proposals. The learner chooses or corrects the meaning before any world is compiled.",
  };
}

export function compileCommittedWorld(rawInput: unknown) {
  const input: CompileCommittedWorldInput = compileCommittedWorldInputSchema.parse(rawInput);
  const interpretation = assertInterpretationProposal(input.interpretationProposal);
  assertContract("world compilation", validateCompilation(input.compilation));
  if (input.compilation.interpretationId !== input.commitmentReceipt.selectedMeaningId) {
    throw new CompanionValidationError("world compilation", ["COMMITMENT_COMPILATION_MISMATCH"]);
  }
  const selectedCandidate = interpretation.candidates.find(
    (candidate) => candidate.id === input.commitmentReceipt.selectedCandidateId,
  );
  if (!selectedCandidate) {
    throw new CompanionValidationError("world compilation", ["SELECTED_CANDIDATE_NOT_IN_PROPOSAL"]);
  }
  if (!selectedCandidate.executableInV1) {
    throw new CompanionValidationError("world compilation", ["SELECTED_CANDIDATE_NOT_EXECUTABLE"]);
  }
  if (selectedCandidate.semanticClass !== input.commitmentReceipt.selectedSemanticClass) {
    throw new CompanionValidationError("world compilation", ["SELECTED_SEMANTIC_CLASS_MISMATCH"]);
  }
  assertSemanticModelCompatibility(
    input.commitmentReceipt.selectedSemanticClass,
    input.compilation.model as CentralForceModel,
  );
  const token = committedWorldToken(input);
  return {
    stage: "world_compiled" as const,
    committedWorldToken: token,
    interpretationProposal: input.interpretationProposal,
    commitmentReceipt: input.commitmentReceipt,
    compilation: input.compilation,
    learnerActionRequired: "choose_an_experiment_before_reveal" as const,
    authorityNotice: "This is the learner-committed world, not a truth claim. Only the deterministic engine may measure it.",
  };
}

function computeDeterministicEvidence(committedWorld: CommittedWorld, experimentId: ExperimentId) {
  const run = runExperiment(
    committedWorld.compilation.model as CentralForceModel,
    experimentId,
    `committed-${committedWorld.committedWorldToken.slice(-10)}`,
  );
  const evidencePayload = {
    committedWorldToken: committedWorld.committedWorldToken,
    experimentId,
    discrimination: run.discrimination,
    metrics: run.metrics,
  };
  return {
    run,
    evidenceToken: digest("evidence", evidencePayload),
  };
}

export function runDeterministicExperiment(rawInput: unknown) {
  const input: RunExperimentInput = runExperimentInputSchema.parse(rawInput);
  const committedWorld = assertCommittedWorld(input.committedWorld);
  const { run, evidenceToken } = computeDeterministicEvidence(committedWorld, input.experimentId);
  return {
    stage: "evidence_measured" as const,
    committedWorldToken: committedWorld.committedWorldToken,
    evidenceToken,
    experimentId: input.experimentId,
    discrimination: run.discrimination,
    metrics: run.metrics,
    fixedThresholds: {
      solverPositionRmse: SOLVER_RMSE_THRESHOLD,
      referencePositionRmse: REFERENCE_RMSE_THRESHOLD,
    },
    trajectoryPreview: {
      candidate: trajectoryPreview(run.candidatePrimary.samples),
      independentSolver: trajectoryPreview(run.candidateIndependent.samples),
      namedReference: trajectoryPreview(run.referencePrimary.samples),
    },
    learnerActionRequired: "explain_evidence_then_write_belief_diff" as const,
    authorityNotice: "The engine measured coherence, numerical credibility, and reference separation. It did not declare the hypothesis true.",
  };
}

export function proposeSemanticRevision(rawInput: unknown) {
  const input: ProposeRevisionInput = proposeRevisionInputSchema.parse(rawInput);
  const committedWorld = assertCommittedWorld(input.committedWorld);
  const expectedEvidence = computeDeterministicEvidence(committedWorld, input.experimentId);
  if (input.evidenceToken !== expectedEvidence.evidenceToken) {
    throw new CompanionValidationError("semantic revision", ["EVIDENCE_TOKEN_MISMATCH"]);
  }
  assertContract("semantic revision", validateRevision(input.revision));
  if (input.revision.fromSemanticClass !== committedWorld.commitmentReceipt.selectedSemanticClass) {
    throw new CompanionValidationError("semantic revision", ["REVISION_SOURCE_CLASS_MISMATCH"]);
  }
  const revision = input.revision as SemanticRevision;
  assertSemanticModelCompatibility(revision.toSemanticClass, revision.compilation.model);
  return {
    stage: "semantic_revision_proposed" as const,
    evidenceToken: input.evidenceToken,
    beliefDiff: input.beliefDiff,
    revision,
    learnerActionRequired: "accept_edit_or_decline_revision" as const,
    authorityNotice: "This is a semantic alternative prompted by evidence and the learner's belief diff. It is not automatically accepted or better.",
  };
}

export function toToolError(error: unknown) {
  if (error instanceof CompanionValidationError) {
    return {
      isError: true as const,
      content: [{ type: "text" as const, text: error.message }],
      _meta: { validationCodes: error.codes },
    };
  }
  if (error instanceof Error && error.name === "ZodError") {
    return {
      isError: true as const,
      content: [{ type: "text" as const, text: "NOETHER rejected a malformed typed payload." }],
      _meta: { validationCodes: ["TOOL_INPUT_SCHEMA_INVALID"] },
    };
  }
  return {
    isError: true as const,
    content: [{ type: "text" as const, text: "NOETHER could not process this proposal." }],
    _meta: { validationCodes: ["UNEXPECTED_COMPANION_ERROR"] },
  };
}
