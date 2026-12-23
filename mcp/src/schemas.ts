import { z } from "zod";

import {
  WorldProposalSchema,
} from "../../app/lib/curiosity/contracts.ts";

export const stableIdSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/)
  .describe("A stable artifact id. It identifies a proposal; it never stands in for learner consent.");

const boundedText = (maximum: number, description: string) => z
  .string()
  .trim()
  .min(1)
  .max(maximum)
  .describe(description);

const exactText = (maximum: number, description: string) => z
  .string()
  .min(1)
  .max(maximum)
  .refine((value) => value.trim().length > 0, "Must contain non-whitespace text.")
  .describe(description);

export const sourceDocumentSchema = z.object({
  id: stableIdSchema,
  text: exactText(2_000, "Exact source text. Preserve whitespace because quote offsets refer to it."),
  actor: z.enum(["learner", "source"]),
}).strict();

export const sourceAnchorSchema = z.object({
  sourceId: stableIdSchema,
  quote: exactText(500, "An exact contiguous quote copied from the named source document."),
  start: z.number().int().min(0),
  end: z.number().int().positive(),
}).strict();

const questionNodeSchema = z.object({
  id: stableIdSchema,
  kind: z.literal("question"),
  actor: z.literal("learner"),
  label: boundedText(120, "A short label that preserves the learner's question rather than answering it."),
  detail: boundedText(420, "A faithful description of the unfinished learner question."),
  sourceAnchors: z.array(sourceAnchorSchema).min(1).max(4),
  sourceNodeIds: z.array(stableIdSchema).length(0),
}).strict();

export const adapterIdSchema = z.enum(["pressure.v1", "mission.v1", "orbit.v1"]);

const branchExecutionSchema = z.union([
  z.object({
    status: z.literal("adapter_candidate"),
    adapterId: adapterIdSchema,
    probeSeed: z.null(),
  }).strict(),
  z.object({
    status: z.literal("adapter_candidate"),
    adapterId: adapterIdSchema,
    missingExperiment: z.null(),
  }).strict(),
  z.object({
    status: z.literal("learning_probe_candidate"),
    adapterId: z.null(),
    probeSeed: z.object({
      activityGoal: boundedText(140, "The concrete distinction this branch can investigate without inventing a world."),
      measurementIdea: boundedText(280, "A bounded observation or comparison that could separate outcomes."),
    }).strict(),
  }).strict(),
  z.object({
    status: z.literal("unsupported_useful"),
    adapterId: z.null(),
    missingExperiment: z.object({
      name: boundedText(140, "Legacy name for the concrete activity this branch needs."),
      neededMeasurement: boundedText(280, "Legacy description of the observation or comparison needed."),
    }).strict(),
  }).strict(),
]).transform((execution) => {
  if (execution.status === "unsupported_useful") {
    return {
      status: "learning_probe_candidate" as const,
      adapterId: null,
      probeSeed: {
        activityGoal: execution.missingExperiment.name,
        measurementIdea: execution.missingExperiment.neededMeasurement,
      },
    };
  }
  if ("missingExperiment" in execution) {
    return {
      status: "adapter_candidate" as const,
      adapterId: execution.adapterId,
      probeSeed: null,
    };
  }
  return execution;
});

const branchNodeSchema = z.object({
  id: stableIdSchema,
  kind: z.enum([
    "observation",
    "possible_mechanism",
    "assumption",
    "analogy",
    "open_question",
    "contradiction",
    "testable_consequence",
  ]),
  actor: z.literal("gpt"),
  label: boundedText(120, "A neutral label for one possible branch."),
  detail: boundedText(420, "A tentative branch description, not a truth verdict."),
  sourceAnchors: z.array(sourceAnchorSchema).min(1).max(4),
  sourceNodeIds: z.array(stableIdSchema).length(1),
  branchType: z.enum([
    "causal_mechanism",
    "boundary_condition",
    "analogy_transfer",
    "measurement_path",
    "counterexample",
    "alternative_interpretation",
  ]),
  distinguishingClaim: boundedText(
    280,
    "The one assumption, mechanism, or observation that makes this branch materially different from the others.",
  ),
  execution: branchExecutionSchema,
}).strict();

export const mapQuestionInputShape = {
  source: sourceDocumentSchema.refine((source) => source.actor === "learner", {
    message: "The question source must be learner-authored.",
  }),
  questionNode: questionNodeSchema,
  branches: z.array(branchNodeSchema).min(2).max(6),
};

export const mapQuestionInputSchema = z.object(mapQuestionInputShape).strict();

