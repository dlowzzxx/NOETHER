import assert from "node:assert/strict";
import test from "node:test";

import {
  CONSTELLATION_SCHEMA,
  MAX_CONSTELLATION_NODES,
  WORLD_PROPOSAL_SCHEMA,
  applyConstellationOperation,
  compileWorldProposal,
  createConstellation,
  measurePressureWorld,
  type ConstellationNodeInput,
  type ConstellationOperation,
  type ConstellationState,
  type WorldProposal,
} from "../lib/curiosity/index.ts";

const question = "Why can a sealed bottle change shape after a mountain-to-coast drive?";

function learnerQuestionNode(id = "question-1"): ConstellationNodeInput {
  return {
    id,
    kind: "question",
    actor: "learner",
    label: question,
    detail: "The learner's exact unfinished question.",
    sourceAnchors: [{ sourceId: "request-1", quote: question, start: 0, end: question.length }],
    sourceNodeIds: [],
  };
}

type OperationInput = ConstellationOperation extends infer Operation
  ? Operation extends ConstellationOperation
    ? Omit<Operation, "schemaVersion" | "operationId" | "sequence">
    : never
  : never;

function operation<T extends OperationInput>(
  state: ConstellationState,
  value: T,
): ConstellationOperation {
  return {
    schemaVersion: CONSTELLATION_SCHEMA,
    operationId: `op-${state.operations.length + 1}`,
    sequence: state.operations.length + 1,
    ...value,
  } as unknown as ConstellationOperation;
}

function withBottleQuestion(): ConstellationState {
  const coastPhrase = "mountain-to-coast";
  const coastStart = question.indexOf(coastPhrase);
  let state = createConstellation([{ id: "request-1", text: question, actor: "learner" }]);
  state = applyConstellationOperation(state, operation(state, {
    type: "create",
    actor: "learner",
    node: learnerQuestionNode(),
  }));
  state = applyConstellationOperation(state, operation(state, {
    type: "create",
    actor: "gpt",
    node: {
      id: "pressure-branch",
      kind: "testable_consequence",
      actor: "gpt",
      label: "At the coast, greater outside pressure should squeeze a flexible sealed bottle.",
      detail: "Hold gas amount and temperature fixed; change altitude and watch equilibrium volume.",
      sourceAnchors: [{
        sourceId: "request-1",
        quote: coastPhrase,
        start: coastStart,
        end: coastStart + coastPhrase.length,
      }],
      sourceNodeIds: ["question-1"],
    },
  }));
  return state;
}

const pressureProposal: WorldProposal = {
  schemaVersion: WORLD_PROPOSAL_SCHEMA,
  adapterId: "pressure.v1",
  basePackId: "bottle-mountain-drive.v1",
  patch: { altitudeM: 0 },
  sourceNodeIds: ["pressure-branch"],
  rationale: "The phrase mountain-to-coast changes outside pressure while the checked-in pack owns the gas law.",
};

test("append-only constellation preserves exact learner text through edit, pin, reject, and connect projections", () => {
  let state = withBottleQuestion();
  state = applyConstellationOperation(state, operation(state, {
    type: "edit",
    actor: "learner",
    nodeId: "pressure-branch",
    label: "More outside pressure may squeeze the bottle.",
    detail: "This is the branch I want to test first.",
  }));
  state = applyConstellationOperation(state, operation(state, {
    type: "pin", actor: "learner", nodeId: "pressure-branch",
  }));
  state = applyConstellationOperation(state, operation(state, {
    type: "connect",
    actor: "learner",
    edge: { id: "edge-1", fromNodeId: "question-1", toNodeId: "pressure-branch", relation: "tests" },
  }));

  assert.equal(state.operations.length, 5);
  assert.equal(state.sources["request-1"]?.text, question);
  assert.equal(state.nodes["pressure-branch"]?.pinned, true);
  assert.equal(state.nodes["pressure-branch"]?.editedBy, "learner");
  assert.equal(state.edges["edge-1"]?.relation, "tests");
  assert.equal(Object.isFrozen(state), true);

  const rejected = applyConstellationOperation(state, operation(state, {
    type: "reject", actor: "learner", nodeId: "pressure-branch",
  }));
  assert.equal(rejected.nodes["pressure-branch"]?.rejected, true);
  assert.equal(state.nodes["pressure-branch"]?.rejected, false, "prior projection remains immutable");
});

test("source anchoring rejects invented or offset GPT quotes", () => {
  const state = createConstellation([{ id: "request-1", text: question, actor: "learner" }]);
  const bad = structuredClone(learnerQuestionNode()) as ConstellationNodeInput & {
    sourceAnchors: Array<{ sourceId: string; quote: string; start: number; end: number }>;
  };
  bad.sourceAnchors[0]!.quote = "words the learner never wrote";
  assert.throws(() => applyConstellationOperation(state, operation(state, {
    type: "create", actor: "learner", node: bad,
  })), /SOURCE_ANCHOR_QUOTE_MISMATCH/);
});

