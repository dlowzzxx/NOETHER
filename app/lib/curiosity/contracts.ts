import { z } from "zod";

export const CONSTELLATION_SCHEMA = "noether.constellation.v2" as const;
export const WORLD_PROPOSAL_SCHEMA = "noether.world-proposal.v1" as const;
export const MAX_CONSTELLATION_NODES = 50;

export const NODE_KINDS = [
  "question",
  "observation",
  "possible_mechanism",
  "assumption",
  "analogy",
  "open_question",
  "contradiction",
  "testable_consequence",
  "measurement",
] as const;

export type NodeKind = (typeof NODE_KINDS)[number];
export type ConstellationActor = "learner" | "gpt" | "engine" | "source";
export type EdgeRelation = "suggests" | "causes" | "contradicts" | "analogous_to" | "tests" | "measures";

export interface SourceDocument {
  readonly id: string;
  readonly text: string;
  readonly actor: "learner" | "source";
}

export interface SourceAnchor {
  readonly sourceId: string;
  readonly quote: string;
  readonly start: number;
  readonly end: number;
}

export interface ConstellationNodeInput {
  readonly id: string;
  readonly kind: NodeKind;
  readonly actor: ConstellationActor;
  readonly label: string;
  readonly detail: string;
  readonly sourceAnchors: readonly SourceAnchor[];
  readonly sourceNodeIds: readonly string[];
}

export interface ConstellationNode extends ConstellationNodeInput {
  readonly createdSequence: number;
  readonly revisedSequence: number;
  readonly pinned: boolean;
  readonly rejected: boolean;
  readonly editedBy: ConstellationActor | null;
}

export interface ConstellationEdge {
  readonly id: string;
  readonly fromNodeId: string;
  readonly toNodeId: string;
  readonly relation: EdgeRelation;
  readonly actor: ConstellationActor;
  readonly createdSequence: number;
}

export type AdapterId = "pressure.v1" | "mission.v1" | "orbit.v1";

export interface PressurePatch {
  readonly altitudeM?: number;
  readonly ambientPressurePa?: number;
  readonly gasTemperatureK?: number;
  readonly startingVolumeL?: number;
  readonly sealed?: boolean;
}

export interface MissionPatch {
  readonly ignitionOffsetMinutes?: number;
  readonly deltaVBranchMps?: number;
}

export interface OrbitPatch {
  readonly mu?: number;
  readonly centralMassKg?: number;
  readonly initialPosition?: readonly [number, number];
  readonly initialVelocity?: readonly [number, number];
  readonly validDomain?: "exterior_orbit";
}

export type WorldProposal =
  | {
      readonly schemaVersion: typeof WORLD_PROPOSAL_SCHEMA;
      readonly adapterId: "pressure.v1";
      readonly basePackId: "bottle-mountain-drive.v1";
      readonly patch: PressurePatch;
      readonly sourceNodeIds: readonly string[];
      readonly rationale: string;
    }
  | {
      readonly schemaVersion: typeof WORLD_PROPOSAL_SCHEMA;
      readonly adapterId: "mission.v1";
      readonly basePackId: "artemis-free-return.v1";
      readonly patch: MissionPatch;
      readonly sourceNodeIds: readonly string[];
      readonly rationale: string;
    }
  | {
      readonly schemaVersion: typeof WORLD_PROPOSAL_SCHEMA;
      readonly adapterId: "orbit.v1";
      readonly basePackId: "kepler-launch.v1";
      readonly patch: OrbitPatch;
      readonly sourceNodeIds: readonly string[];
      readonly rationale: string;
    };

interface OperationBase {
  readonly schemaVersion: typeof CONSTELLATION_SCHEMA;
  readonly operationId: string;
  readonly sequence: number;
  readonly actor: ConstellationActor;
}

export type ConstellationOperation =
  | (OperationBase & { readonly type: "capture_source"; readonly source: SourceDocument })
  | (OperationBase & { readonly type: "create"; readonly node: ConstellationNodeInput })
  | (OperationBase & {
      readonly type: "edit";
      readonly nodeId: string;
      readonly label: string;
      readonly detail: string;
    })
  | (OperationBase & { readonly type: "pin"; readonly nodeId: string })
  | (OperationBase & { readonly type: "reject"; readonly nodeId: string })
  | (OperationBase & {
      readonly type: "connect";
      readonly edge: Omit<ConstellationEdge, "actor" | "createdSequence">;
    })
  | (OperationBase & {
      readonly type: "open_world";
      readonly runId: string;
      readonly sourceNodeId: string;
      readonly proposal: WorldProposal;
    })
  | (OperationBase & {
      readonly type: "record_result";
      readonly runId: string;
      readonly sourceNodeIds: readonly string[];
      readonly node: ConstellationNodeInput;
    });

