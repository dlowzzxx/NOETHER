import assert from "node:assert/strict";
import test from "node:test";

import {
  CompanionValidationError,
  bridgeConcepts,
  challengeClaim,
  configureWorld,
  designLearningProbe,
  mapQuestion,
  runWorld,
} from "../src/core.ts";
import {
  challengeClaimInputSchema,
  configureWorldInputSchema,
  designLearningProbeInputSchema,
  mapQuestionInputSchema,
} from "../src/schemas.ts";

const question = "Why can a sealed bottle change shape after a mountain-to-coast drive, and could the plastic wall remember its old shape?";

function anchor(quote: string) {
  const start = question.indexOf(quote);
  assert.notEqual(start, -1, `fixture quote missing: ${quote}`);
  return { sourceId: "request-1", quote, start, end: start + quote.length };
}

function mapInput() {
  return {
    source: { id: "request-1", text: question, actor: "learner" as const },
    questionNode: {
      id: "question-1",
      kind: "question" as const,
      actor: "learner" as const,
      label: "Why did the sealed bottle change shape?",
      detail: "The learner is comparing an outside-pressure mechanism with a possible material-memory mechanism.",
      sourceAnchors: [anchor("sealed bottle")],
      sourceNodeIds: [] as [],
    },
    branches: [
      {
        id: "pressure-branch",
        kind: "possible_mechanism" as const,
        actor: "gpt" as const,
        label: "Outside pressure changed during the descent",
        detail: "If the trapped gas does not immediately equalize, the coast environment can load the bottle wall differently.",
        sourceAnchors: [anchor("mountain-to-coast")],
        sourceNodeIds: ["question-1"] as [string],
        branchType: "causal_mechanism" as const,
        distinguishingClaim: "The changed external pressure, rather than the wall material alone, supplies the load.",
        execution: {
          status: "adapter_candidate" as const,
          adapterId: "pressure.v1" as const,
          probeSeed: null,
        },
      },
      {
        id: "memory-branch",
        kind: "open_question" as const,
        actor: "gpt" as const,
        label: "The plastic wall may have a deformation memory",
        detail: "A viscoelastic wall could respond on its own time scale even under the same pressure history.",
        sourceAnchors: [anchor("plastic wall remember")],
        sourceNodeIds: ["question-1"] as [string],
        branchType: "boundary_condition" as const,
        distinguishingClaim: "The wall's time-dependent material response is load-bearing in this branch.",
        execution: {
          status: "learning_probe_candidate" as const,
          adapterId: null,
          probeSeed: {
            activityGoal: "Separate a changing pressure load from the wall's delayed material response.",
            measurementIdea: "Hold pressure fixed and record wall shape versus time for the same bottle material.",
          },
        },
      },
    ],
  };
}

function probeInput() {
  const input = mapInput();
  const selected = input.branches[1];
  assert.ok(selected);
  return {
    sourceDocuments: [input.source],
    selectedBranch: {
      id: selected.id,
      label: selected.label,
      detail: selected.detail,
      sourceAnchors: selected.sourceAnchors,
      sourceNodeIds: selected.sourceNodeIds,
    },
    probe: {
      id: "wall-relaxation-probe",
      title: "Does the wall keep moving after the load stops changing?",
      activityKind: "comparison" as const,
      timeboxMinutes: 10,
      change: "Use two otherwise matched bottles made from different wall materials.",
      holdFixed: ["Pressure difference", "Temperature history", "Starting bottle shape"],
      measure: "Record each bottle's wall displacement once per minute after pressure stops changing.",
      separatingOutcomes: [
        {
          label: "Tracks pressure only",
          observation: "Both wall shapes stop changing when the pressure difference stops changing.",
          interpretation: "A separate slow wall response is not needed to describe this observation.",
        },
        {
          label: "Material-dependent relaxation",
          observation: "One wall keeps changing shape while the fixed pressure difference stays the same.",
          interpretation: "A material response time bears differently on the selected branch.",
        },
      ] as const,
      limits: ["This tabletop comparison does not identify a complete constitutive law."],
      predictionPrompt: "Before measuring, which wall trace do you expect and what would surprise you?",
      reflectionPrompt: "After measuring, which observation changed how you interpret the wall-memory branch?",
      sourceNodeIds: [selected.id],
    },
  };
}

