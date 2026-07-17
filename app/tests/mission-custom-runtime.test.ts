import assert from "node:assert/strict";
import test from "node:test";

import {
  CUSTOM_MISSION_RUNTIME_LIMITS,
  advanceCustomMission,
  createCustomMissionRuntime,
  parseCustomMissionPlan,
  simulateCustomMissionPreview,
  stepCustomMission,
} from "../lib/mission/custom-runtime.ts";

const PLAN = Object.freeze({ ignitionDelayMinutes: 1, burnDeltaVMps: 3_000 });

function eventIds(runtime: ReturnType<typeof createCustomMissionRuntime>): string[] {
  return runtime.events.map((event) => event.id);
}

test("custom plan validation is strict, finite, integer, and bounded", () => {
  assert.deepEqual(parseCustomMissionPlan({
    ignitionDelayMinutes: 0,
    burnDeltaVMps: 0,
  }), { ignitionDelayMinutes: 0, burnDeltaVMps: 0 });
  assert.deepEqual(parseCustomMissionPlan({
    ignitionDelayMinutes: 180,
    burnDeltaVMps: 3_200,
  }), { ignitionDelayMinutes: 180, burnDeltaVMps: 3_200 });

  for (const invalid of [
    null,
    [],
    { ignitionDelayMinutes: 0 },
    { ignitionDelayMinutes: 0, burnDeltaVMps: 1, extra: true },
  ]) {
    assert.throws(() => parseCustomMissionPlan(invalid), /CUSTOM_PLAN/u);
  }
  for (const ignitionDelayMinutes of [-1, 181, 0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => parseCustomMissionPlan({
      ignitionDelayMinutes,
      burnDeltaVMps: 1,
    }), /IGNITION_DELAY/u);
  }
  for (const burnDeltaVMps of [-1, 3_201, 0.5, Number.NaN, Number.NEGATIVE_INFINITY]) {
    assert.throws(() => parseCustomMissionPlan({
      ignitionDelayMinutes: 1,
      burnDeltaVMps,
    }), /BURN_DELTA_V/u);
  }
});

test("one instantaneous prograde burn occurs exactly at the sealed delay, including zero", () => {
  const initial = createCustomMissionRuntime(PLAN);
  const before = advanceCustomMission(initial, 59).runtime;
  assert.equal(before.burnApplied, false);
  assert.equal(eventIds(before).includes("PROGRADE_BURN"), false);

  const atBoundary = advanceCustomMission(before, 1).runtime;
  assert.equal(atBoundary.state.elapsedSeconds, 60);
  assert.equal(atBoundary.burnApplied, true);
  assert.equal(atBoundary.deliveredDeltaVMps, 3_000);
  assert.equal(eventIds(atBoundary).filter((id) => id === "PROGRADE_BURN").length, 1);
  assert.equal(
    atBoundary.events.find((event) => event.id === "PROGRADE_BURN")?.elapsedSeconds,
    60,
  );

  const later = advanceCustomMission(atBoundary, 3_600).runtime;
  assert.equal(eventIds(later).filter((id) => id === "PROGRADE_BURN").length, 1);

  const zeroDelay = createCustomMissionRuntime({
    ignitionDelayMinutes: 0,
    burnDeltaVMps: 10,
  });
  assert.equal(zeroDelay.burnApplied, true);
  assert.equal(zeroDelay.events.at(-1)?.id, "PROGRADE_BURN");
  assert.equal(zeroDelay.events.at(-1)?.elapsedSeconds, 0);
});

test("preview branches deliver exact internal -5, 0, +5 offsets without clamping", () => {
  const preview = simulateCustomMissionPreview({
    ignitionDelayMinutes: 0,
    burnDeltaVMps: 0,
  });
  assert.equal(preview.branches.minus.runtime.commandedDeltaVMps, -5);
  assert.equal(preview.branches.minus.runtime.deliveredDeltaVMps, -5);
  assert.equal(preview.branches.nominal.runtime.deliveredDeltaVMps, 0);
  assert.equal(preview.branches.plus.runtime.deliveredDeltaVMps, 5);
  assert.deepEqual(
    [
      preview.branches.minus.offsetMps,
      preview.branches.nominal.offsetMps,
      preview.branches.plus.offsetMps,
    ],
    [-5, 0, 5],
  );
});

test("UI batching and warp size cannot change the custom physics schedule", () => {
  const whole = advanceCustomMission(createCustomMissionRuntime(PLAN), 50_000).runtime;
  let chunked = createCustomMissionRuntime(PLAN);
  for (let index = 0; index < 100; index += 1) {
    chunked = advanceCustomMission(chunked, 500).runtime;
  }
  assert.deepEqual(chunked, whole);

  const capped = advanceCustomMission(createCustomMissionRuntime(PLAN), 50_000, 1);
  assert.equal(capped.caughtUp, false);
  assert.ok(capped.runtime.pendingModelSeconds > 0);
  const drained = advanceCustomMission(capped.runtime, 0).runtime;
  assert.deepEqual(drained, whole);
});

