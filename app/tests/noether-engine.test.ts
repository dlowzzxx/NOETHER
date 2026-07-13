import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  CANONICAL_COMPILATION,
  CANONICAL_SEMANTIC_REVISION,
  CIRCULAR_EXPERIMENT_ID,
  ECCENTRIC_EXPERIMENT_ID,
  EXPECTED_PAIRED_SAMPLE_COUNT,
  GOLDEN_REFERENCE_MODEL,
  MODEL_SCHEMA,
  acceleration,
  classifyDiscrimination,
  measureOrbitDiagnostics,
  positionRmse,
  runExperiment,
} from "../lib/noether/index.ts";
import type { PositionSample } from "../lib/noether/index.ts";

function closeTo(actual: number | null, expected: number, tolerance: number, label: string): void {
  assert.notEqual(actual, null, `${label} was null`);
  assert.ok(Math.abs((actual as number) - expected) <= tolerance, `${label}: expected ${expected}, got ${actual}`);
}

test("circular golden run produces 2,515 paired samples and a scoped nondiscriminating result", () => {
  const run = runExperiment(CANONICAL_COMPILATION.model, CIRCULAR_EXPERIMENT_ID);
  assert.equal(run.candidatePrimary.samples.length, EXPECTED_PAIRED_SAMPLE_COUNT);
  assert.equal(run.candidateIndependent.samples.length, EXPECTED_PAIRED_SAMPLE_COUNT);
  assert.equal(run.referencePrimary.samples.length, EXPECTED_PAIRED_SAMPLE_COUNT);
  assert.equal(EXPECTED_PAIRED_SAMPLE_COUNT, 2515);
  assert.equal(run.discrimination.status, "NON_DISCRIMINATING");
  assert.equal(run.discrimination.reasonCode, "BELOW_THRESHOLD");
  closeTo(run.metrics.referencePositionRmse, 2.1101370199804377e-7, 1e-18, "circular reference RMSE");
  closeTo(run.metrics.solverPositionRmse, 1.4212679163131982e-6, 1e-18, "circular solver RMSE");
  assert.equal(run.metrics.referenceAgreement, "PASS");
  assert.equal(run.metrics.numericalCredibility, "PASS");

  const threePeriodDiagnostic = measureOrbitDiagnostics(
    CANONICAL_COMPILATION.model,
    CIRCULAR_EXPERIMENT_ID,
    3,
  );
  closeTo(threePeriodDiagnostic.radialSpan, 1.3888887617774515e-7, 1e-18, "frozen circular radial span");
});

test("eccentric golden run discriminates while remaining numerically credible", () => {
  const run = runExperiment(CANONICAL_COMPILATION.model, ECCENTRIC_EXPERIMENT_ID);
  assert.equal(run.discrimination.status, "DISCRIMINATING");
  assert.equal(run.discrimination.reasonCode, "ABOVE_THRESHOLD");
  closeTo(run.metrics.solverPositionRmse, 0.000009159096726634062, 1e-15, "eccentric solver RMSE");
  closeTo(run.metrics.referencePositionRmse, 0.9335933258372409, 1e-13, "eccentric reference RMSE");
  assert.equal(run.metrics.numericalCredibility, "PASS");
  assert.equal(run.metrics.referenceAgreement, "FAIL");

  const diagnostics = measureOrbitDiagnostics(CANONICAL_COMPILATION.model, ECCENTRIC_EXPERIMENT_ID, 8);
  closeTo(diagnostics.meanPeriapsisAdvanceRad, 0.3529808168651041, 1e-15, "periapsis advance");
  assert.ok((diagnostics.maxRelativeEnergyDrift ?? Number.POSITIVE_INFINITY) < 3.5e-7);
  assert.ok((diagnostics.maxRelativeAngularMomentumDrift ?? Number.POSITIVE_INFINITY) < 2.4e-14);
});

test("semantic strength revision is a new failed hypothesis, not an automatic evidence pass", () => {
  const model = CANONICAL_SEMANTIC_REVISION.compilation.model;
  const run = runExperiment(model, ECCENTRIC_EXPERIMENT_ID, "revision-strength");
  closeTo(run.metrics.referencePositionRmse, 2.9232603930937353, 1e-13, "revision reference RMSE");
  assert.equal(run.metrics.referenceAgreement, "FAIL");
  assert.equal(run.metrics.periapsisAdvanceRad, null);
  assert.equal(run.metrics.periapsisStatus, "NOT_APPLICABLE");
  assert.equal(run.metrics.periapsisReason, "INSUFFICIENT_PERIAPSES");
});