function bridgeInput() {
  const input = mapInput();
  const leftAnchor = anchor("sealed bottle");
  const rightAnchor = anchor("plastic wall remember");
  return {
    sourceDocuments: [input.source],
    leftConcept: {
      id: "pressure-concept",
      label: "Pressure imbalance",
      description: "A difference between inside and outside pressure can load a flexible boundary.",
      sourceAnchors: [leftAnchor],
    },
    rightConcept: {
      id: "memory-concept",
      label: "Material memory",
      description: "A wall can have a time-dependent response to a prior load.",
      sourceAnchors: [rightAnchor],
    },
    sharedStructure: {
      statement: "Both descriptions connect a hidden state to a delayed visible shape change.",
      sourceAnchors: [leftAnchor, rightAnchor],
    },
    breakPoint: {
      statement: "Pressure imbalance concerns the applied load; material memory concerns the wall's constitutive response.",
      sourceAnchors: [leftAnchor],
    },
    discriminator: {
      name: "Fixed-pressure relaxation comparison",
      changes: "Repeat the shape measurement while holding the pressure difference fixed.",
      measures: "Measure whether wall shape continues changing after the pressure stops changing.",
      separatingOutcomes: [
        "Shape stops changing when the pressure difference stops changing.",
        "Shape continues relaxing while the pressure difference stays fixed.",
      ] as [string, string],
      sourceConceptIds: ["pressure-concept", "memory-concept"] as [string, string],
    },
  };
}

function pressureConfiguration(sourceNodeId = "pressure-branch", status: "active" | "rejected" = "active") {
  return {
    knownNodes: [{ id: sourceNodeId, status }],
    proposal: {
      schemaVersion: "noether.world-proposal.v1" as const,
      adapterId: "pressure.v1" as const,
      basePackId: "bottle-mountain-drive.v1" as const,
      patch: { altitudeM: 0 },
      sourceNodeIds: [sourceNodeId],
      rationale: "The mountain-to-coast phrase proposes changing altitude while the checked-in pack owns the gas law.",
    },
  };
}

function challengeInput() {
  const sourceText = "The bottle was sealed on the mountain. It bent inward at the coast.";
  const sealed = "The bottle was sealed on the mountain.";
  const inward = "It bent inward at the coast.";
  const sealedStart = sourceText.indexOf(sealed);
  const inwardStart = sourceText.indexOf(inward);
  const sealedAnchor = { sourceId: "observation-1", quote: sealed, start: sealedStart, end: sealedStart + sealed.length };
  const inwardAnchor = { sourceId: "observation-1", quote: inward, start: inwardStart, end: inwardStart + inward.length };
  return {
    sourceDocuments: [{ id: "observation-1", text: sourceText, actor: "source" as const }],
    claim: {
      id: "claim-1",
      text: "Outside pressure caused the bottle to bend inward.",
      sourceAnchors: [inwardAnchor],
    },
    separation: {
      source: [
        { id: "source-sealed", anchor: sealedAnchor },
        { id: "source-inward", anchor: inwardAnchor },
      ],
      inference: [{
        id: "inference-pressure",
        statement: "The sequence is consistent with a pressure difference acting on the sealed bottle.",
        sourceItemIds: ["source-sealed", "source-inward"],
      }],
      speculation: [{
        id: "speculation-temperature",
        statement: "A temperature change or delayed wall response could also contribute to the observed shape.",
        inferenceIds: ["inference-pressure"],
      }],
    },
    nextTest: {
      name: "Matched-temperature pressure test",
      changes: "Change ambient pressure while keeping bottle material and temperature history fixed.",
      measures: "Measure internal pressure, ambient pressure, and volume over time.",
      discriminator: "A response tied to pressure difference should track that difference; delayed change at fixed pressure points to an omitted response time.",
      sourceNodeIds: ["claim-1"],
    },
  };
}

