import type { ConstellationEdge, ConstellationState, EdgeRelation } from "./contracts.ts";

export const MIRROR_SCHEMA = "noether.mirror.v1" as const;

export interface MirrorReconstructionNode {
  readonly id: string;
  readonly label: string;
}

export interface MirrorReconstructionEdge {
  readonly id: string;
  readonly fromNodeId: string;
  readonly toNodeId: string;
  readonly relation: EdgeRelation;
}

export interface MirrorReconstruction {
  readonly schemaVersion: typeof MIRROR_SCHEMA;
  readonly nodes: readonly MirrorReconstructionNode[];
  readonly edges: readonly MirrorReconstructionEdge[];
}

export interface MirrorExperiment {
  readonly sentence: string;
  readonly mode: "prepared_fixture" | "local_rule";
  readonly reconstruction: MirrorReconstruction;
  readonly disclosure: string;
}

export interface MirrorMergedGroup {
  readonly reconstructedNodeId: string;
  readonly originalNodeIds: readonly string[];
}

export interface MirrorDiff {
  readonly schemaVersion: typeof MIRROR_SCHEMA;
  readonly alignment: Readonly<Record<string, string | null>>;
  readonly preservedNodeIds: readonly string[];
  readonly missingNodeIds: readonly string[];
  readonly mergedGroups: readonly MirrorMergedGroup[];
  readonly preservedEdgeIds: readonly string[];
  readonly missingEdgeIds: readonly string[];
  readonly reversedEdgeIds: readonly string[];
  readonly collapsedEdgeIds: readonly string[];
  readonly inventedNodeIds: readonly string[];
  readonly inventedEdgeIds: readonly string[];
}

export type MirrorFindingKind = "missing" | "merged" | "reversed" | "invented_node" | "invented_edge";

export interface MirrorFinding {
  readonly id: string;
  readonly kind: MirrorFindingKind;
  readonly title: string;
  readonly detail: string;
  readonly originalNodeIds: readonly string[];
  readonly reconstructedNodeIds: readonly string[];
}

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "because", "but", "by", "can", "did", "do",
  "does", "for", "from", "had", "has", "have", "how", "i", "if", "in", "into", "is", "it",
  "may", "of", "on", "or", "our", "that", "the", "their", "then", "this", "to", "was", "were",
  "what", "when", "where", "which", "while", "why", "will", "with", "would", "your",
]);

function stem(token: string): string {
  if (token.length > 5 && token.endsWith("ing")) return token.slice(0, -3);
  if (token.length > 4 && token.endsWith("ed")) return token.slice(0, -2);
  if (token.length > 4 && token.endsWith("es")) return token.slice(0, -2);
  if (token.length > 3 && token.endsWith("s")) return token.slice(0, -1);
  return token;
}

export function mirrorTokens(text: string): readonly string[] {
  return [...new Set(text
    .normalize("NFKD")
    .toLocaleLowerCase("en-US")
    .replace(/[^a-z0-9]+/gu, " ")
    .trim()
    .split(/\s+/u)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token))
    .map(stem))];
}

function lexicalSimilarity(left: string, right: string): number {
  const leftTokens = mirrorTokens(left);
  const rightTokens = mirrorTokens(right);
  if (leftTokens.length === 0 || rightTokens.length === 0) return 0;
  const rightSet = new Set(rightTokens);
  const intersection = leftTokens.filter((token) => rightSet.has(token)).length;
  return 2 * intersection / (leftTokens.length + rightTokens.length);
}

function activeNodeEntries(state: ConstellationState) {
  return Object.values(state.nodes)
    .filter((node) => !node.rejected)
    .sort((left, right) => left.createdSequence - right.createdSequence || left.id.localeCompare(right.id));
}

function activeEdgeEntries(state: ConstellationState): readonly ConstellationEdge[] {
  const activeIds = new Set(activeNodeEntries(state).map((node) => node.id));
  return Object.values(state.edges)
    .filter((edge) => activeIds.has(edge.fromNodeId) && activeIds.has(edge.toNodeId))
    .sort((left, right) => left.createdSequence - right.createdSequence || left.id.localeCompare(right.id));
}