export interface WorldRunRecord {
  readonly runId: string;
  readonly sourceNodeId: string;
  readonly proposal: WorldProposal;
  readonly openedSequence: number;
  readonly resultNodeId: string | null;
}

export interface ConstellationState {
  readonly schemaVersion: typeof CONSTELLATION_SCHEMA;
  readonly sources: Readonly<Record<string, SourceDocument>>;
  readonly nodes: Readonly<Record<string, ConstellationNode>>;
  readonly edges: Readonly<Record<string, ConstellationEdge>>;
  readonly worldRuns: Readonly<Record<string, WorldRunRecord>>;
  readonly operations: readonly ConstellationOperation[];
}

const stableId = z.string().min(1).max(80).regex(/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/);
const boundedText = (maximum: number) => z.string().trim().min(1).max(maximum);
const finite = z.number().finite();

const pressurePatchSchema = z.object({
  altitudeM: finite.min(-500).max(9_000).optional(),
  ambientPressurePa: finite.min(30_000).max(110_000).optional(),
  gasTemperatureK: finite.min(220).max(380).optional(),
  startingVolumeL: finite.min(0.1).max(5).optional(),
  sealed: z.boolean().optional(),
}).strict().refine((patch) => Object.keys(patch).length > 0, "EMPTY_PATCH");

const missionPatchSchema = z.object({
  ignitionOffsetMinutes: finite.min(0).max(180).optional(),
  deltaVBranchMps: finite.min(-5).max(5).optional(),
}).strict().refine((patch) => Object.keys(patch).length > 0, "EMPTY_PATCH");

const vector2Schema = z.tuple([finite.min(-10).max(10), finite.min(-10).max(10)]);
const orbitPatchSchema = z.object({
  mu: finite.min(0.8).max(1.2).optional(),
  centralMassKg: finite.min(1e20).max(2e31).optional(),
  initialPosition: vector2Schema.optional(),
  initialVelocity: vector2Schema.optional(),
  validDomain: z.literal("exterior_orbit").optional(),
}).strict().refine((patch) => Object.keys(patch).length > 0, "EMPTY_PATCH");

const proposalBase = {
  schemaVersion: z.literal(WORLD_PROPOSAL_SCHEMA),
  sourceNodeIds: z.array(stableId).min(1).max(8),
  rationale: boundedText(280),
};

export const WorldProposalSchema = z.discriminatedUnion("adapterId", [
  z.object({
    ...proposalBase,
    adapterId: z.literal("pressure.v1"),
    basePackId: z.literal("bottle-mountain-drive.v1"),
    patch: pressurePatchSchema,
  }).strict(),
  z.object({
    ...proposalBase,
    adapterId: z.literal("mission.v1"),
    basePackId: z.literal("artemis-free-return.v1"),
    patch: missionPatchSchema,
  }).strict(),
  z.object({
    ...proposalBase,
    adapterId: z.literal("orbit.v1"),
    basePackId: z.literal("kepler-launch.v1"),
    patch: orbitPatchSchema,
  }).strict(),
]);

function immutable<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) immutable(child);
  }
  return value;
}

function assertText(value: string, name: string, maximum: number): void {
  if (!value.trim() || value.length > maximum) throw new Error(`${name}_INVALID`);
}

function assertStableId(value: string, name: string): void {
  if (!stableId.safeParse(value).success) throw new Error(`${name}_INVALID`);
}

function assertUnique(values: readonly string[], name: string): void {
  if (new Set(values).size !== values.length) throw new Error(`${name}_DUPLICATE`);
}

function assertAnchors(node: ConstellationNodeInput, state: ConstellationState): void {
  for (const anchor of node.sourceAnchors) {
    const source = state.sources[anchor.sourceId];
    if (!source) throw new Error("SOURCE_ANCHOR_UNKNOWN");
    if (anchor.start < 0 || anchor.end <= anchor.start || anchor.end > source.text.length) {
      throw new Error("SOURCE_ANCHOR_RANGE_INVALID");
    }
    if (source.text.slice(anchor.start, anchor.end) !== anchor.quote) {
      throw new Error("SOURCE_ANCHOR_QUOTE_MISMATCH");
    }
  }
}

