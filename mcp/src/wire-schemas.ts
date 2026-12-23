import { z } from "zod";

/*
 * ChatGPT currently accepts a conservative subset of JSON Schema when a
 * custom connector is created. These schemas are intentionally the public
 * wire description only: the handlers still parse every request and response
 * with the stricter canonical schemas in schemas.ts/core.ts.
 *
 * Keep these factories fresh at every use. Reusing a nested Zod instance can
 * make the SDK emit $ref, which is one of the constructs the connector rejects.
 */

const stableId = () => z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/)
  .describe("Stable proposal id; never learner consent.");

const boundedText = (maximum: number, description: string) => z
  .string()
  .trim()
  .min(1)
  .max(maximum)
  .describe(description);

const sourceDocument = () => z.object({
  id: stableId(),
  text: boundedText(2_000, "Exact source text; preserve whitespace for quote offsets."),
  actor: z.enum(["learner", "source"]),
}).strict();

const sourceAnchor = () => z.object({
  sourceId: stableId(),
  quote: boundedText(500, "Exact contiguous quote copied from the named source."),
  start: z.number().int().min(0),
  end: z.number().int().min(1),
}).strict();

const questionNode = () => z.object({
  id: stableId(),
  kind: z.enum(["question"]),
  actor: z.enum(["learner"]),
  label: boundedText(120, "Short label that preserves the question rather than answering it."),
  detail: boundedText(420, "Faithful description of the unfinished learner question."),
  sourceAnchors: z.array(sourceAnchor()).min(1).max(4),
  sourceNodeIds: z.array(stableId()).max(0),
}).strict();

const branchNode = () => z.object({
  id: stableId(),
  kind: z.enum([
    "observation",
    "possible_mechanism",
    "assumption",
    "analogy",
    "open_question",
    "contradiction",
    "testable_consequence",
  ]),
  actor: z.enum(["gpt"]),
  label: boundedText(120, "Neutral label for one possible branch."),
  detail: boundedText(420, "Tentative branch description, not a truth verdict."),
  sourceAnchors: z.array(sourceAnchor()).min(1).max(4),
  sourceNodeIds: z.array(stableId()).min(1).max(1),
  branchType: z.enum([
    "causal_mechanism",
    "boundary_condition",
    "analogy_transfer",
    "measurement_path",
    "counterexample",
    "alternative_interpretation",
  ]),
  distinguishingClaim: boundedText(280, "What makes this branch materially different."),
  execution: z.object({
    status: z.enum(["adapter_candidate", "learning_probe_candidate", "unsupported_useful"]),
    adapterId: z.unknown().describe(
      "For adapter_candidate: pressure.v1, mission.v1, or orbit.v1. For probe candidates: null.",
    ),
    probeSeed: z.unknown().optional().describe(
      "Current contract: null for adapter_candidate; {activityGoal, measurementIdea} for learning_probe_candidate.",
    ),
    missingExperiment: z.unknown().optional().describe(
      "Legacy compatibility only: null for adapter_candidate; {name, neededMeasurement} for unsupported_useful.",
    ),
  }).strict(),
}).strict();

const concept = () => z.object({
  id: stableId(),
  label: boundedText(120, "Short name for a source-grounded concept."),
  description: boundedText(420, "Source-grounded concept description."),
  sourceAnchors: z.array(sourceAnchor()).min(1).max(4),
}).strict();

const bridgeBody = () => ({
  sourceDocuments: z.array(sourceDocument()).min(1).max(4),
  leftConcept: concept(),
  rightConcept: concept(),
  sharedStructure: z.object({
    statement: boundedText(420, "Limited structural similarity being proposed."),
    sourceAnchors: z.array(sourceAnchor()).min(2).max(8),
  }).strict(),
  breakPoint: z.object({
    statement: boundedText(420, "Where the analogy stops transferring and why."),
    sourceAnchors: z.array(sourceAnchor()).min(1).max(4),
  }).strict(),
  discriminator: z.object({
    name: boundedText(100, "Named observation or experiment that separates the concepts."),
    changes: boundedText(280, "What the discriminator changes."),
    measures: boundedText(280, "What the discriminator measures."),
    separatingOutcomes: z
      .array(boundedText(280, "One of exactly two materially different outcomes."))
      .min(2)
      .max(2),
    sourceConceptIds: z.array(stableId()).min(2).max(2),
  }).strict(),
});

