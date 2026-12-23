import { z } from "zod";

import {
  CONSTELLATION_SCHEMA,
  type ConstellationNode,
  type ConstellationState,
} from "../../app/lib/curiosity/contracts.ts";
import {
  MISSION_BASE_PACK,
  ORBIT_BASE_PACK,
  PRESSURE_BASE_PACK,
  compileWorldProposal,
} from "../../app/lib/curiosity/worlds.ts";
import { runCompiledWorld } from "../../app/lib/curiosity/run-world.ts";

import {
  bridgeConceptsInputSchema,
  bridgeConceptsOutputSchema,
  challengeClaimInputSchema,
  challengeClaimOutputSchema,
  configureWorldInputSchema,
  configureWorldOutputSchema,
  designLearningProbeInputSchema,
  designLearningProbeOutputSchema,
  mapQuestionInputSchema,
  mapQuestionOutputSchema,
  runWorldInputSchema,
  runWorldOutputSchema,
  type BridgeConceptsInput,
  type ChallengeClaimInput,
  type ConfigureWorldInput,
  type DesignLearningProbeInput,
  type MapQuestionInput,
  type RunWorldInput,
} from "./schemas.ts";

export class CompanionValidationError extends Error {
  readonly codes: readonly string[];

  constructor(label: string, codes: readonly string[]) {
    super(`${label} rejected: ${codes.join(", ")}`);
    this.name = "CompanionValidationError";
    this.codes = Object.freeze([...codes]);
  }
}

function reject(label: string, code: string): never {
  throw new CompanionValidationError(label, [code]);
}

function assertUnique(values: readonly string[], label: string, code: string): void {
  if (new Set(values).size !== values.length) reject(label, code);
}

type SourceDocument = { readonly id: string; readonly text: string };
type SourceAnchor = { readonly sourceId: string; readonly quote: string; readonly start: number; readonly end: number };

function sourceMap(documents: readonly SourceDocument[], label: string): ReadonlyMap<string, SourceDocument> {
  assertUnique(documents.map((document) => document.id), label, "SOURCE_ID_DUPLICATE");
  return new Map(documents.map((document) => [document.id, document]));
}

function assertAnchor(anchor: SourceAnchor, sources: ReadonlyMap<string, SourceDocument>, label: string): void {
  const source = sources.get(anchor.sourceId);
  if (!source) reject(label, "SOURCE_ANCHOR_UNKNOWN");
  if (anchor.end <= anchor.start || anchor.end > source.text.length) {
    reject(label, "SOURCE_ANCHOR_RANGE_INVALID");
  }
  if (source.text.slice(anchor.start, anchor.end) !== anchor.quote) {
    reject(label, "SOURCE_ANCHOR_QUOTE_MISMATCH");
  }
}

function assertAnchors(
  anchors: readonly SourceAnchor[],
  sources: ReadonlyMap<string, SourceDocument>,
  label: string,
): void {
  for (const anchor of anchors) assertAnchor(anchor, sources, label);
}

const verdictLanguage = /\b(?:proves?|disproves?|confirmed?|debunked?|definitively|certainly\s+(?:true|false)|is\s+(?:true|false|correct|incorrect))\b/i;

function assertNoModelVerdict(values: readonly string[], label: string): void {
  if (values.some((value) => verdictLanguage.test(value))) reject(label, "MODEL_VERDICT_FORBIDDEN");
}

function normalized(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en-US")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokenOverlap(left: string, right: string): number {
  const leftTokens = new Set(normalized(left).split(" ").filter(Boolean));
  const rightTokens = new Set(normalized(right).split(" ").filter(Boolean));
  if (leftTokens.size === 0 || rightTokens.size === 0) return 0;
  let intersection = 0;
  for (const token of leftTokens) if (rightTokens.has(token)) intersection += 1;
  return intersection / Math.min(leftTokens.size, rightTokens.size);
}