function cleanClause(text: string): string {
  return text
    .replace(/^\s*(?:question|possibilities?|kept|answer)\s*:\s*/iu, "")
    .replace(/\s+/gu, " ")
    .replace(/^[\s—–-]+|[\s—–-]+$/gu, "")
    .trim();
}

export function compressConstellationLocally(state: ConstellationState): string {
  const nodes = activeNodeEntries(state);
  if (nodes.length === 0) throw new Error("MIRROR_GRAPH_EMPTY");
  const root = nodes.find((node) => node.id === "question-root") ?? nodes[0]!;
  const branches = nodes
    .filter((node) => node.id !== root.id)
    .sort((left, right) => Number(right.pinned) - Number(left.pinned) || left.createdSequence - right.createdSequence)
    .slice(0, 3);
  const rootText = root.label.replace(/[.?!]+$/gu, "");
  const branchText = branches.map((node) => node.label.replace(/[.?!]+$/gu, ""));
  const sentence = branchText.length > 0
    ? `${rootText}; the kept possibilities are ${branchText.join("; ")}.`
    : `${rootText}.`;
  if (sentence.length <= 480) return sentence;
  return `${sentence.slice(0, 479).replace(/[\s;,:-]+$/u, "")}.`;
}

export function reconstructSentenceLocally(sentence: string): MirrorReconstruction {
  const clauses = sentence
    .split(/\s*(?:[;,:]|\bbecause\b|\bwhile\b|\bbut\b|\band\b)\s*/iu)
    .map(cleanClause)
    .filter((clause) => mirrorTokens(clause).length > 0)
    .slice(0, 10);
  if (clauses.length === 0) throw new Error("MIRROR_SENTENCE_EMPTY");
  const nodes = clauses.map((label, index) => ({ id: `reconstructed-${index + 1}`, label }));
  const edges = nodes.slice(1).map((node, index) => ({
    id: `reconstructed-edge-${index + 1}`,
    fromNodeId: nodes[index]!.id,
    toNodeId: node.id,
    relation: "suggests" as const,
  }));
  return { schemaVersion: MIRROR_SCHEMA, nodes, edges };
}

function isBottleFixture(state: ConstellationState): boolean {
  const question = state.nodes["question-root"]?.label.toLocaleLowerCase("en-US") ?? "";
  return question.includes("sealed bottle") && question.includes("mountain-to-coast");
}

function preparedBottleExperiment(): MirrorExperiment {
  const reconstruction: MirrorReconstruction = {
    schemaVersion: MIRROR_SCHEMA,
    nodes: [
      { id: "reconstructed-bottle", label: "sealed bottle changed shape" },
      { id: "reconstructed-pressure", label: "outside pressure rose" },
      { id: "reconstructed-drive", label: "drive down" },
      { id: "reconstructed-heat", label: "heat caused the collapse" },
    ],
    edges: [
      { id: "reconstructed-pressure-bottle", fromNodeId: "reconstructed-pressure", toNodeId: "reconstructed-bottle", relation: "causes" },
      { id: "reconstructed-drive-pressure", fromNodeId: "reconstructed-drive", toNodeId: "reconstructed-pressure", relation: "causes" },
      { id: "reconstructed-heat-bottle", fromNodeId: "reconstructed-heat", toNodeId: "reconstructed-bottle", relation: "causes" },
    ],
  };
  return {
    sentence: "The sealed bottle changed shape because outside pressure rose on the drive down.",
    mode: "prepared_fixture",
    reconstruction,
    disclosure: "Prepared two-pass teaching fixture—not a live model call. The diff below is computed now.",
  };
}

export function prepareMirrorExperiment(state: ConstellationState): MirrorExperiment {
  if (isBottleFixture(state)) return preparedBottleExperiment();
  const sentence = compressConstellationLocally(state);
  return {
    sentence,
    mode: "local_rule",
    reconstruction: reconstructSentenceLocally(sentence),
    disclosure: "Transparent local compression and reconstruction rules—not AI. Live GPT-5.6 passes run inside ChatGPT.",
  };
}