test("learner-authored branches append their own exact source before node creation", () => {
  let state = withBottleQuestion();
  const learnerText = "Maybe the plastic wall remembers its old shape.";
  state = applyConstellationOperation(state, operation(state, {
    type: "capture_source",
    actor: "learner",
    source: { id: "learner-branch-source-1", text: learnerText, actor: "learner" },
  }));
  state = applyConstellationOperation(state, operation(state, {
    type: "create",
    actor: "learner",
    node: {
      id: "learner-branch-1",
      kind: "possible_mechanism",
      actor: "learner",
      label: learnerText,
      detail: "The learner's own branch, recorded without an AI attribution.",
      sourceAnchors: [{ sourceId: "learner-branch-source-1", quote: learnerText, start: 0, end: learnerText.length }],
      sourceNodeIds: ["question-1"],
    },
  }));

  assert.equal(state.sources["learner-branch-source-1"]?.text, learnerText);
  assert.equal(state.nodes["learner-branch-1"]?.actor, "learner");
  assert.equal(state.operations.at(-2)?.type, "capture_source");
  assert.throws(() => applyConstellationOperation(state, operation(state, {
    type: "capture_source",
    actor: "source",
    source: { id: "bad-actor", text: "mine", actor: "learner" },
  })), /SOURCE_ACTOR_MISMATCH/);
});

test("adapter-specific validator rejects extra fields, generated laws, and cross-family patches", () => {
  const state = withBottleQuestion();
  assert.throws(() => compileWorldProposal({
    ...pressureProposal,
    patch: { altitudeM: 0, equation: "P*V=n*R*T" },
  }, state), /WORLD_PROPOSAL_INVALID/);
  assert.throws(() => compileWorldProposal({
    ...pressureProposal,
    patch: { ignitionOffsetMinutes: 20 },
  }, state), /WORLD_PROPOSAL_INVALID/);
  assert.throws(() => compileWorldProposal({
    ...pressureProposal,
    threshold: 0.7,
  }, state), /WORLD_PROPOSAL_INVALID/);
});

test("golden bottle patch materially changes the checked-in pack and returns exact lineage", () => {
  let state = withBottleQuestion();
  const launch = compileWorldProposal(pressureProposal, state);
  assert.equal(launch.config.adapterId, "pressure.v1");
  assert.equal(launch.sourceNodeIds[0], "pressure-branch");
  if (launch.config.adapterId !== "pressure.v1") assert.fail("wrong adapter");
  const measured = measurePressureWorld(launch.config);
  assert.equal(measured.direction, "compressed");
  assert.ok(measured.volumeChangePct < -20);

  state = applyConstellationOperation(state, operation(state, {
    type: "open_world",
    actor: "learner",
    runId: "run-bottle-1",
    sourceNodeId: "pressure-branch",
    proposal: pressureProposal,
  }));
  state = applyConstellationOperation(state, operation(state, {
    type: "record_result",
    actor: "engine",
    runId: "run-bottle-1",
    sourceNodeIds: ["pressure-branch"],
    node: {
      id: "measurement-1",
      kind: "measurement",
      actor: "engine",
      label: `Bottle volume changed ${measured.volumeChangePct.toFixed(1)}%.`,
      detail: measured.scope,
      sourceAnchors: [],
      sourceNodeIds: ["pressure-branch"],
    },
  }));
  assert.equal(state.worldRuns["run-bottle-1"]?.resultNodeId, "measurement-1");
  assert.deepEqual(state.nodes["measurement-1"]?.sourceNodeIds, ["pressure-branch"]);
});

test("result lineage cannot be swapped and world source must be live", () => {
  let state = withBottleQuestion();
  state = applyConstellationOperation(state, operation(state, {
    type: "open_world", actor: "learner", runId: "run-bottle-1", sourceNodeId: "pressure-branch", proposal: pressureProposal,
  }));
  assert.throws(() => applyConstellationOperation(state, operation(state, {
    type: "record_result",
    actor: "engine",
    runId: "run-bottle-1",
    sourceNodeIds: ["question-1"],
    node: {
      id: "measurement-1",
      kind: "measurement",
      actor: "engine",
      label: "Swapped result",
      detail: "This result belongs to a different branch.",
      sourceAnchors: [],
      sourceNodeIds: ["question-1"],
    },
  })), /RESULT_LINEAGE_MISMATCH/);
});

test("constellation enforces the fifty-node ceiling", () => {
  let state = createConstellation([{ id: "request-1", text: question, actor: "learner" }]);
  for (let index = 0; index < MAX_CONSTELLATION_NODES; index += 1) {
    const node = learnerQuestionNode(`question-${index}`);
    state = applyConstellationOperation(state, operation(state, { type: "create", actor: "learner", node }));
  }
  assert.throws(() => applyConstellationOperation(state, operation(state, {
    type: "create", actor: "learner", node: learnerQuestionNode("overflow"),
  })), /NODE_LIMIT_REACHED/);
});
