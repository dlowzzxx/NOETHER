import assert from "node:assert/strict";
import test from "node:test";

import {
  SCHWARZSCHILD_LIGHT_FACTS,
  simulateSchwarzschildLightRay,
} from "../lib/gravity/light-bending.ts";

test("Schwarzschild light-ray integrator brackets the analytic capture edge", () => {
  const captured = simulateSchwarzschildLightRay(2.59);
  const escaped = simulateSchwarzschildLightRay(2.605);
  assert.equal(captured.outcome, "captured");
  assert.equal(escaped.outcome, "escaped");
  assert.ok(SCHWARZSCHILD_LIGHT_FACTS.criticalImpactParameterRs > 2.59);
  assert.ok(SCHWARZSCHILD_LIGHT_FACTS.criticalImpactParameterRs < 2.605);
});

test("far and near-critical rays remain finite and expose their closest approach", () => {
  const far = simulateSchwarzschildLightRay(6);
  const near = simulateSchwarzschildLightRay(2.62);
  assert.equal(far.outcome, "escaped");
  assert.equal(near.outcome, "escaped");
  assert.ok(far.closestRadiusRs > near.closestRadiusRs);
  for (const trace of [far, near]) {
    assert.ok(trace.points.length > 100);
    assert.ok(trace.points.every((point) => Number.isFinite(point.xM) && Number.isFinite(point.yM)));
  }
});

test("light-ray inputs fail closed outside the bounded learning instrument", () => {
  assert.throws(() => simulateSchwarzschildLightRay(0.59), /OUT_OF_RANGE/);
  assert.throws(() => simulateSchwarzschildLightRay(Number.NaN), /OUT_OF_RANGE/);
});
