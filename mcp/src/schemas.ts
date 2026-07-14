import { z } from "zod";

const stableId = z
  .string()
  .regex(/^[a-z0-9][a-z0-9_-]{0,63}$/)
  .describe("A stable lowercase identifier; do not invent a learner decision with it.");

const boundedText = (maximum: number, description: string) => z
  .string()
  .min(1)
  .max(maximum)
  .refine((value) => value.trim().length > 0, "Must contain non-whitespace text.")
  .describe(description);

export const semanticClassSchema = z.enum([
  "radial_exponent_change",
  "source_strength_change",
  "environment_dependent_correction",
  "other_in_domain",
]);

const thoughtUnitSchema = z.object({
  id: stableId,
  kind: z.enum(["observation", "question", "analogy", "causal_claim", "uncertainty"]),
  paraphrase: boundedText(280, "A tentative paraphrase, never a truth verdict or praise."),
  quotedUserWords: boundedText(500, "An exact contiguous quote copied from the raw hypothesis."),
  loadBearing: z.boolean().describe("Whether changing this thought would materially change a candidate world."),
}).strict();

const thoughtLinkSchema = z.object({
  fromId: stableId,
  toId: stableId,
  relation: z.enum(["supports", "depends_on", "analogizes", "contradicts", "questions"]),
}).strict();

const interpretationCandidateSchema = z.object({
  id: stableId,
  label: boundedText(100, "Short neutral label for this possible meaning."),
  semanticClass: semanticClassSchema,
  paraphrase: boundedText(280, "One possible meaning, presented as a proposal for learner review."),
  quotedUserWords: z
    .array(boundedText(500, "An exact contiguous quote copied from the raw hypothesis."))
    .min(1)
    .max(3),
  premiseIds: z.array(stableId).min(1).max(8),
  hiddenAssumptions: z
    .array(boundedText(280, "A hidden assumption surfaced for learner inspection."))
    .max(5),
  executableInV1: z.boolean().describe(
    "True only for radial-exponent or source-strength candidates. Environmental and other candidates remain visible but non-executable; the server rejects mismatches.",
  ),
}).strict();

export const proposeInterpretationsShape = {
  hypothesis: boundedText(500, "The learner's raw hypothesis, copied exactly and never rewritten in this field."),
  thoughtUnits: z.array(thoughtUnitSchema).min(1).max(8),
  thoughtLinks: z.array(thoughtLinkSchema).max(10),
  ambiguityStatus: z.enum(["unambiguous", "ambiguous"]),
  candidates: z.array(interpretationCandidateSchema).min(1).max(4),
  clarifyingQuestion: boundedText(280, "A neutral question that leaves the choice with the learner.").nullable(),
};

export const interpretationSchema = z.object({
  schemaVersion: z.literal("noether.interpretation.v2"),
  utterance: boundedText(500, "The exact frozen learner hypothesis."),
  thoughtUnits: proposeInterpretationsShape.thoughtUnits,
  thoughtLinks: proposeInterpretationsShape.thoughtLinks,
  ambiguityStatus: proposeInterpretationsShape.ambiguityStatus,
  candidates: proposeInterpretationsShape.candidates,
  clarifyingQuestion: proposeInterpretationsShape.clarifyingQuestion,
}).strict();

export const interpretationProposalSchema = z.object({
  interpretationToken: z.string().regex(/^interpretation_[a-f0-9]{32}$/),
  interpretation: interpretationSchema,
}).strict();

export const modelSchema = z.discriminatedUnion("kind", [
  z.object({
    schemaVersion: z.literal("noether.central-force.v1"),
    kind: z.literal("inverse_square"),
    mu: z.number().finite().min(0.8).max(1.2),
  }).strict(),
  z.object({
    schemaVersion: z.literal("noether.central-force.v1"),
    kind: z.literal("power_law"),
    mu: z.number().finite().min(0.8).max(1.2),
    epsilon: z.number().finite().min(-0.5).max(0.5),
    referenceLength: z.number().finite().positive().max(10),
  }).strict(),
]);