export function computeMirrorDiff(
  state: ConstellationState,
  reconstruction: MirrorReconstruction,
): MirrorDiff {
  if (reconstruction.schemaVersion !== MIRROR_SCHEMA) throw new Error("MIRROR_SCHEMA_UNSUPPORTED");
  const originalNodes = activeNodeEntries(state);
  const originalEdges = activeEdgeEntries(state);
  const reconstructedNodeIds = new Set(reconstruction.nodes.map((node) => node.id));
  if (reconstructedNodeIds.size !== reconstruction.nodes.length) throw new Error("MIRROR_NODE_ID_DUPLICATE");
  const reconstructedEdgeIds = new Set(reconstruction.edges.map((edge) => edge.id));
  if (reconstructedEdgeIds.size !== reconstruction.edges.length) throw new Error("MIRROR_EDGE_ID_DUPLICATE");
  for (const edge of reconstruction.edges) {
    if (!reconstructedNodeIds.has(edge.fromNodeId) || !reconstructedNodeIds.has(edge.toNodeId)) {
      throw new Error("MIRROR_EDGE_NODE_UNKNOWN");
    }
  }

  const alignment: Record<string, string | null> = {};
  for (const original of originalNodes) {
    let best: MirrorReconstructionNode | null = null;
    let bestScore = 0;
    for (const reconstructed of reconstruction.nodes) {
      const score = lexicalSimilarity(original.label, reconstructed.label);
      if (score > bestScore || (score === bestScore && best && reconstructed.id.localeCompare(best.id) < 0)) {
        best = reconstructed;
        bestScore = score;
      }
    }
    alignment[original.id] = best && bestScore >= .34 ? best.id : null;
  }

  const reverseAlignment = new Map<string, string[]>();
  for (const [originalId, reconstructedId] of Object.entries(alignment)) {
    if (!reconstructedId) continue;
    const list = reverseAlignment.get(reconstructedId) ?? [];
    list.push(originalId);
    reverseAlignment.set(reconstructedId, list);
  }
  const mergedGroups = [...reverseAlignment.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([reconstructedNodeId, originalNodeIds]) => ({ reconstructedNodeId, originalNodeIds: [...originalNodeIds].sort() }))
    .sort((left, right) => left.reconstructedNodeId.localeCompare(right.reconstructedNodeId));
  const mergedOriginalIds = new Set(mergedGroups.flatMap((group) => group.originalNodeIds));
  const preservedNodeIds = originalNodes
    .filter((node) => alignment[node.id] && !mergedOriginalIds.has(node.id))
    .map((node) => node.id);
  const missingNodeIds = originalNodes.filter((node) => !alignment[node.id]).map((node) => node.id);
  const inventedNodeIds = reconstruction.nodes
    .filter((node) => !reverseAlignment.has(node.id))
    .map((node) => node.id);

  const reconstructedDirections = new Map<string, string[]>();
  for (const edge of reconstruction.edges) {
    const key = `${edge.fromNodeId}→${edge.toNodeId}`;
    reconstructedDirections.set(key, [...(reconstructedDirections.get(key) ?? []), edge.id]);
  }
  const preservedEdgeIds: string[] = [];
  const missingEdgeIds: string[] = [];
  const reversedEdgeIds: string[] = [];
  const collapsedEdgeIds: string[] = [];
  const explainedReconstructedEdgeIds = new Set<string>();
  for (const edge of originalEdges) {
    const from = alignment[edge.fromNodeId];
    const to = alignment[edge.toNodeId];
    if (!from || !to) {
      missingEdgeIds.push(edge.id);
      continue;
    }
    if (from === to) {
      collapsedEdgeIds.push(edge.id);
      continue;
    }
    const direct = reconstructedDirections.get(`${from}→${to}`);
    const reverse = reconstructedDirections.get(`${to}→${from}`);
    if (direct?.length) {
      preservedEdgeIds.push(edge.id);
      direct.forEach((id) => explainedReconstructedEdgeIds.add(id));
    } else if (reverse?.length) {
      reversedEdgeIds.push(edge.id);
      reverse.forEach((id) => explainedReconstructedEdgeIds.add(id));
    } else {
      missingEdgeIds.push(edge.id);
    }
  }
  const inventedEdgeIds = reconstruction.edges
    .filter((edge) => !explainedReconstructedEdgeIds.has(edge.id))
    .map((edge) => edge.id);

  return {
    schemaVersion: MIRROR_SCHEMA,
    alignment: Object.freeze({ ...alignment }),
    preservedNodeIds,
    missingNodeIds,
    mergedGroups,
    preservedEdgeIds,
    missingEdgeIds,
    reversedEdgeIds,
    collapsedEdgeIds,
    inventedNodeIds,
    inventedEdgeIds,
  };
}