const worldProposal = () => z.object({
  schemaVersion: z.enum(["noether.world-proposal.v1"]),
  adapterId: z.enum(["pressure.v1", "mission.v1", "orbit.v1"]),
  basePackId: z.enum([
    "bottle-mountain-drive.v1",
    "artemis-free-return.v1",
    "kepler-launch.v1",
  ]),
  patch: z.object({
    altitudeM: z.number().min(-500).max(9_000).optional(),
    ambientPressurePa: z.number().min(30_000).max(110_000).optional(),
    gasTemperatureK: z.number().min(220).max(380).optional(),
    startingVolumeL: z.number().min(0.1).max(5).optional(),
    sealed: z.boolean().optional(),
    ignitionOffsetMinutes: z.number().min(0).max(180).optional(),
    deltaVBranchMps: z.number().min(-5).max(5).optional(),
    mu: z.number().min(0.8).max(1.2).optional(),
    centralMassKg: z.number().min(1e20).max(2e31).optional(),
    initialPosition: z.array(z.number().min(-10).max(10)).min(2).max(2).optional(),
    initialVelocity: z.array(z.number().min(-10).max(10)).min(2).max(2).optional(),
    validDomain: z.enum(["exterior_orbit"]).optional(),
  })
    .strict()
    .describe("Use only fields belonging to the selected adapter; at least one field must change."),
  sourceNodeIds: z.array(stableId()).min(1).max(8),
  rationale: boundedText(280, "Why this bounded patch follows from the cited source nodes."),
}).strict();

const knownNode = () => z.object({
  id: stableId(),
  status: z.enum(["active", "rejected"]),
}).strict();

const selectedProbeBranch = () => z.object({
  id: stableId(),
  label: boundedText(120, "Learner-selected tentative branch."),
  detail: boundedText(420, "Selected branch description; not a truth verdict."),
  sourceAnchors: z.array(sourceAnchor()).min(1).max(4),
  sourceNodeIds: z.array(stableId()).min(1).max(8),
}).strict();

const separatingOutcome = () => z.object({
  label: boundedText(80, "Short neutral outcome label."),
  observation: boundedText(280, "What the learner would observe."),
  interpretation: boundedText(320, "How the observation bears on the branch without a truth verdict."),
}).strict();

const learningProbeBody = () => ({
  sourceDocuments: z.array(sourceDocument()).min(1).max(4),
  selectedBranch: selectedProbeBranch(),
  probe: z.object({
    id: stableId(),
    title: boundedText(100, "Plain-language activity title."),
    activityKind: z.enum(["observation", "comparison", "thought_experiment", "tabletop", "data_check"]),
    timeboxMinutes: z.number().int().min(1).max(30),
    change: boundedText(280, "Exactly one changed quantity, representation, or condition."),
    holdFixed: z.array(boundedText(180, "One fixed quantity or condition.")).min(1).max(6),
    measure: boundedText(320, "One observable comparison or reading."),
    separatingOutcomes: z.array(separatingOutcome()).min(2).max(2),
    limits: z.array(boundedText(280, "What this probe cannot establish.")).min(1).max(5),
    predictionPrompt: boundedText(280, "Neutral prompt answered before reveal."),
    reflectionPrompt: boundedText(320, "Post-activity reflection tied to the branch."),
    sourceNodeIds: z.array(stableId()).min(1).max(8),
  }).strict(),
});