test("single-step advances exactly one shared adaptive physics step", () => {
  const initial = createCustomMissionRuntime({
    ignitionDelayMinutes: 1,
    burnDeltaVMps: 0,
  });
  const snapshot = structuredClone(initial);
  const stepped = stepCustomMission(initial);
  assert.deepEqual(initial, snapshot);
  assert.equal(stepped.steps, 1);
  assert.equal(stepped.state.elapsedSeconds, 10);
});

test("preview is pure and its nominal branch exactly matches the executed nominal", () => {
  const mutablePlan = { ignitionDelayMinutes: 0, burnDeltaVMps: 3_200 };
  const before = structuredClone(mutablePlan);
  const preview = simulateCustomMissionPreview(mutablePlan);
  assert.deepEqual(mutablePlan, before);

  const executed = advanceCustomMission(
    createCustomMissionRuntime(mutablePlan),
    CUSTOM_MISSION_RUNTIME_LIMITS.horizonSeconds,
  ).runtime;
  assert.deepEqual(preview.branches.nominal.runtime, executed);
});

test("initial, burn, classified events, and terminal state all retain trail samples", () => {
  const runtime = advanceCustomMission(
    createCustomMissionRuntime({
      ignitionDelayMinutes: 180,
      burnDeltaVMps: 3_100,
    }),
    CUSTOM_MISSION_RUNTIME_LIMITS.horizonSeconds,
  ).runtime;
  assert.equal(runtime.status, "RETURN_300_KM_AFTER_FLYBY");
  assert.equal(runtime.events.at(0)?.id, "INITIAL_STATE");
  assert.deepEqual(
    runtime.events.map((event) => event.id),
    [
      "INITIAL_STATE",
      "PROGRADE_BURN",
      "LUNAR_MARKER_ENTRY",
      "LUNAR_FLYBY",
      "RETURN_300_KM_AFTER_FLYBY",
    ],
  );

  for (const event of runtime.events) {
    assert.ok(runtime.trail.some((point) => (
      point.eventId === event.id
      && point.elapsedSeconds === event.elapsedSeconds
      && point.xM === event.xM
      && point.yM === event.yM
    )), `missing trail sample for ${event.id}`);
  }
  assert.ok(runtime.trail.some((point) => point.kind === "INITIAL"));
  assert.ok(runtime.trail.some((point) => point.kind === "BURN"));
  assert.equal(runtime.trail.at(-1)?.kind, "TERMINAL");
});

test("the common classifier names every scoped terminal without inventing a landing", () => {
  const cases = [
    [{ ignitionDelayMinutes: 0, burnDeltaVMps: 3_000 }, "EARTH_RADIUS_CROSSING"],
    [{ ignitionDelayMinutes: 174, burnDeltaVMps: 3_110 }, "MOON_RADIUS_CROSSING"],
    [{ ignitionDelayMinutes: 180, burnDeltaVMps: 3_100 }, "RETURN_300_KM_AFTER_FLYBY"],
    [{ ignitionDelayMinutes: 0, burnDeltaVMps: 3_200 }, "OUTBOUND_BOUNDARY_REACHED"],
    [{ ignitionDelayMinutes: 0, burnDeltaVMps: 0 }, "HORIZON_REACHED"],
  ] as const;

  for (const [plan, expectedStatus] of cases) {
    const runtime = advanceCustomMission(
      createCustomMissionRuntime(plan),
      CUSTOM_MISSION_RUNTIME_LIMITS.horizonSeconds,
    ).runtime;
    assert.equal(runtime.status, expectedStatus);
    assert.equal(runtime.events.at(-1)?.id, expectedStatus);
  }
});

test("runtime exposes only scoped classifications, never fabricated outcome labels", () => {
  const source = JSON.stringify(simulateCustomMissionPreview({
    ignitionDelayMinutes: 0,
    burnDeltaVMps: 3_200,
  })).toLowerCase();
  assert.doesNotMatch(source, /splashdown|nasa|certified|actual[- ]live/u);
});

test("invalid model budgets and step caps are rejected", () => {
  const runtime = createCustomMissionRuntime(PLAN);
  assert.throws(() => advanceCustomMission(runtime, -1), /MODEL_BUDGET/u);
  assert.throws(() => advanceCustomMission(runtime, Number.NaN), /MODEL_BUDGET/u);
  assert.throws(() => advanceCustomMission(runtime, 1, 0), /MAX_STEPS/u);
});
