import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  CANONICAL_COMPILATION,
  CANONICAL_INTERPRETATION,
  CANONICAL_SEMANTIC_REVISION,
  CANONICAL_LEARNER_STATE,
} from "../../app/lib/noether/fixtures.ts";
import {
  REFERENCE_RMSE_THRESHOLD,
  SOLVER_RMSE_THRESHOLD,
} from "../../app/lib/noether/contracts.ts";
import {
  CompanionValidationError,
  compileCommittedWorld,
  proposeInterpretations,
  proposeSemanticRevision,
  runDeterministicExperiment,
} from "../src/core.ts";
import { runExperimentInputSchema } from "../src/schemas.ts";

function interpretationInput() {
  return {
    hypothesis: CANONICAL_INTERPRETATION.utterance,
    thoughtUnits: CANONICAL_INTERPRETATION.thoughtUnits,
    thoughtLinks: CANONICAL_INTERPRETATION.thoughtLinks,
    ambiguityStatus: CANONICAL_INTERPRETATION.ambiguityStatus,
    candidates: CANONICAL_INTERPRETATION.candidates,
    clarifyingQuestion: CANONICAL_INTERPRETATION.clarifyingQuestion,
  };
}

function commitmentReceipt() {
  return {
    commitmentId: "commitment-001",
    selectedMeaningId: CANONICAL_COMPILATION.interpretationId,
    selectedCandidateId: "exponent",
    selectedSemanticClass: "radial_exponent_change" as const,
    learnerConfirmationQuote: "I choose the radial falloff meaning.",
    learnerPrediction: {
      expectedSignature: "closes" as const,
      chosenExperiment: "circular" as const,
      reason: "At one radius, the two laws may produce the same pull.",
      confidence: 4,
    },
    commitmentStatus: "learner_confirmed" as const,
  };
}

function interpretationProposal() {
  const result = proposeInterpretations(interpretationInput());
  return {
    interpretationToken: result.interpretationToken,
    interpretation: result.interpretation,
  };
}

function committedWorld() {
  const result = compileCommittedWorld({
    interpretationProposal: interpretationProposal(),
    commitmentReceipt: commitmentReceipt(),
    compilation: CANONICAL_COMPILATION,
  });
  return {
    committedWorldToken: result.committedWorldToken,
    interpretationProposal: result.interpretationProposal,
    commitmentReceipt: result.commitmentReceipt,
    compilation: result.compilation,
  };
}

test("accepts source-anchored competing interpretations without choosing one", () => {
  const result = proposeInterpretations(interpretationInput());
  assert.equal(result.stage, "interpretations_proposed");
  assert.equal(result.interpretation.candidates.length, 3);
  assert.equal(result.learnerActionRequired, "review_or_correct_then_choose");
});

test("rejects a quote that is not present in the learner's raw hypothesis", () => {
  const input = structuredClone(interpretationInput()) as any;
  input.thoughtUnits[0]!.quotedUserWords = "words the learner never said";
  assert.throws(
    () => proposeInterpretations(input),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("THOUGHT_QUOTE_NOT_IN_REQUEST"),
  );
});

test("refuses out-of-domain hypotheses before minting an interpretation token", () => {
  for (const hypothesis of [
    "The weather is sunny today.",
    "Could quantum fields explain consciousness?",
  ]) {
    const input = structuredClone(interpretationInput()) as any;
    input.hypothesis = hypothesis;
    input.thoughtUnits = [{
      id: "outside-domain",
      kind: "question",
      paraphrase: "The learner asks about a topic outside the central-force lab.",
      quotedUserWords: hypothesis,
      loadBearing: true,
    }];
    input.thoughtLinks = [];
    input.ambiguityStatus = "unambiguous";
    input.candidates = [{
      id: "fabricated-world",
      label: "Fabricated source change",
      semanticClass: "source_strength_change",
      paraphrase: "Pretend this unrelated request changes gravitational source strength.",
      quotedUserWords: [hypothesis],
      premiseIds: ["outside-domain"],
      hiddenAssumptions: ["This is intentionally an invalid domain relabeling."],
      executableInV1: true,
    }];
    input.clarifyingQuestion = null;
    assert.throws(
      () => proposeInterpretations(input),
      (error) => error instanceof CompanionValidationError
        && error.codes.includes("OUT_OF_DOMAIN"),
    );
  }
});

test("rejects candidates that only change ids and semantic-class labels", () => {
  const input = structuredClone(interpretationInput()) as any;
  input.candidates[1] = {
    ...structuredClone(input.candidates[0]!),
    id: "copied-strength",
    semanticClass: "source_strength_change",
  };
  assert.throws(
    () => proposeInterpretations(input),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("DUPLICATE_CANDIDATE_MEANING"),
  );
});