const predictionSchema = z.object({
  experimentId: z.enum(["kepler-circular-r1-v1", "kepler-eccentric-a1-e04-v1"]),
  expectedSignature: z.enum(["closes", "precesses", "escapes", "unknown"]),
  expectedSeparation: z.enum(["overlapping", "separating", "unknown"]),
  rationale: boundedText(280, "A model prediction, not a learner prediction and not a verdict."),
}).strict();

export const compilationSchema = z.object({
  schemaVersion: z.literal("noether.compilation.v2"),
  interpretationId: stableId,
  model: modelSchema,
  predictions: z.array(predictionSchema).length(2),
  assumptions: z.array(boundedText(280, "An explicit modeling assumption for learner inspection.")).max(8),
}).strict();

const learnerPredictionSchema = z.object({
  expectedSignature: z.enum(["closes", "precesses", "escapes", "unsure"]),
  chosenExperiment: z.enum(["circular", "eccentric"]),
  reason: boundedText(500, "The learner's own reason, copied faithfully rather than completed by the model."),
  confidence: z.number().int().min(1).max(5),
}).strict();

export const learnerCommitmentReceiptSchema = z.object({
  commitmentId: stableId,
  selectedMeaningId: stableId,
  selectedCandidateId: stableId,
  selectedSemanticClass: semanticClassSchema,
  learnerConfirmationQuote: boundedText(
    280,
    "A verbatim learner confirmation from the conversation. Never fabricate this quote or call the tool before it exists.",
  ),
  learnerPrediction: learnerPredictionSchema,
  commitmentStatus: z.literal("learner_confirmed"),
}).strict();

export const compileCommittedWorldShape = {
  interpretationProposal: interpretationProposalSchema,
  commitmentReceipt: learnerCommitmentReceiptSchema,
  compilation: compilationSchema,
};

export const committedWorldSchema = z.object({
  committedWorldToken: z.string().regex(/^world_[a-f0-9]{32}$/),
  interpretationProposal: interpretationProposalSchema,
  commitmentReceipt: learnerCommitmentReceiptSchema,
  compilation: compilationSchema,
}).strict();

export const runExperimentShape = {
  committedWorld: committedWorldSchema,
  experimentId: z.enum(["kepler-circular-r1-v1", "kepler-eccentric-a1-e04-v1"]),
};

const semanticRevisionSchema = z.object({
  revisionId: stableId,
  fromSemanticClass: semanticClassSchema,
  toSemanticClass: semanticClassSchema,
  semanticDelta: boundedText(280, "A meaning-level change, never praise or a declaration of truth."),
  compilation: compilationSchema,
}).strict();

const beliefDiffSchema = z.object({
  beforeMeaning: boundedText(500, "The learner's stated prior meaning."),
  afterMeaning: boundedText(500, "The learner's stated current meaning or uncertainty."),
  remainsUntested: boundedText(500, "What the learner says remains untested."),
  learnerAuthoredReason: boundedText(500, "Why the learner changed or retained their belief, in their own words."),
}).strict();

export const proposeRevisionShape = {
  committedWorld: committedWorldSchema,
  experimentId: z.enum(["kepler-circular-r1-v1", "kepler-eccentric-a1-e04-v1"]),
  evidenceToken: z.string().regex(/^evidence_[a-f0-9]{32}$/),
  beliefDiff: beliefDiffSchema,
  revision: semanticRevisionSchema,
};

export const proposeInterpretationsInputSchema = z.object(proposeInterpretationsShape).strict();
export const compileCommittedWorldInputSchema = z.object(compileCommittedWorldShape).strict();
export const runExperimentInputSchema = z.object(runExperimentShape).strict();
export const proposeRevisionInputSchema = z.object(proposeRevisionShape).strict();

export type ProposeInterpretationsInput = z.infer<typeof proposeInterpretationsInputSchema>;
export type CompileCommittedWorldInput = z.infer<typeof compileCommittedWorldInputSchema>;
export type CommittedWorld = z.infer<typeof committedWorldSchema>;
export type RunExperimentInput = z.infer<typeof runExperimentInputSchema>;
export type ProposeRevisionInput = z.infer<typeof proposeRevisionInputSchema>;