export const mapQuestionOutputShape = {
  stage: z.literal("question_mapped"),
  source: sourceDocumentSchema,
  questionNode: questionNodeSchema,
  branches: z.array(branchNodeSchema).min(2).max(6),
  learnerActionRequired: z.literal("choose_one_branch_or_add_their_own_before_any_world"),
  authorityNotice: z.string(),
};

export const mapQuestionOutputSchema = z.object(mapQuestionOutputShape).strict();

const conceptSchema = z.object({
  id: stableIdSchema,
  label: boundedText(120, "A short name for the source-grounded concept."),
  description: boundedText(420, "A source-grounded concept description."),
  sourceAnchors: z.array(sourceAnchorSchema).min(1).max(4),
}).strict();

const bridgeBodyShape = {
  sourceDocuments: z.array(sourceDocumentSchema).min(1).max(4),
  leftConcept: conceptSchema,
  rightConcept: conceptSchema,
  sharedStructure: z.object({
    statement: boundedText(420, "The limited structural similarity being proposed."),
    sourceAnchors: z.array(sourceAnchorSchema).min(2).max(8),
  }).strict(),
  breakPoint: z.object({
    statement: boundedText(420, "Where the analogy stops transferring and why."),
    sourceAnchors: z.array(sourceAnchorSchema).min(1).max(4),
  }).strict(),
  discriminator: z.object({
    name: boundedText(100, "A named observation or experiment that could separate the concepts."),
    changes: boundedText(280, "What the discriminator changes."),
    measures: boundedText(280, "What the discriminator measures."),
    separatingOutcomes: z.tuple([
      boundedText(280, "An outcome expected under one branch."),
      boundedText(280, "A different outcome expected under the competing branch."),
    ]),
    sourceConceptIds: z.tuple([stableIdSchema, stableIdSchema]),
  }).strict(),
};

export const bridgeConceptsInputShape = bridgeBodyShape;
export const bridgeConceptsInputSchema = z.object(bridgeConceptsInputShape).strict();

export const bridgeConceptsOutputShape = {
  stage: z.literal("concepts_bridged"),
  ...bridgeBodyShape,
  learnerActionRequired: z.literal("inspect_shared_structure_and_break_point"),
  authorityNotice: z.string(),
};

export const bridgeConceptsOutputSchema = z.object(bridgeConceptsOutputShape).strict();

export const knownNodeSchema = z.object({
  id: stableIdSchema,
  status: z.enum(["active", "rejected"]),
}).strict();

export const configureWorldInputShape = {
  knownNodes: z.array(knownNodeSchema).min(1).max(50),
  proposal: WorldProposalSchema,
};

export const configureWorldInputSchema = z.object(configureWorldInputShape).strict();

export const changedWorldFieldSchema = z.enum([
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
]);

export const configureWorldOutputShape = {
  stage: z.literal("world_configuration_validated"),
  accepted: z.literal(true),
  proposal: WorldProposalSchema,
  changedFields: z.array(changedWorldFieldSchema).min(1).max(5),
  playLabel: z.literal("PLAY THIS"),
  learnerActionRequired: z.literal("review_configuration_then_play_this_world"),
  authorityNotice: z.string(),
};

export const configureWorldOutputSchema = z.object(configureWorldOutputShape).strict();

export const runWorldInputShape = configureWorldInputShape;
export const runWorldInputSchema = z.object(runWorldInputShape).strict();

export const runWorldOutcomeSchema = z.enum([
  "compressed",
  "expanded",
  "unchanged",
  "impact",
  "orbit",
  "escape",
  "mission_complete",
]);

export const runWorldOutputShape = {
  stage: z.literal("world_run_completed"),
  executed: z.literal(true),
  adapterId: adapterIdSchema,
  basePackId: z.enum([
    "bottle-mountain-drive.v1",
    "artemis-free-return.v1",
    "kepler-launch.v1",
  ]),
  outcome: runWorldOutcomeSchema,
  headline: boundedText(240, "Plain-language result of the deterministic run."),
  measurementLines: z.array(boundedText(200, "One measured or derived quantity with its unit.")).min(2).max(8),
  scope: boundedText(500, "The declared domain and limits of the deterministic run."),
  interactiveUrl: z.string().url(),
  learnerActionRequired: z.literal("inspect_measurements_then_vary_one_input_or_open_world"),
  authorityNotice: z.string(),
};

export const runWorldOutputSchema = z.object(runWorldOutputShape).strict();

const selectedProbeBranchSchema = z.object({
  id: stableIdSchema,
  label: boundedText(120, "The learner-selected branch, preserved as a tentative interpretation."),
  detail: boundedText(420, "The selected branch description; this is not a truth verdict."),
  sourceAnchors: z.array(sourceAnchorSchema).min(1).max(4),
  sourceNodeIds: z.array(stableIdSchema).min(1).max(8),
}).strict();