function anchorKey(anchor: SourceAnchor): string {
  return `${anchor.sourceId}:${anchor.start}:${anchor.end}:${anchor.quote}`;
}

export function mapQuestion(rawInput: unknown) {
  const input: MapQuestionInput = mapQuestionInputSchema.parse(rawInput);
  const sources = sourceMap([input.source], "question map");
  assertAnchors(input.questionNode.sourceAnchors, sources, "question map");
  for (const anchor of input.questionNode.sourceAnchors) {
    if (anchor.sourceId !== input.source.id) reject("question map", "QUESTION_SOURCE_MISMATCH");
  }

  const nodeIds = [input.questionNode.id, ...input.branches.map((branch) => branch.id)];
  assertUnique(nodeIds, "question map", "NODE_ID_DUPLICATE");
  assertUnique(input.branches.map((branch) => branch.branchType), "question map", "BRANCH_TYPE_DUPLICATE");

  for (const branch of input.branches) {
    assertAnchors(branch.sourceAnchors, sources, "question map");
    if (branch.sourceNodeIds[0] !== input.questionNode.id) {
      reject("question map", "BRANCH_LINEAGE_INVALID");
    }
    assertNoModelVerdict([
      branch.label,
      branch.detail,
      branch.distinguishingClaim,
      ...(branch.execution.status === "learning_probe_candidate"
        ? [branch.execution.probeSeed.activityGoal, branch.execution.probeSeed.measurementIdea]
        : []),
    ], "question map");
  }

  for (let leftIndex = 0; leftIndex < input.branches.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < input.branches.length; rightIndex += 1) {
      const left = input.branches[leftIndex]!;
      const right = input.branches[rightIndex]!;
      const leftFingerprint = `${left.label} ${left.detail} ${left.distinguishingClaim}`;
      const rightFingerprint = `${right.label} ${right.detail} ${right.distinguishingClaim}`;
      if (normalized(leftFingerprint) === normalized(rightFingerprint)
        || tokenOverlap(left.distinguishingClaim, right.distinguishingClaim) >= 0.9) {
        reject("question map", "DUPLICATE_BRANCH_MEANING");
      }
    }
  }

  return mapQuestionOutputSchema.parse({
    stage: "question_mapped",
    source: input.source,
    questionNode: input.questionNode,
    branches: input.branches,
    learnerActionRequired: "choose_one_branch_or_add_their_own_before_any_world",
    authorityNotice:
      "STOP HERE. Present these source-anchored branches in plain language and ask the learner to choose, edit, reject, or add one. Do not start an activity until the learner explicitly chooses a branch in a later message. Then call configure_world for a matching checked-in world or design_learning_probe for every other branch. No branch may end as a capability notice.",
  });
}