function assertNodeInput(node: ConstellationNodeInput, state: ConstellationState): void {
  assertStableId(node.id, "NODE_ID");
  if (!NODE_KINDS.includes(node.kind)) throw new Error("NODE_KIND_INVALID");
  assertText(node.label, "NODE_LABEL", 120);
  assertText(node.detail, "NODE_DETAIL", 420);
  assertUnique(node.sourceNodeIds, "SOURCE_NODE_IDS");
  for (const nodeId of node.sourceNodeIds) {
    if (!state.nodes[nodeId]) throw new Error("SOURCE_NODE_UNKNOWN");
  }
  assertAnchors(node, state);
  if (node.actor === "learner" && node.sourceAnchors.length === 0) {
    throw new Error("LEARNER_NODE_REQUIRES_EXACT_SOURCE");
  }
  if (node.kind === "measurement" && node.actor !== "engine") {
    throw new Error("MEASUREMENT_AUTHORITY_INVALID");
  }
}

export function createConstellation(sources: readonly SourceDocument[]): ConstellationState {
  const sourceMap: Record<string, SourceDocument> = {};
  for (const source of sources) {
    assertStableId(source.id, "SOURCE_ID");
    assertText(source.text, "SOURCE_TEXT", 2_000);
    if (sourceMap[source.id]) throw new Error("SOURCE_ID_DUPLICATE");
    sourceMap[source.id] = immutable(structuredClone(source));
  }
  return immutable({
    schemaVersion: CONSTELLATION_SCHEMA,
    sources: sourceMap,
    nodes: {},
    edges: {},
    worldRuns: {},
    operations: [],
  });
}

export function validateWorldProposal(value: unknown): WorldProposal {
  const parsed = WorldProposalSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error(`WORLD_PROPOSAL_INVALID:${parsed.error.issues.map((issue) => issue.message).join("|")}`);
  }
  const proposal = parsed.data as WorldProposal;
  assertUnique(proposal.sourceNodeIds, "SOURCE_NODE_IDS");
  return immutable(structuredClone(proposal));
}

function copyState(state: ConstellationState): {
  sources: Record<string, SourceDocument>;
  nodes: Record<string, ConstellationNode>;
  edges: Record<string, ConstellationEdge>;
  worldRuns: Record<string, WorldRunRecord>;
  operations: ConstellationOperation[];
} {
  return {
    sources: structuredClone(state.sources) as Record<string, SourceDocument>,
    nodes: structuredClone(state.nodes) as Record<string, ConstellationNode>,
    edges: structuredClone(state.edges) as Record<string, ConstellationEdge>,
    worldRuns: structuredClone(state.worldRuns) as Record<string, WorldRunRecord>,
    operations: structuredClone(state.operations) as ConstellationOperation[],
  };
}

