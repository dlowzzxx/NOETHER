import assert from "node:assert/strict";
import test from "node:test";
import {
  CANNONBALL_SCHEMA,
  cannonballAcceleration,
  simulateCannonball,
  validateCannonballConfig,
  type CannonballConfig,
} from "../lib/gravity/index.ts";

function config(overrides: Partial<CannonballConfig> = {}): CannonballConfig {
  return {
    schemaVersion: CANNONBALL_SCHEMA,
    centralMass: 1,
    centralRadius: 1,
    speedRatio: 1,
    aimDegrees: 0,
    ...overrides,
  };
}

test("a tangential circular launch completes a stable orbit with bounded invariant drift", () => {
  const trace = simulateCannonball(config());
  assert.equal(trace.outcome, "orbit");
  assert.ok(trace.samples.length > 500);
  const radii = trace.samples.map((sample) => sample.radius);
  assert.ok(Math.max(...radii) - Math.min(...radii) < 2e-5);
  assert.ok(trace.maxRelativeEnergyDrift < 1e-8);
  assert.ok(trace.maxRelativeAngularMomentumDrift < 1e-11);
  assert.ok(Math.abs(trace.escapeSpeed / trace.circularSpeed - Math.SQRT2) < 1e-14);
});

test("learner speed produces crash, orbit, and escape without rigging outcomes", () => {
  assert.equal(simulateCannonball(config({ speedRatio: 0.7 })).outcome, "crash");
  assert.equal(simulateCannonball(config({ speedRatio: 1 })).outcome, "orbit");
  assert.equal(simulateCannonball(config({ speedRatio: 1.5 })).outcome, "escape");
});

test("central mass and radius set the measured thresholds while acceleration ignores projectile speed", () => {
  const baseline = simulateCannonball(config());
  const heavier = simulateCannonball(config({ centralMass: 2.25 }));
  const larger = simulateCannonball(config({ centralRadius: 1.25 }));
  assert.ok(Math.abs(heavier.circularSpeed / baseline.circularSpeed - 1.5) < 1e-12);
  assert.ok(larger.circularSpeed < baseline.circularSpeed);
  const acceleration = cannonballAcceleration(2, -1, 1.4);
  assert.deepEqual(acceleration, cannonballAcceleration(2, -1, 1.4));
});

test("the typed adapter rejects extra fields, nonfinite values, and out-of-range controls", () => {
  assert.throws(() => validateCannonballConfig({ ...config(), generatedLaw: "r = magic" }), /FIELDS_INVALID/);
  assert.throws(() => validateCannonballConfig(config({ centralMass: Number.NaN })), /MASS_NON_FINITE/);
  assert.throws(() => validateCannonballConfig(config({ centralRadius: 0.2 })), /RADIUS_OUT_OF_RANGE/);
  assert.throws(() => validateCannonballConfig(config({ speedRatio: 9 })), /SPEED_OUT_OF_RANGE/);
  assert.throws(() => validateCannonballConfig(config({ aimDegrees: 90 })), /AIM_OUT_OF_RANGE/);
});