export function bridgeConcepts(rawInput: unknown) {
  const input: BridgeConceptsInput = bridgeConceptsInputSchema.parse(rawInput);
  const sources = sourceMap(input.sourceDocuments, "concept bridge");
  if (input.leftConcept.id === input.rightConcept.id) reject("concept bridge", "CONCEPT_IDS_MUST_DIFFER");
  assertAnchors(input.leftConcept.sourceAnchors, sources, "concept bridge");
  assertAnchors(input.rightConcept.sourceAnchors, sources, "concept bridge");
  assertAnchors(input.sharedStructure.sourceAnchors, sources, "concept bridge");
  assertAnchors(input.breakPoint.sourceAnchors, sources, "concept bridge");

  const sharedKeys = new Set(input.sharedStructure.sourceAnchors.map(anchorKey));
  const coversLeft = input.leftConcept.sourceAnchors.some((anchor) => sharedKeys.has(anchorKey(anchor)));
  const coversRight = input.rightConcept.sourceAnchors.some((anchor) => sharedKeys.has(anchorKey(anchor)));
  if (!coversLeft || !coversRight) reject("concept bridge", "SHARED_STRUCTURE_LINEAGE_INCOMPLETE");

  const conceptAnchorKeys = new Set([
    ...input.leftConcept.sourceAnchors.map(anchorKey),
    ...input.rightConcept.sourceAnchors.map(anchorKey),
  ]);
  if (!input.breakPoint.sourceAnchors.some((anchor) => conceptAnchorKeys.has(anchorKey(anchor)))) {
    reject("concept bridge", "BREAK_POINT_LINEAGE_INVALID");
  }

  const expectedConceptIds = [input.leftConcept.id, input.rightConcept.id].sort();
  const suppliedConceptIds = [...input.discriminator.sourceConceptIds].sort();
  if (suppliedConceptIds[0] !== expectedConceptIds[0] || suppliedConceptIds[1] !== expectedConceptIds[1]) {
    reject("concept bridge", "DISCRIMINATOR_CONCEPT_LINEAGE_INVALID");
  }
  assertUnique(suppliedConceptIds, "concept bridge", "DISCRIMINATOR_CONCEPT_ID_DUPLICATE");
  assertNoModelVerdict([
    input.sharedStructure.statement,
    input.breakPoint.statement,
    input.discriminator.name,
    input.discriminator.changes,
    input.discriminator.measures,
    ...input.discriminator.separatingOutcomes,
  ], "concept bridge");

  return bridgeConceptsOutputSchema.parse({
    stage: "concepts_bridged",
    ...input,
    learnerActionRequired: "inspect_shared_structure_and_break_point",
    authorityNotice:
      "This is a bounded analogy proposal. The shared structure, the break point, and the separating observation remain visible together; none is a truth verdict.",
  });
}

function placeholderNode(id: string, status: "active" | "rejected", sequence: number): ConstellationNode {
  return {
    id,
    kind: "question",
    actor: "learner",
    label: id,
    detail: "Source-lineage placeholder supplied to the stateless deterministic world validator.",
    sourceAnchors: [],
    sourceNodeIds: [],
    createdSequence: sequence,
    revisedSequence: sequence,
    pinned: false,
    rejected: status === "rejected",
    editedBy: null,
  };
}

function constellationForNodes(input: ConfigureWorldInput): ConstellationState {
  const nodes = Object.fromEntries(
    input.knownNodes.map((node, index) => [node.id, placeholderNode(node.id, node.status, index + 1)]),
  );
  return {
    schemaVersion: CONSTELLATION_SCHEMA,
    sources: {},
    nodes,
    edges: {},
    worldRuns: {},
    operations: [],
  };
}

function equalField(left: unknown, right: unknown): boolean {
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((value, index) => Object.is(value, right[index]));
  }
  return Object.is(left, right);
}

function changedPatchFields(input: ConfigureWorldInput): string[] {
  const proposal = input.proposal;
  const base = proposal.adapterId === "pressure.v1"
    ? PRESSURE_BASE_PACK
    : proposal.adapterId === "mission.v1"
      ? MISSION_BASE_PACK
      : ORBIT_BASE_PACK;
  return Object.entries(proposal.patch)
    .filter(([field, value]) => !equalField(value, (base as unknown as Record<string, unknown>)[field]))
    .map(([field]) => field);
}

