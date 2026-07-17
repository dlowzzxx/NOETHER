import assert from "node:assert/strict";
import test from "node:test";

import {
  CONSTELLATION_SCHEMA,
  MIRROR_SCHEMA,
  applyConstellationOperation,
  compressConstellationLocally,
  computeMirrorDiff,
  createConstellation,
  mirrorFindings,
  mirrorTokens,
  prepareMirrorExperiment,
  reconstructSentenceLocally,
  type ConstellationNodeInput,
  type ConstellationState,
} from "../lib/curiosity/index.ts";

function addNode(state: ConstellationState, node: ConstellationNodeInput): ConstellationState {
  return applyConstellationOperation(state, {
    schemaVersion: CONSTELLATION_SCHEMA,
    operationId: `operation-${state.operations.length + 1}`,
    sequence: state.operations.length + 1,
    actor: node.actor,
    type: "create",
    node,
  });
}

function connect(state: ConstellationState, id: string, fromNodeId: string, toNodeId: string): ConstellationState {
  return applyConstellationOperation(state, {
    schemaVersion: CONSTELLATION_SCHEMA,
    operationId: `operation-${state.operations.length + 1}`,
    sequence: state.operations.length + 1,
    actor: "gpt",
    type: "connect",
    edge: { id, fromNodeId, toNodeId, relation: "suggests" },
  });
}

function bottleGraph(): ConstellationState {
  const question = "Why can a sealed bottle change shape after a mountain-to-coast drive?";
  let state = createConstellation([{ id: "learner-question", text: question, actor: "learner" }]);
  state = addNode(state, {
    id: "question-root",
    kind: "question",
    actor: "learner",
    label: question,
    detail: "The exact learner question.",
    sourceAnchors: [{ sourceId: "learner-question", quote: question, start: 0, end: question.length }],
    sourceNodeIds: [],
  });
  for (const [id, label] of [
    ["pressure-branch", "Outside air pressure increased on the way down."],
    ["temperature-branch", "The gas inside may have changed temperature."],
    ["wall-branch", "The bottle walls respond to a pressure difference."],
    ["sealed-assumption", "The bottle stayed sealed."],
  ] as const) {
    state = addNode(state, {
      id,
      kind: id === "sealed-assumption" ? "assumption" : "possible_mechanism",
      actor: "gpt",
      label,
      detail: `${label} Prepared branch.`,
      sourceAnchors: [],
      sourceNodeIds: ["question-root"],
    });
  }
  state = connect(state, "edge-root-pressure", "question-root", "pressure-branch");
  state = connect(state, "edge-root-temperature", "question-root", "temperature-branch");
  state = connect(state, "edge-root-wall", "question-root", "wall-branch");
  state = connect(state, "edge-sealed-pressure", "sealed-assumption", "pressure-branch");
  return state;
}

test("prepared bottle Mirror computes loss, merge, reversal, and invention now", () => {
  const state = bottleGraph();
  const experiment = prepareMirrorExperiment(state);
  assert.equal(experiment.mode, "prepared_fixture");
  assert.match(experiment.disclosure, /not a live model call/i);
  assert.equal(experiment.reconstruction.schemaVersion, MIRROR_SCHEMA);

  const diff = computeMirrorDiff(state, experiment.reconstruction);
  assert.ok(diff.missingNodeIds.includes("temperature-branch"));
  assert.ok(diff.missingNodeIds.includes("wall-branch"));
  assert.ok(diff.mergedGroups.some((group) => (
    group.originalNodeIds.includes("question-root")
    && group.originalNodeIds.includes("sealed-assumption")
  )));
  assert.ok(diff.reversedEdgeIds.includes("edge-root-pressure"));
  assert.ok(diff.reversedEdgeIds.includes("edge-sealed-pressure"));
  assert.deepEqual([...diff.inventedNodeIds].sort(), ["reconstructed-drive", "reconstructed-heat"]);
  assert.ok(diff.inventedEdgeIds.includes("reconstructed-heat-bottle"));

  const findings = mirrorFindings(state, experiment.reconstruction, diff);
  assert.ok(findings.some((finding) => finding.kind === "missing"));
  assert.ok(findings.some((finding) => finding.kind === "merged"));
  assert.ok(findings.some((finding) => finding.kind === "reversed"));
  assert.ok(findings.some((finding) => finding.kind === "invented_node"));
  assert.ok(findings.some((finding) => finding.kind === "invented_edge"));
});

test("arbitrary graphs use disclosed local rules and an editable one-sentence boundary", () => {
  const question = "Could a faster moon still feel the same gravity?";
  let state = createConstellation([{ id: "learner-question", text: question, actor: "learner" }]);
  state = addNode(state, {
    id: "question-root",
    kind: "question",
    actor: "learner",
    label: question,
    detail: "Question",
    sourceAnchors: [{ sourceId: "learner-question", quote: question, start: 0, end: question.length }],
    sourceNodeIds: [],
  });
  state = addNode(state, {
    id: "learner-branch",
    kind: "possible_mechanism",
    actor: "gpt",
    label: "Speed changes the path, not gravity at the same position.",
    detail: "Candidate branch",
    sourceAnchors: [],
    sourceNodeIds: ["question-root"],
  });
  state = connect(state, "edge-question-branch", "question-root", "learner-branch");

  const experiment = prepareMirrorExperiment(state);
  assert.equal(experiment.mode, "local_rule");
  assert.match(experiment.disclosure, /not AI/i);
  assert.equal((experiment.sentence.match(/[.!?]/gu) ?? []).length, 1);
  assert.equal(experiment.sentence, compressConstellationLocally(state));
  const edited = reconstructSentenceLocally("The moon moves faster; gravity stays the same; the path changes.");
  assert.equal(edited.nodes.length, 3);
  assert.equal(edited.edges.length, 2);
  assert.equal(computeMirrorDiff(state, edited).schemaVersion, MIRROR_SCHEMA);
});

test("lexical audit is deterministic, bounded, and rejects malformed reconstruction edges", () => {
  assert.deepEqual(mirrorTokens("Walls flexed; WALLS flexing."), ["wall", "flex"]);
  const state = bottleGraph();
  assert.throws(() => computeMirrorDiff(state, {
    schemaVersion: MIRROR_SCHEMA,
    nodes: [{ id: "known", label: "bottle" }],
    edges: [{ id: "bad", fromNodeId: "known", toNodeId: "unknown", relation: "suggests" }],
  }), /MIRROR_EDGE_NODE_UNKNOWN/);
});