const challengeBody = () => ({
  sourceDocuments: z.array(sourceDocument()).min(1).max(6),
  claim: z.object({
    id: stableId(),
    text: boundedText(500, "Claim preserved without a server-authored verdict."),
    sourceAnchors: z.array(sourceAnchor()).min(1).max(6),
  }).strict(),
  separation: z.object({
    source: z.array(z.object({
      id: stableId(),
      anchor: sourceAnchor(),
    }).strict()).min(1).max(8),
    inference: z.array(z.object({
      id: stableId(),
      statement: boundedText(420, "A stated inference, not a fact label or verdict."),
      sourceItemIds: z.array(stableId()).min(1).max(8),
    }).strict()).min(1).max(8),
    speculation: z.array(z.object({
      id: stableId(),
      statement: boundedText(420, "A stated speculation, separate from source and inference."),
      inferenceIds: z.array(stableId()).min(1).max(8),
    }).strict()).min(1).max(8),
  }).strict(),
  nextTest: z.object({
    name: boundedText(100, "Named next test, not a verdict."),
    changes: boundedText(280, "What the next test changes."),
    measures: boundedText(280, "What the next test measures."),
    discriminator: boundedText(420, "How different observations bear differently on the claim."),
    sourceNodeIds: z.array(stableId()).min(1).max(8),
  }).strict(),
});

export const mapQuestionWireInputShape = {
  source: sourceDocument(),
  questionNode: questionNode(),
  branches: z.array(branchNode()).min(2).max(6),
};

export const mapQuestionWireOutputShape = {
  stage: z.enum(["question_mapped"]),
  source: sourceDocument(),
  questionNode: questionNode(),
  branches: z.array(branchNode()).min(2).max(6),
  learnerActionRequired: z.enum(["choose_one_branch_or_add_their_own_before_any_world"]),
  authorityNotice: z.string(),
};

export const bridgeConceptsWireInputShape = bridgeBody();
export const bridgeConceptsWireOutputShape = {
  stage: z.enum(["concepts_bridged"]),
  ...bridgeBody(),
  learnerActionRequired: z.enum(["inspect_shared_structure_and_break_point"]),
  authorityNotice: z.string(),
};

export const configureWorldWireInputShape = {
  knownNodes: z.array(knownNode()).min(1).max(50),
  proposal: worldProposal(),
};

export const configureWorldWireOutputShape = {
  stage: z.enum(["world_configuration_validated"]),
  accepted: z.boolean(),
  proposal: worldProposal(),
  changedFields: z.array(z.enum([
    "altitudeM",
    "ambientPressurePa",
    "gasTemperatureK",
    "startingVolumeL",
    "sealed",
    "ignitionOffsetMinutes",
    "deltaVBranchMps",
    "mu",
    "centralMassKg",
    "initialPosition",
    "initialVelocity",
    "validDomain",
  ])).min(1).max(5),
  playLabel: z.enum(["PLAY THIS"]),
  learnerActionRequired: z.enum(["review_configuration_then_play_this_world"]),
  authorityNotice: z.string(),
};

export const runWorldWireInputShape = configureWorldWireInputShape;
export const runWorldWireOutputShape = {
  stage: z.enum(["world_run_completed"]),
  executed: z.boolean(),
  adapterId: z.enum(["pressure.v1", "mission.v1", "orbit.v1"]),
  basePackId: z.enum([
    "bottle-mountain-drive.v1",
    "artemis-free-return.v1",
    "kepler-launch.v1",
  ]),
  outcome: z.enum([
    "compressed",
    "expanded",
    "unchanged",
    "impact",
    "orbit",
    "escape",
    "mission_complete",
  ]),
  headline: z.string(),
  measurementLines: z.array(z.string()).min(2).max(8),
  scope: z.string(),
  interactiveUrl: z.string(),
  learnerActionRequired: z.enum(["inspect_measurements_then_vary_one_input_or_open_world"]),
  authorityNotice: z.string(),
};

export const designLearningProbeWireInputShape = learningProbeBody();
export const designLearningProbeWireOutputShape = {
  stage: z.enum(["learning_probe_designed"]),
  accepted: z.boolean(),
  ...learningProbeBody(),
  playLabel: z.enum(["PLAY THIS"]),
  learnerActionRequired: z.enum(["commit_prediction_then_play_this_probe"]),
  authorityNotice: z.string(),
};

export const challengeClaimWireInputShape = challengeBody();
export const challengeClaimWireOutputShape = {
  stage: z.enum(["claim_challenged"]),
  ...challengeBody(),
  learnerActionRequired: z.enum(["inspect_separation_then_choose_next_test"]),
  authorityNotice: z.string(),
};