export function configureWorld(rawInput: unknown) {
  const input: ConfigureWorldInput = configureWorldInputSchema.parse(rawInput);
  assertUnique(input.knownNodes.map((node) => node.id), "world configuration", "KNOWN_NODE_ID_DUPLICATE");
  const knownNodes = new Map(input.knownNodes.map((node) => [node.id, node.status]));
  for (const nodeId of input.proposal.sourceNodeIds) {
    const status = knownNodes.get(nodeId);
    if (!status) reject("world configuration", "WORLD_SOURCE_NODE_UNKNOWN");
    if (status === "rejected") reject("world configuration", "WORLD_SOURCE_NODE_REJECTED");
  }
  assertNoModelVerdict([input.proposal.rationale], "world configuration");

  try {
    compileWorldProposal(input.proposal, constellationForNodes(input));
  } catch (error) {
    const message = error instanceof Error ? error.message : "WORLD_PROPOSAL_REJECTED";
    const code = message.split(":", 1)[0]?.replace(/[^A-Z0-9_]/g, "") || "WORLD_PROPOSAL_REJECTED";
    reject("world configuration", code);
  }

  const changedFields = changedPatchFields(input);
  if (changedFields.length === 0) reject("world configuration", "WORLD_PATCH_NO_MATERIAL_CHANGE");

  return configureWorldOutputSchema.parse({
    stage: "world_configuration_validated",
    accepted: true,
    proposal: input.proposal,
    changedFields,
    playLabel: "PLAY THIS",
    learnerActionRequired: "review_configuration_then_play_this_world",
    authorityNotice:
      "The deterministic validator accepted this allowlisted patch. It has not opened a world, run evidence, chosen thresholds, or judged the learner's idea.",
  });
}

export function runWorld(rawInput: unknown) {
  const input: RunWorldInput = runWorldInputSchema.parse(rawInput);
  assertUnique(input.knownNodes.map((node) => node.id), "world run", "KNOWN_NODE_ID_DUPLICATE");
  const knownNodes = new Map(input.knownNodes.map((node) => [node.id, node.status]));
  for (const nodeId of input.proposal.sourceNodeIds) {
    const status = knownNodes.get(nodeId);
    if (!status) reject("world run", "WORLD_SOURCE_NODE_UNKNOWN");
    if (status === "rejected") reject("world run", "WORLD_SOURCE_NODE_REJECTED");
  }
  assertNoModelVerdict([input.proposal.rationale], "world run");
  if (changedPatchFields(input).length === 0) reject("world run", "WORLD_PATCH_NO_MATERIAL_CHANGE");

  let result;
  try {
    const launch = compileWorldProposal(input.proposal, constellationForNodes(input));
    result = runCompiledWorld(launch);
  } catch (error) {
    const message = error instanceof Error ? error.message : "WORLD_RUN_REJECTED";
    const code = message.split(":", 1)[0]?.replace(/[^A-Z0-9_]/g, "") || "WORLD_RUN_REJECTED";
    reject("world run", code);
  }

  return runWorldOutputSchema.parse({
    stage: "world_run_completed",
    executed: true,
    ...result,
    learnerActionRequired: "inspect_measurements_then_vary_one_input_or_open_world",
    authorityNotice:
      "Deterministic code executed the bounded checked-in model. These are scoped model measurements, not a general truth verdict. The interactive URL opens the closest hands-on NOETHER world.",
  });
}

export function designLearningProbe(rawInput: unknown) {
  const input: DesignLearningProbeInput = designLearningProbeInputSchema.parse(rawInput);
  const sources = sourceMap(input.sourceDocuments, "learning probe");
  assertAnchors(input.selectedBranch.sourceAnchors, sources, "learning probe");
  assertUnique(input.selectedBranch.sourceNodeIds, "learning probe", "PROBE_BRANCH_SOURCE_NODE_DUPLICATE");
  assertUnique(input.probe.sourceNodeIds, "learning probe", "PROBE_SOURCE_NODE_DUPLICATE");
  if (!input.probe.sourceNodeIds.includes(input.selectedBranch.id)) {
    reject("learning probe", "PROBE_BRANCH_LINEAGE_MISSING");
  }
  assertUnique(input.probe.holdFixed.map(normalized), "learning probe", "PROBE_HELD_FIXED_DUPLICATE");
  const [left, right] = input.probe.separatingOutcomes;
  const leftFingerprint = `${left.label} ${left.observation} ${left.interpretation}`;
  const rightFingerprint = `${right.label} ${right.observation} ${right.interpretation}`;
  if (normalized(leftFingerprint) === normalized(rightFingerprint)
    || tokenOverlap(left.observation, right.observation) >= 0.9) {
    reject("learning probe", "PROBE_OUTCOMES_NOT_SEPARATING");
  }
  assertNoModelVerdict([
    input.selectedBranch.label,
    input.selectedBranch.detail,
    input.probe.title,
    input.probe.change,
    ...input.probe.holdFixed,
    input.probe.measure,
    ...input.probe.separatingOutcomes.flatMap((outcome) => [outcome.label, outcome.observation, outcome.interpretation]),
    ...input.probe.limits,
    input.probe.predictionPrompt,
    input.probe.reflectionPrompt,
  ], "learning probe");

  return designLearningProbeOutputSchema.parse({
    stage: "learning_probe_designed",
    accepted: true,
    ...input,
    playLabel: "PLAY THIS",
    learnerActionRequired: "commit_prediction_then_play_this_probe",
    authorityNotice:
      "Present the change, held-fixed conditions, measurement, both separating outcomes, and limits together. Ask for the learner's prediction before revealing or interpreting an outcome. End the response with the exact action label PLAY THIS.",
  });
}

