import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import type { FixedPinnExport } from "../lib/conservation/fixed-pinn.ts";
import {
  COARSE_STEPS,
  CONVERGED_STEPS,
  FITTED_HIGH_E_SCENARIO,
  analyticEllipticState,
  buildAnalyticTrace,
  buildReferenceBundle,
  comparisonMetrics,
  earthRadiusNormalized,
  evaluatePriorPinn,
  integrateVelocityVerlet,
  maxTracePositionDifference,
  orbitScenarioById,
  screenToWorld,
  worldToScreen,
  type OrbitState,
  type OrbitViewport,
} from "../lib/orbit/index.ts";

const modelUrl = new URL("../public/data/pinn/models/highly_elliptical.v1.json", import.meta.url);

async function loadModel(): Promise<FixedPinnExport> {
  return JSON.parse(await readFile(modelUrl, "utf8")) as FixedPinnExport;
}

function closeTo(actual: number, expected: number, tolerance: number, label: string): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: expected ${expected}, got ${actual}`);
}

test("analytic propagation accepts arbitrary bound initial phase and returns the exact epoch state", () => {
  const canonical = FITTED_HIGH_E_SCENARIO.initialState;
  const shifted = analyticEllipticState(canonical, 0.73);
  const atEpoch = analyticEllipticState(shifted, 0);
  const continuedFromShift = analyticEllipticState(shifted, 0.41);
  const continuedFromCanonical = analyticEllipticState(canonical, 1.14);
  closeTo(atEpoch.x, shifted.x, 2e-13, "x");
  closeTo(atEpoch.y, shifted.y, 2e-13, "y");
  closeTo(atEpoch.vx, shifted.vx, 2e-13, "vx");
  closeTo(atEpoch.vy, shifted.vy, 2e-13, "vy");
  closeTo(continuedFromShift.x, continuedFromCanonical.x, 3e-13, "continued x");
  closeTo(continuedFromShift.y, continuedFromCanonical.y, 3e-13, "continued y");
  closeTo(continuedFromShift.vx, continuedFromCanonical.vx, 3e-13, "continued vx");
  closeTo(continuedFromShift.vy, continuedFromCanonical.vy, 3e-13, "continued vy");
});

test("high-resolution arbitrary-state Verlet converges toward analytic Kepler", () => {
  const scenario = FITTED_HIGH_E_SCENARIO;
  const earthRadius = earthRadiusNormalized(scenario);
  const analytic = buildAnalyticTrace(scenario.initialState, scenario.durationNormalized, 721, earthRadius);
  const coarse = integrateVelocityVerlet(
    scenario.initialState,
    scenario.durationNormalized,
    COARSE_STEPS,
    721,
    earthRadius,
    "deliberately_coarse",
  );
  const converged = integrateVelocityVerlet(
    scenario.initialState,
    scenario.durationNormalized,
    CONVERGED_STEPS,
    721,
    earthRadius,
    "converged_cross_check",
  );
  const coarseError = maxTracePositionDifference(coarse, analytic);
  const convergedError = maxTracePositionDifference(converged, analytic);
  assert.ok(convergedError < coarseError / 20, `${convergedError} should be much smaller than ${coarseError}`);
  assert.equal(converged.physicalDomain, "exterior");
});

test("the prior direct trajectory PINN refuses every learner-modified initial condition", async () => {
  const model = await loadModel();
  const changed: OrbitState = { ...FITTED_HIGH_E_SCENARIO.initialState, vy: FITTED_HIGH_E_SCENARIO.initialState.vy + 0.01 };
  const run = evaluatePriorPinn(model, {
    scenarioId: FITTED_HIGH_E_SCENARIO.id,
    initialState: changed,
    initialStateSource: "learner_modified",
  });
  assert.equal(run.status, "refused");
  assert.equal(run.code, "INITIAL_CONDITION_UNSUPPORTED");
  assert.ok(!("trace" in run), "a refusal must not leak a candidate trajectory");

  const exactButLearnerOwned = evaluatePriorPinn(model, {
    scenarioId: FITTED_HIGH_E_SCENARIO.id,
    initialState: FITTED_HIGH_E_SCENARIO.initialState,
    initialStateSource: "learner_modified",
  });
  assert.equal(exactButLearnerOwned.status, "refused", "support is an input-contract fact, not a fuzzy state tolerance");
});

test("the exact frozen launch evaluates real weights and exposes recomputed residuals", async () => {
  const model = await loadModel();
  const run = evaluatePriorPinn(model, {
    scenarioId: FITTED_HIGH_E_SCENARIO.id,
    initialState: FITTED_HIGH_E_SCENARIO.initialState,
    initialStateSource: "frozen_export",
    sampleCount: 181,
  });
  assert.equal(run.status, "ready");
  assert.equal(run.trace.source, "prior_frozen_weights");
  assert.equal(run.trace.samples.length, 181);
  assert.ok(run.trace.samples.every((sample) => Number.isFinite(sample.residualNorm)));
  assert.ok(run.trace.samples.some((sample) => sample.residualNorm > 0));
});

test("benchmark and physical-domain sabotage change blame, not model truth", () => {
  const broken = orbitScenarioById("earth-crossing-sabotage");
  const trusted = buildReferenceBundle(broken.initialState, broken, "trusted");
  const coarse = buildReferenceBundle(broken.initialState, broken, "coarse_sabotage");
  assert.equal(trusted.primary.physicalDomain, "intersects_earth");
  assert.equal(coarse.primary.physicalDomain, "intersects_earth");
  assert.equal(coarse.primary.quality, "deliberately_coarse");
  assert.ok((coarse.maxNumericalVsAnalytic ?? 0) > (trusted.maxNumericalVsAnalytic ?? Infinity));
});

test("comparison metrics disappear instead of scoring a refused PINN", async () => {
  const model = await loadModel();
  const scenario = orbitScenarioById("circular-new-launch");
  const reference = buildReferenceBundle(scenario.initialState, scenario).primary;
  const refused = evaluatePriorPinn(model, {
    scenarioId: scenario.id,
    initialState: scenario.initialState,
    initialStateSource: "scenario_pack",
  });
  const metrics = comparisonMetrics(reference, refused, scenario.initialState, 100);
  assert.equal(metrics.currentPositionError, null);
  assert.equal(metrics.currentPriorEnergyDriftPct, null);
  assert.equal(metrics.currentResidualNorm, null);
  assert.ok(Number.isFinite(metrics.currentReferenceEnergyDriftPct));
});

test("canvas camera transforms round-trip for pointer and keyboard equivalents", () => {
  const viewport: OrbitViewport = { width: 940, height: 610, center: { x: 0.2, y: -0.4 }, scale: 173 };
  const world = { x: -0.73, y: 1.18 };
  const screen = worldToScreen(world, viewport);
  const recovered = screenToWorld(screen, viewport);
  closeTo(recovered.x, world.x, 1e-12, "round-trip x");
  closeTo(recovered.y, world.y, 1e-12, "round-trip y");
});