test("compilation is gated by a matching learner-selected meaning", () => {
  const receipt = { ...commitmentReceipt(), selectedMeaningId: "different-meaning" };
  assert.throws(
    () => compileCommittedWorld({
      interpretationProposal: interpretationProposal(),
      commitmentReceipt: receipt,
      compilation: CANONICAL_COMPILATION,
    }),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("COMMITMENT_COMPILATION_MISMATCH"),
  );
});

test("semantic class must compile to the matching executable v1 model family", () => {
  const incompatibleCompilation = {
    ...CANONICAL_COMPILATION,
    model: {
      schemaVersion: "noether.central-force.v1" as const,
      kind: "inverse_square" as const,
      mu: 1,
    },
  };
  assert.throws(
    () => compileCommittedWorld({
      interpretationProposal: interpretationProposal(),
      commitmentReceipt: commitmentReceipt(),
      compilation: incompatibleCompilation,
    }),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("SEMANTIC_MODEL_KIND_MISMATCH"),
  );
});

test("deterministic evidence uses frozen thresholds and rejects a tampered world", () => {
  const world = committedWorld();
  const result = runDeterministicExperiment({
    committedWorld: world,
    experimentId: "kepler-eccentric-a1-e04-v1",
  });
  assert.equal(result.stage, "evidence_measured");
  assert.equal(result.fixedThresholds.solverPositionRmse, SOLVER_RMSE_THRESHOLD);
  assert.equal(result.fixedThresholds.referencePositionRmse, REFERENCE_RMSE_THRESHOLD);
  assert.equal(result.discrimination.status, "DISCRIMINATING");
  assert.match(result.evidenceToken, /^evidence_[a-f0-9]{32}$/);
  assert.ok(result.trajectoryPreview.candidate.length <= 96);

  const tampered = structuredClone(world) as any;
  tampered.compilation.model.epsilon = 0.2;
  assert.throws(
    () => runDeterministicExperiment({
      committedWorld: tampered,
      experimentId: "kepler-eccentric-a1-e04-v1",
    }),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("COMMITTED_WORLD_TOKEN_MISMATCH"),
  );
});

test("the run tool does not accept model-supplied tolerances or verdicts", () => {
  const parsed = runExperimentInputSchema.safeParse({
    committedWorld: committedWorld(),
    experimentId: "kepler-circular-r1-v1",
    referenceTolerance: 999,
    verdict: "PASS",
  });
  assert.equal(parsed.success, false);
});

test("semantic revision requires the exact server-derived evidence token", () => {
  const world = committedWorld();
  const evidence = runDeterministicExperiment({
    committedWorld: world,
    experimentId: "kepler-eccentric-a1-e04-v1",
  });
  const beliefDiff = {
    beforeMeaning: CANONICAL_LEARNER_STATE.beliefDiff.beforeMeaning,
    afterMeaning: CANONICAL_LEARNER_STATE.beliefDiff.afterMeaning,
    remainsUntested: CANONICAL_LEARNER_STATE.beliefDiff.remainsUntested,
    learnerAuthoredReason: "The eccentric run separated the radial laws, so I want to test whether I meant source strength instead.",
  };
  assert.throws(
    () => proposeSemanticRevision({
      committedWorld: world,
      experimentId: "kepler-eccentric-a1-e04-v1",
      evidenceToken: `evidence_${"0".repeat(32)}`,
      beliefDiff,
      revision: CANONICAL_SEMANTIC_REVISION,
    }),
    (error) => error instanceof CompanionValidationError
      && error.codes.includes("EVIDENCE_TOKEN_MISMATCH"),
  );

  const accepted = proposeSemanticRevision({
    committedWorld: world,
    experimentId: "kepler-eccentric-a1-e04-v1",
    evidenceToken: evidence.evidenceToken,
    beliefDiff,
    revision: CANONICAL_SEMANTIC_REVISION,
  });
  assert.equal(accepted.stage, "semantic_revision_proposed");
  assert.equal(accepted.learnerActionRequired, "accept_edit_or_decline_revision");
});

test("widget uses the MCP Apps bridge and contains no credential relay", async () => {
  const html = await readFile(new URL("../../app/worker/noether-widget.html", import.meta.url), "utf8");
  assert.match(html, /ui\/initialize/);
  assert.match(html, /ui\/notifications\/tool-result/);
  assert.match(html, /stagePayloadIsSafe/);
  assert.match(html, /Malformed structured content refused/);
  assert.doesNotMatch(html, /OPENAI_API_KEY|session[_-]?cookie|chatgpt\.com\/backend-api/i);
  assert.doesNotMatch(html, /innerHTML|outerHTML|insertAdjacentHTML|eval\s*\(|new Function/i);
});