function assertReferencedIds(
  supplied: readonly string[],
  known: ReadonlySet<string>,
  label: string,
  unknownCode: string,
): void {
  assertUnique(supplied, label, `${unknownCode}_DUPLICATE`);
  if (supplied.some((id) => !known.has(id))) reject(label, unknownCode);
}

export function challengeClaim(rawInput: unknown) {
  const input: ChallengeClaimInput = challengeClaimInputSchema.parse(rawInput);
  const sources = sourceMap(input.sourceDocuments, "claim challenge");
  assertAnchors(input.claim.sourceAnchors, sources, "claim challenge");
  for (const item of input.separation.source) assertAnchor(item.anchor, sources, "claim challenge");

  const sourceIds = input.separation.source.map((item) => item.id);
  const inferenceIds = input.separation.inference.map((item) => item.id);
  const speculationIds = input.separation.speculation.map((item) => item.id);
  assertUnique(
    [input.claim.id, ...sourceIds, ...inferenceIds, ...speculationIds],
    "claim challenge",
    "CHALLENGE_ARTIFACT_ID_DUPLICATE",
  );
  const sourceIdSet = new Set(sourceIds);
  for (const inference of input.separation.inference) {
    assertReferencedIds(inference.sourceItemIds, sourceIdSet, "claim challenge", "INFERENCE_SOURCE_UNKNOWN");
  }
  const inferenceIdSet = new Set(inferenceIds);
  for (const speculation of input.separation.speculation) {
    assertReferencedIds(speculation.inferenceIds, inferenceIdSet, "claim challenge", "SPECULATION_INFERENCE_UNKNOWN");
  }
  assertUnique(input.nextTest.sourceNodeIds, "claim challenge", "NEXT_TEST_SOURCE_NODE_ID_DUPLICATE");
  if (!input.nextTest.sourceNodeIds.includes(input.claim.id)) {
    reject("claim challenge", "NEXT_TEST_CLAIM_LINEAGE_MISSING");
  }
  assertNoModelVerdict([
    ...input.separation.inference.map((item) => item.statement),
    ...input.separation.speculation.map((item) => item.statement),
    input.nextTest.name,
    input.nextTest.changes,
    input.nextTest.measures,
    input.nextTest.discriminator,
  ], "claim challenge");

  return challengeClaimOutputSchema.parse({
    stage: "claim_challenged",
    ...input,
    learnerActionRequired: "inspect_separation_then_choose_next_test",
    authorityNotice:
      "Source, inference, and speculation are kept separate. The next test is a proposal for discrimination, not a declaration that the claim is true or false.",
  });
}

export function toToolError(error: unknown) {
  if (error instanceof CompanionValidationError) {
    return {
      isError: true as const,
      content: [{ type: "text" as const, text: error.message }],
      _meta: { validationCodes: error.codes },
    };
  }
  if (error instanceof z.ZodError) {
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