export function applyConstellationOperation(
  state: ConstellationState,
  operation: ConstellationOperation,
): ConstellationState {
  if (operation.schemaVersion !== CONSTELLATION_SCHEMA) throw new Error("OPERATION_SCHEMA_UNSUPPORTED");
  assertStableId(operation.operationId, "OPERATION_ID");
  if (operation.sequence !== state.operations.length + 1) throw new Error("OPERATION_SEQUENCE_INVALID");
  if (state.operations.some((item) => item.operationId === operation.operationId)) {
    throw new Error("OPERATION_ID_DUPLICATE");
  }

  const next = copyState(state);
  if (operation.type === "capture_source") {
    assertStableId(operation.source.id, "SOURCE_ID");
    assertText(operation.source.text, "SOURCE_TEXT", 2_000);
    if (next.sources[operation.source.id]) throw new Error("SOURCE_ID_DUPLICATE");
    if (operation.actor !== operation.source.actor) throw new Error("SOURCE_ACTOR_MISMATCH");
    next.sources[operation.source.id] = structuredClone(operation.source);
  } else if (operation.type === "create") {
    if (Object.keys(next.nodes).length >= MAX_CONSTELLATION_NODES) throw new Error("NODE_LIMIT_REACHED");
    if (next.nodes[operation.node.id]) throw new Error("NODE_ID_DUPLICATE");
    assertNodeInput(operation.node, state);
    if (operation.actor !== operation.node.actor) throw new Error("NODE_ACTOR_MISMATCH");
    next.nodes[operation.node.id] = {
      ...structuredClone(operation.node),
      createdSequence: operation.sequence,
      revisedSequence: operation.sequence,
      pinned: false,
      rejected: false,
      editedBy: null,
    };
  } else if (operation.type === "edit") {
    const node = next.nodes[operation.nodeId];
    if (!node) throw new Error("NODE_UNKNOWN");
    if (node.rejected) throw new Error("REJECTED_NODE_IMMUTABLE");
    if (operation.actor !== "learner" && operation.actor !== node.actor) throw new Error("EDIT_AUTHORITY_INVALID");
    assertText(operation.label, "NODE_LABEL", 120);
    assertText(operation.detail, "NODE_DETAIL", 420);
    next.nodes[operation.nodeId] = {
      ...node,
      label: operation.label,
      detail: operation.detail,
      revisedSequence: operation.sequence,
      editedBy: operation.actor,
    };
  } else if (operation.type === "pin" || operation.type === "reject") {
    const node = next.nodes[operation.nodeId];
    if (!node) throw new Error("NODE_UNKNOWN");
    if (operation.actor !== "learner") throw new Error("NODE_DISPOSITION_AUTHORITY_INVALID");
    next.nodes[operation.nodeId] = operation.type === "pin"
      ? { ...node, pinned: true, revisedSequence: operation.sequence }
      : { ...node, rejected: true, pinned: false, revisedSequence: operation.sequence };
  } else if (operation.type === "connect") {
    const { edge } = operation;
    assertStableId(edge.id, "EDGE_ID");
    if (next.edges[edge.id]) throw new Error("EDGE_ID_DUPLICATE");
    if (!next.nodes[edge.fromNodeId] || !next.nodes[edge.toNodeId]) throw new Error("EDGE_NODE_UNKNOWN");
    if (edge.fromNodeId === edge.toNodeId) throw new Error("EDGE_SELF_LINK_INVALID");
    next.edges[edge.id] = { ...edge, actor: operation.actor, createdSequence: operation.sequence };
  } else if (operation.type === "open_world") {
    if (next.worldRuns[operation.runId]) throw new Error("WORLD_RUN_ID_DUPLICATE");
    const sourceNode = next.nodes[operation.sourceNodeId];
    if (!sourceNode || sourceNode.rejected) throw new Error("WORLD_SOURCE_NODE_INVALID");
    const proposal = validateWorldProposal(operation.proposal);
    if (!proposal.sourceNodeIds.includes(operation.sourceNodeId)) throw new Error("WORLD_SOURCE_LINEAGE_MISSING");
    for (const nodeId of proposal.sourceNodeIds) {
      if (!next.nodes[nodeId] || next.nodes[nodeId]!.rejected) throw new Error("WORLD_SOURCE_NODE_INVALID");
    }
    next.worldRuns[operation.runId] = {
      runId: operation.runId,
      sourceNodeId: operation.sourceNodeId,
      proposal,
      openedSequence: operation.sequence,
      resultNodeId: null,
    };
  } else {
    const run = next.worldRuns[operation.runId];
    if (!run || run.resultNodeId) throw new Error("WORLD_RUN_RESULT_INVALID");
    if (Object.keys(next.nodes).length >= MAX_CONSTELLATION_NODES) throw new Error("NODE_LIMIT_REACHED");
    if (next.nodes[operation.node.id]) throw new Error("NODE_ID_DUPLICATE");
    if (operation.actor !== "engine" || operation.node.actor !== "engine" || operation.node.kind !== "measurement") {
      throw new Error("RESULT_AUTHORITY_INVALID");
    }
    assertUnique(operation.sourceNodeIds, "RESULT_SOURCE_NODE_IDS");
    if (operation.sourceNodeIds.length !== run.proposal.sourceNodeIds.length
      || operation.sourceNodeIds.some((id) => !run.proposal.sourceNodeIds.includes(id))) {
      throw new Error("RESULT_LINEAGE_MISMATCH");
    }
    if (operation.node.sourceNodeIds.length !== operation.sourceNodeIds.length
      || operation.node.sourceNodeIds.some((id) => !operation.sourceNodeIds.includes(id))) {
      throw new Error("RESULT_NODE_LINEAGE_MISMATCH");
    }
    assertNodeInput(operation.node, state);
    next.nodes[operation.node.id] = {
      ...structuredClone(operation.node),
      createdSequence: operation.sequence,
      revisedSequence: operation.sequence,
      pinned: false,
      rejected: false,
      editedBy: null,
    };
    next.worldRuns[operation.runId] = { ...run, resultNodeId: operation.node.id };
  }

  next.operations.push(structuredClone(operation));
  return immutable({ schemaVersion: CONSTELLATION_SCHEMA, ...next });
}