test("map_question routes every non-world branch toward a bounded learning probe", () => {
  const result = mapQuestion(mapInput());
  assert.equal(result.stage, "question_mapped");
  assert.equal(result.branches.length, 2);
  const probe = result.branches.find((branch) => branch.execution.status === "learning_probe_candidate");
  assert.ok(probe);
  assert.equal(probe.execution.status, "learning_probe_candidate");
  assert.match(probe.execution.probeSeed.measurementIdea, /record wall shape/);
  assert.equal(result.learnerActionRequired, "choose_one_branch_or_add_their_own_before_any_world");
  assert.doesNotMatch(JSON.stringify(result), /unsupported/i);
});

test("map_question normalizes the cached v0.3.0 connector contract", () => {
  const legacy = structuredClone(mapInput()) as any;
  for (const branch of legacy.branches) {
    if (branch.execution.status === "adapter_candidate") {
      branch.execution = {
        status: "adapter_candidate",
        adapterId: branch.execution.adapterId,
        missingExperiment: null,
      };
    } else {
      branch.execution = {
        status: "unsupported_useful",
        adapterId: null,
        missingExperiment: {
          name: branch.execution.probeSeed.activityGoal,
          neededMeasurement: branch.execution.probeSeed.measurementIdea,
        },
      };
    }
  }

  const result = mapQuestion(legacy);
  assert.equal(result.branches[0]?.execution.status, "adapter_candidate");
  assert.equal(result.branches[1]?.execution.status, "learning_probe_candidate");
});

test("map_question rejects an exact quote with mismatched offsets", () => {
  const input = structuredClone(mapInput()) as any;
  input.branches[0].sourceAnchors[0].start += 1;
  assert.throws(
    () => mapQuestion(input),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("SOURCE_ANCHOR_QUOTE_MISMATCH"),
  );
});

test("map_question rejects branches that only change ids and classification", () => {
  const input = structuredClone(mapInput()) as any;
  input.branches[1] = {
    ...structuredClone(input.branches[0]),
    id: "copied-branch",
    branchType: "alternative_interpretation",
  };
  assert.throws(
    () => mapQuestion(input),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("DUPLICATE_BRANCH_MEANING"),
  );
});

test("bridge_concepts keeps shared structure, break point, and discriminator together", () => {
  const result = bridgeConcepts(bridgeInput());
  assert.equal(result.stage, "concepts_bridged");
  assert.match(result.sharedStructure.statement, /hidden state/);
  assert.match(result.breakPoint.statement, /applied load/);
  assert.equal(result.discriminator.separatingOutcomes.length, 2);
});

test("configure_world validates one meaningful allowlisted patch and returns no compiled physics", () => {
  const result = configureWorld(pressureConfiguration());
  assert.equal(result.accepted, true);
  assert.deepEqual(result.changedFields, ["altitudeM"]);
  assert.equal(result.proposal.adapterId, "pressure.v1");
  assert.equal("config" in result, false);
  assert.equal("threshold" in result, false);
  assert.equal("evidence" in result, false);
  assert.equal(result.playLabel, "PLAY THIS");
});

