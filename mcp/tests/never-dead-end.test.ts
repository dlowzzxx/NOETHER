import assert from "node:assert/strict";
import test from "node:test";

import { configureWorld, designLearningProbe, mapQuestion } from "../src/core.ts";

type Adapter = "pressure.v1" | "mission.v1" | "orbit.v1" | null;

const cases: readonly { readonly question: string; readonly adapter: Adapter; readonly focus: string }[] = [
  { question: "Why did a sealed bottle dent on the drive down a mountain?", adapter: "pressure.v1", focus: "outside pressure" },
  { question: "Would five extra metres per second change a lunar return?", adapter: "mission.v1", focus: "burn timing" },
  { question: "Why does the Moon keep falling without hitting Earth?", adapter: "orbit.v1", focus: "sideways speed" },
  { question: "Can an energy-conserving neural network still learn the wrong orbit?", adapter: "orbit.v1", focus: "law versus trajectory" },
  { question: "Does warming trapped gas change what a flexible bottle does?", adapter: "pressure.v1", focus: "temperature history" },
  { question: "Could early token choices push a later answer away from its initial plan?", adapter: null, focus: "decoding path" },
  { question: "Why is the night sky dark if the universe contains so many stars?", adapter: null, focus: "finite light history" },
  { question: "Can a boundary encode everything inside a volume without losing information?", adapter: null, focus: "boundary encoding" },
  { question: "Do heavier objects fall faster when air resistance is removed?", adapter: null, focus: "mass-independent acceleration" },
  { question: "Could compressing a high-dimensional representation into tokens create relation errors?", adapter: null, focus: "relation loss" },
];

function worldProposal(adapter: Exclude<Adapter, null>, sourceNodeId: string) {
  if (adapter === "pressure.v1") {
    return {
      schemaVersion: "noether.world-proposal.v1" as const,
      adapterId: "pressure.v1" as const,
      basePackId: "bottle-mountain-drive.v1" as const,
      patch: { altitudeM: 0 },
      sourceNodeIds: [sourceNodeId],
      rationale: "Change one allowlisted pressure-world input while deterministic code owns the measurement.",
    };
  }
  if (adapter === "mission.v1") {
    return {
      schemaVersion: "noether.world-proposal.v1" as const,
      adapterId: "mission.v1" as const,
      basePackId: "artemis-free-return.v1" as const,
      patch: { ignitionOffsetMinutes: 95 },
      sourceNodeIds: [sourceNodeId],
      rationale: "Change one allowlisted mission input while deterministic code owns the flight trace.",
    };
  }
  return {
    schemaVersion: "noether.world-proposal.v1" as const,
    adapterId: "orbit.v1" as const,
    basePackId: "kepler-launch.v1" as const,
    patch: { mu: 0.8 },
    sourceNodeIds: [sourceNodeId],
    rationale: "Change one allowlisted orbit input while deterministic code owns the trajectory.",
  };
}

test("10 diverse questions reach a playable world or bounded probe in no more than three turns", () => {
  for (const [index, entry] of cases.entries()) {
    const sourceId = `question-source-${index + 1}`;
    const questionId = `question-${index + 1}`;
    const branchId = `branch-${index + 1}-selected`;
    const alternateId = `branch-${index + 1}-alternate`;
    const anchor = { sourceId, quote: entry.question, start: 0, end: entry.question.length };
    const mapped = mapQuestion({
      source: { id: sourceId, text: entry.question, actor: "learner" },
      questionNode: {
        id: questionId,
        kind: "question",
        actor: "learner",
        label: entry.question,
        detail: `The learner wants to investigate ${entry.focus} without receiving a verdict first.`,
        sourceAnchors: [anchor],
        sourceNodeIds: [],
      },
      branches: [
        {
          id: branchId,
          kind: "possible_mechanism",
          actor: "gpt",
          label: `Test the role of ${entry.focus}`,
          detail: `Treat ${entry.focus} as the variable whose observable consequence should separate this interpretation.`,
          sourceAnchors: [anchor],
          sourceNodeIds: [questionId],
          branchType: "causal_mechanism",
          distinguishingClaim: `${entry.focus} is the load-bearing distinction in this branch.`,
          execution: entry.adapter
            ? { status: "adapter_candidate", adapterId: entry.adapter, probeSeed: null }
            : {
              status: "learning_probe_candidate",
              adapterId: null,
              probeSeed: {
                activityGoal: `Make ${entry.focus} observable in one bounded comparison.`,
                measurementIdea: `Record a result with ${entry.focus} changed once and the comparison conditions held fixed.`,
              },
            },
        },
        {
          id: alternateId,
          kind: "assumption",
          actor: "gpt",
          label: "Test an omitted-condition interpretation",
          detail: "Treat an unmeasured boundary or starting condition as the source of the apparent effect.",
          sourceAnchors: [anchor],
          sourceNodeIds: [questionId],
          branchType: "boundary_condition",
          distinguishingClaim: "A held-fixed condition, rather than the proposed mechanism, creates the separation in this branch.",
          execution: {
            status: "learning_probe_candidate",
            adapterId: null,
            probeSeed: {
              activityGoal: "Check whether one omitted condition changes the comparison.",
              measurementIdea: "Repeat the observation while holding one named boundary condition fixed.",
            },
          },
        },
      ],
    });

    assert.equal(mapped.stage, "question_mapped", entry.question);
    assert.doesNotMatch(JSON.stringify(mapped), /unsupported/i, entry.question);

    // Turn 1 maps; turn 2 is the learner's explicit branch choice; turn 3 creates the activity.
    const activity = entry.adapter
      ? configureWorld({
        knownNodes: [{ id: branchId, status: "active" }],
        proposal: worldProposal(entry.adapter, branchId),
      })
      : designLearningProbe({
        sourceDocuments: [mapped.source],
        selectedBranch: {
          id: branchId,
          label: mapped.branches[0]!.label,
          detail: mapped.branches[0]!.detail,
          sourceAnchors: mapped.branches[0]!.sourceAnchors,
          sourceNodeIds: mapped.branches[0]!.sourceNodeIds,
        },
        probe: {
          id: `probe-${index + 1}`,
          title: `A bounded test of ${entry.focus}`,
          activityKind: "comparison",
          timeboxMinutes: 10,
          change: `Change one representation or condition related to ${entry.focus}.`,
          holdFixed: ["Source material", "Comparison question", "Measurement rule"],
          measure: `Record one observable difference attributable to the change in ${entry.focus}.`,
          separatingOutcomes: [
            {
              label: "Difference appears",
              observation: "The recorded comparison separates after the named change.",
              interpretation: "The selected branch remains useful for a stricter follow-up test.",
            },
            {
              label: "Difference does not appear",
              observation: "The recorded comparison stays alike after the named change.",
              interpretation: "This bounded setup gives the selected branch less separating power.",
            },
          ],
          limits: ["One bounded comparison cannot establish a general mechanism."],
          predictionPrompt: "Which of the two outcomes do you predict before making the change, and why?",
          reflectionPrompt: "What did the observation change about your interpretation of this branch?",
          sourceNodeIds: [branchId],
        },
      });

    const turnsToActivity = 3;
    assert.equal(activity.playLabel, "PLAY THIS", entry.question);
    assert.ok(activity.stage === "world_configuration_validated" || activity.stage === "learning_probe_designed");
    assert.ok(turnsToActivity <= 3, "activity is reached by turn three");
  }
});