function edgeLabel(edge: ConstellationEdge, state: ConstellationState): string {
  return `${state.nodes[edge.fromNodeId]?.label ?? edge.fromNodeId} → ${state.nodes[edge.toNodeId]?.label ?? edge.toNodeId}`;
}

export function mirrorFindings(
  state: ConstellationState,
  reconstruction: MirrorReconstruction,
  diff: MirrorDiff,
): readonly MirrorFinding[] {
  const reconstructionById = new Map(reconstruction.nodes.map((node) => [node.id, node]));
  const originalEdges = new Map(Object.values(state.edges).map((edge) => [edge.id, edge]));
  const reconstructedEdges = new Map(reconstruction.edges.map((edge) => [edge.id, edge]));
  const findings: MirrorFinding[] = [];
  for (const nodeId of diff.missingNodeIds) {
    findings.push({
      id: `missing:${nodeId}`,
      kind: "missing",
      title: `Missing: ${state.nodes[nodeId]?.label ?? nodeId}`,
      detail: "No reconstructed node crossed the lexical match threshold.",
      originalNodeIds: [nodeId],
      reconstructedNodeIds: [],
    });
  }
  for (const group of diff.mergedGroups) {
    findings.push({
      id: `merged:${group.reconstructedNodeId}`,
      kind: "merged",
      title: `${group.originalNodeIds.length} ideas merged into “${reconstructionById.get(group.reconstructedNodeId)?.label ?? group.reconstructedNodeId}”`,
      detail: group.originalNodeIds.map((id) => state.nodes[id]?.label ?? id).join(" · "),
      originalNodeIds: group.originalNodeIds,
      reconstructedNodeIds: [group.reconstructedNodeId],
    });
  }
  for (const edgeId of diff.reversedEdgeIds) {
    const edge = originalEdges.get(edgeId);
    findings.push({
      id: `reversed:${edgeId}`,
      kind: "reversed",
      title: "A relationship came back backwards",
      detail: edge ? edgeLabel(edge, state) : edgeId,
      originalNodeIds: edge ? [edge.fromNodeId, edge.toNodeId] : [],
      reconstructedNodeIds: edge ? [diff.alignment[edge.fromNodeId], diff.alignment[edge.toNodeId]].filter((id): id is string => Boolean(id)) : [],
    });
  }
  for (const edgeId of diff.missingEdgeIds) {
    const edge = originalEdges.get(edgeId);
    findings.push({
      id: `missing-edge:${edgeId}`,
      kind: "missing",
      title: "A relationship disappeared",
      detail: edge ? edgeLabel(edge, state) : edgeId,
      originalNodeIds: edge ? [edge.fromNodeId, edge.toNodeId] : [],
      reconstructedNodeIds: edge
        ? [diff.alignment[edge.fromNodeId], diff.alignment[edge.toNodeId]].filter((id): id is string => Boolean(id))
        : [],
    });
  }
  for (const nodeId of diff.inventedNodeIds) {
    findings.push({
      id: `invented-node:${nodeId}`,
      kind: "invented_node",
      title: `Invented: ${reconstructionById.get(nodeId)?.label ?? nodeId}`,
      detail: "This reconstructed node had no lexical alignment to the original map.",
      originalNodeIds: [],
      reconstructedNodeIds: [nodeId],
    });
  }
  for (const edgeId of diff.inventedEdgeIds) {
    const edge = reconstructedEdges.get(edgeId);
    findings.push({
      id: `invented-edge:${edgeId}`,
      kind: "invented_edge",
      title: "A new relationship appeared",
      detail: edge
        ? `${reconstructionById.get(edge.fromNodeId)?.label ?? edge.fromNodeId} → ${reconstructionById.get(edge.toNodeId)?.label ?? edge.toNodeId}`
        : edgeId,
      originalNodeIds: [],
      reconstructedNodeIds: edge ? [edge.fromNodeId, edge.toNodeId] : [],
    });
  }
  return findings;
}