const separatingOutcomeSchema = z.object({
  label: boundedText(80, "A short, neutral label for one observable outcome."),
  observation: boundedText(280, "What the learner would observe under this outcome."),
  interpretation: boundedText(320, "How this outcome bears differently on the selected branch without declaring truth."),
}).strict();

const learningProbeBodyShape = {
  sourceDocuments: z.array(sourceDocumentSchema).min(1).max(4),
  selectedBranch: selectedProbeBranchSchema,
  probe: z.object({
    id: stableIdSchema,
    title: boundedText(100, "A plain-language activity title."),
    activityKind: z.enum(["observation", "comparison", "thought_experiment", "tabletop", "data_check"]),
    timeboxMinutes: z.number().int().min(1).max(30),
    change: boundedText(280, "Exactly one quantity, representation, or condition the learner changes."),
    holdFixed: z.array(boundedText(180, "A quantity or condition held fixed.")).min(1).max(6),
    measure: boundedText(320, "One observable comparison or reading the learner records."),
    separatingOutcomes: z.tuple([separatingOutcomeSchema, separatingOutcomeSchema]),
    limits: z.array(boundedText(280, "What this probe cannot establish.")).min(1).max(5),
    predictionPrompt: boundedText(280, "A neutral prompt answered before the outcome is revealed."),
    reflectionPrompt: boundedText(320, "A post-activity prompt connecting the observation back to the branch."),
    sourceNodeIds: z.array(stableIdSchema).min(1).max(8),
  }).strict(),
};

export const designLearningProbeInputShape = learningProbeBodyShape;
export const designLearningProbeInputSchema = z.object(designLearningProbeInputShape).strict();

export const designLearningProbeOutputShape = {
  stage: z.literal("learning_probe_designed"),
  accepted: z.literal(true),
  ...learningProbeBodyShape,
  playLabel: z.literal("PLAY THIS"),
  learnerActionRequired: z.literal("commit_prediction_then_play_this_probe"),
  authorityNotice: z.string(),
};

export const designLearningProbeOutputSchema = z.object(designLearningProbeOutputShape).strict();

const challengeBodyShape = {
  sourceDocuments: z.array(sourceDocumentSchema).min(1).max(6),
  claim: z.object({
    id: stableIdSchema,
    text: exactText(500, "The claim being examined, preserved without a server-authored verdict."),
    sourceAnchors: z.array(sourceAnchorSchema).min(1).max(6),
  }).strict(),
  separation: z.object({
    source: z.array(z.object({
      id: stableIdSchema,
      anchor: sourceAnchorSchema,
    }).strict()).min(1).max(8),
    inference: z.array(z.object({
      id: stableIdSchema,
      statement: boundedText(420, "A stated inference, not a fact label or verdict."),
      sourceItemIds: z.array(stableIdSchema).min(1).max(8),
    }).strict()).min(1).max(8),
    speculation: z.array(z.object({
      id: stableIdSchema,
      statement: boundedText(420, "A stated speculation, kept visibly separate from source and inference."),
      inferenceIds: z.array(stableIdSchema).min(1).max(8),
    }).strict()).min(1).max(8),
  }).strict(),
  nextTest: z.object({
    name: boundedText(100, "A named next test, not a verdict."),
    changes: boundedText(280, "What the next test changes."),
    measures: boundedText(280, "What the next test measures."),
    discriminator: boundedText(420, "How different observations would bear differently on the claim."),
    sourceNodeIds: z.array(stableIdSchema).min(1).max(8),
  }).strict(),
};

export const challengeClaimInputShape = challengeBodyShape;
export const challengeClaimInputSchema = z.object(challengeClaimInputShape).strict();

export const challengeClaimOutputShape = {
  stage: z.literal("claim_challenged"),
  ...challengeBodyShape,
  learnerActionRequired: z.literal("inspect_separation_then_choose_next_test"),
  authorityNotice: z.string(),
};

export const challengeClaimOutputSchema = z.object(challengeClaimOutputShape).strict();

export type MapQuestionInput = z.infer<typeof mapQuestionInputSchema>;
export type BridgeConceptsInput = z.infer<typeof bridgeConceptsInputSchema>;
export type ConfigureWorldInput = z.infer<typeof configureWorldInputSchema>;
export type RunWorldInput = z.infer<typeof runWorldInputSchema>;
export type DesignLearningProbeInput = z.infer<typeof designLearningProbeInputSchema>;
export type ChallengeClaimInput = z.infer<typeof challengeClaimInputSchema>;
