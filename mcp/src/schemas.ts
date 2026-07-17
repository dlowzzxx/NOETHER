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

const branchExecutionSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("adapter_candidate"),
    adapterId: adapterIdSchema,
    missingExperiment: z.null(),
  }).strict(),
  z.object({
    status: z.literal("unsupported_useful"),
    adapterId: z.null(),
    missingExperiment: z.object({
      name: boundedText(100, "A concrete name for the experiment NOETHER is missing."),
      neededMeasurement: boundedText(280, "What that missing experiment would need to change or measure."),
    }).strict(),
  }).strict(),
]);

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
  learnerActionRequired: z.literal("review_configuration_then_choose_whether_to_open_world"),
  authorityNotice: z.string(),
};

export const configureWorldOutputSchema = z.object(configureWorldOutputShape).strict();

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
export type ChallengeClaimInput = z.infer<typeof challengeClaimInputSchema>;