test("force laws share acceleration at the reference radius and diverge away from it", () => {
  const candidate = CANONICAL_COMPILATION.model;
  assert.deepEqual(acceleration(candidate, 1, 0), acceleration(GOLDEN_REFERENCE_MODEL, 1, 0));
  assert.notDeepEqual(acceleration(candidate, 0.6, 0), acceleration(GOLDEN_REFERENCE_MODEL, 0.6, 0));
});

test("empty, one-point, short, and mismatched arrays are inconclusive for insufficient observations", () => {
  const run = runExperiment(CANONICAL_COMPILATION.model, ECCENTRIC_EXPERIMENT_ID);
  const cases: Array<[string, readonly PositionSample[], readonly PositionSample[], readonly PositionSample[]]> = [
    ["empty", [], [], []],
    ["one-point", [{ t: 0, x: 1, y: 0 }], [{ t: 0, x: 1, y: 0 }], [{ t: 0, x: 1, y: 0 }]],
    ["short", run.candidatePrimary.samples.slice(0, 100), run.candidateIndependent.samples.slice(0, 100), run.referencePrimary.samples.slice(0, 100)],
    ["mismatched", run.candidatePrimary.samples, run.candidateIndependent.samples.slice(0, -1), run.referencePrimary.samples],
  ];
  for (const [name, primary, independent, reference] of cases) {
    const result = classifyDiscrimination(primary, independent, reference);
    assert.equal(result.status, "INCONCLUSIVE", name);
    assert.equal(result.reasonCode, "INSUFFICIENT_OBSERVATIONS", name);
    assert.equal(result.measuredSeparation, null, name);
  }
});

test("non-finite coordinates, overflowed metrics, and solver disagreement are numerical uncertainty", () => {
  const run = runExperiment(CANONICAL_COMPILATION.model, ECCENTRIC_EXPERIMENT_ID);
  const nonFinite = run.candidateIndependent.samples.map((point, index) => (
    index === 0 ? { ...point, x: Number.NaN } : point
  ));
  const overflow = run.candidateIndependent.samples.map((point, index) => (
    index === 0 ? { ...point, x: Number.MAX_VALUE } : point
  ));
  const disagreement = run.candidateIndependent.samples.map((point) => ({ ...point, x: point.x + 0.01 }));
  for (const [name, independent] of [
    ["non-finite", nonFinite],
    ["overflow", overflow],
    ["solver-disagreement", disagreement],
  ] as const) {
    const result = classifyDiscrimination(run.candidatePrimary, independent, run.referencePrimary);
    assert.equal(result.status, "INCONCLUSIVE", name);
    assert.equal(result.reasonCode, "NUMERICAL_UNCERTAINTY", name);
    assert.equal(result.measuredSeparation, null, name);
  }
});

test("invalid models never execute", () => {
  assert.throws(() => runExperiment({
    schemaVersion: MODEL_SCHEMA,
    kind: "power_law",
    mu: 1,
    epsilon: 0.1,
  } as never, ECCENTRIC_EXPERIMENT_ID), /DIMENSIONLESS_RATIO_REQUIRED/);
  assert.throws(() => runExperiment({
    schemaVersion: MODEL_SCHEMA,
    kind: "inverse_square",
    mu: Number.NaN,
  }, ECCENTRIC_EXPERIMENT_ID), /MU_OUT_OF_RANGE/);
});

test("trajectory outputs are immutable snapshots", () => {
  const run = runExperiment(CANONICAL_COMPILATION.model, CIRCULAR_EXPERIMENT_ID);
  assert.equal(Object.isFrozen(run), true);
  assert.equal(Object.isFrozen(run.candidatePrimary), true);
  assert.equal(Object.isFrozen(run.candidatePrimary.samples), true);
  assert.equal(Object.isFrozen(run.candidatePrimary.samples[0]), true);
  assert.throws(() => {
    (run.candidatePrimary.samples[0] as { x: number }).x = 999;
  }, TypeError);
});

test("position RMSE refuses unequal sample arrays", () => {
  assert.throws(() => positionRmse([{ x: 0, y: 0 }], []), /SAMPLE_LENGTH_MISMATCH/);
});

test("deterministic engine source has no external AI SDK or network dependency", async () => {
  const source = await readFile(new URL("../lib/noether/engine.ts", import.meta.url), "utf8");
  assert.equal(/from\s+["']openai["']|fetch\s*\(|https?:\/\//i.test(source), false);
});