test("run_world executes the accepted pressure world and returns scoped measurements", () => {
  const result = runWorld(pressureConfiguration());
  assert.equal(result.stage, "world_run_completed");
  assert.equal(result.executed, true);
  assert.equal(result.adapterId, "pressure.v1");
  assert.equal(result.outcome, "compressed");
  assert.ok(result.measurementLines.some((line) => /Volume change/.test(line)));
  assert.match(result.interactiveUrl, /^https:\/\//);
  assert.match(result.authorityNotice, /Deterministic code executed/);
});

test("run_world computes the selected Moon-boundary orbit instead of returning a capability notice", () => {
  const result = runWorld({
    knownNodes: [{ id: "branch-boundary", status: "active" }],
    proposal: {
      schemaVersion: "noether.world-proposal.v1",
      adapterId: "orbit.v1",
      basePackId: "kepler-launch.v1",
      patch: { initialVelocity: [0, 0.8] },
      sourceNodeIds: ["branch-boundary"],
      rationale: "Change sideways speed to test the impact-orbit boundary.",
    },
  });
  assert.equal(result.executed, true);
  assert.equal(result.outcome, "orbit");
  assert.ok(result.measurementLines.includes("Periapsis radius: 0.4706"));
  assert.ok(result.measurementLines.includes("Body-surface radius: 0.250"));
});

test("design_learning_probe returns a bounded prediction-first activity ending in PLAY THIS", () => {
  const result = designLearningProbe(probeInput());
  assert.equal(result.stage, "learning_probe_designed");
  assert.equal(result.accepted, true);
  assert.equal(result.probe.separatingOutcomes.length, 2);
  assert.equal(result.playLabel, "PLAY THIS");
  assert.equal(result.learnerActionRequired, "commit_prediction_then_play_this_probe");
  assert.match(result.authorityNotice, /prediction before/i);
});

test("design_learning_probe rejects missing lineage, non-separating outcomes, verdicts, and extra fields", () => {
  const missingLineage = structuredClone(probeInput()) as any;
  missingLineage.probe.sourceNodeIds = ["question-1"];
  assert.throws(
    () => designLearningProbe(missingLineage),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("PROBE_BRANCH_LINEAGE_MISSING"),
  );

  const duplicateOutcomes = structuredClone(probeInput()) as any;
  duplicateOutcomes.probe.separatingOutcomes[1] = structuredClone(duplicateOutcomes.probe.separatingOutcomes[0]);
  assert.throws(
    () => designLearningProbe(duplicateOutcomes),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("PROBE_OUTCOMES_NOT_SEPARATING"),
  );

  const verdict = structuredClone(probeInput()) as any;
  verdict.probe.reflectionPrompt = "This proves the branch is true.";
  assert.throws(
    () => designLearningProbe(verdict),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("MODEL_VERDICT_FORBIDDEN"),
  );
  assert.equal(designLearningProbeInputSchema.safeParse({ ...probeInput(), verdict: "PASS" }).success, false);
});

test("configure_world rejects unknown and rejected source lineage", () => {
  const unknown = pressureConfiguration();
  unknown.proposal.sourceNodeIds = ["not-known"];
  assert.throws(
    () => configureWorld(unknown),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("WORLD_SOURCE_NODE_UNKNOWN"),
  );
  assert.throws(
    () => configureWorld(pressureConfiguration("pressure-branch", "rejected")),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("WORLD_SOURCE_NODE_REJECTED"),
  );
});

test("configure_world rejects a nonempty patch that makes no material change", () => {
  const input = pressureConfiguration();
  input.proposal.patch.altitudeM = 2_500;
  assert.throws(
    () => configureWorld(input),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("WORLD_PATCH_NO_MATERIAL_CHANGE"),
  );
});

test("strict schemas reject malformed and extra fields, including generated laws and Moon mass", () => {
  assert.equal(mapQuestionInputSchema.safeParse({ ...mapInput(), verdict: "PASS" }).success, false);
  assert.equal(configureWorldInputSchema.safeParse({
    ...pressureConfiguration(),
    proposal: {
      ...pressureConfiguration().proposal,
      patch: { altitudeM: 0, equation: "P*V=n*R*T" },
    },
  }).success, false);
  assert.equal(configureWorldInputSchema.safeParse({
    knownNodes: [{ id: "moon-branch", status: "active" }],
    proposal: {
      schemaVersion: "noether.world-proposal.v1",
      adapterId: "mission.v1",
      basePackId: "artemis-free-return.v1",
      patch: { moonMassKg: 7.342e22 },
      sourceNodeIds: ["moon-branch"],
      rationale: "Try changing Moon mass.",
    },
  }).success, false);
});

test("challenge_claim separates source, inference, and speculation and emits no verdict field", () => {
  const result = challengeClaim(challengeInput());
  assert.equal(result.stage, "claim_challenged");
  assert.equal(result.separation.source.length, 2);
  assert.equal(result.separation.inference.length, 1);
  assert.equal(result.separation.speculation.length, 1);
  assert.equal("verdict" in result, false);
  assert.equal("truth" in result, false);
});

test("challenge_claim rejects model-owned verdict language and extra verdict fields", () => {
  const verdict = structuredClone(challengeInput()) as any;
  verdict.separation.inference[0].statement = "This proves the claim is true.";
  assert.throws(
    () => challengeClaim(verdict),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("MODEL_VERDICT_FORBIDDEN"),
  );
  assert.equal(challengeClaimInputSchema.safeParse({ ...challengeInput(), verdict: "true" }).success, false);
});
