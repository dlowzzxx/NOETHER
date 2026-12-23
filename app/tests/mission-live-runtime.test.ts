import assert from "node:assert/strict";
import test from "node:test";

import {
  GUIDED_PHASE_COPY,
  GUIDED_PHASE_ORDER,
  GUIDED_MISSION_TIMES,
  advanceGuidedMission,
  createGuidedMissionRuntime,
  guidedPhaseOrdinal,
  interpolateGuidedMissionState,
  stepGuidedMission,
} from "../lib/mission/live-runtime.ts";

function eventIds(runtime: ReturnType<typeof createGuidedMissionRuntime>): string[] {
  return runtime.events.map((event) => event.id);
}

function closeTo(actual: number, expected: number, tolerance: number, label: string): void {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} ± ${tolerance}, got ${actual}`,
  );
}

test("guided runtime applies PRM and TLI exactly once at frozen boundaries", () => {
  const initial = createGuidedMissionRuntime();
  const prm = advanceGuidedMission(
    initial,
    GUIDED_MISSION_TIMES.prmIgnitionSeconds,
  ).runtime;

  assert.equal(prm.state.elapsedSeconds, GUIDED_MISSION_TIMES.prmIgnitionSeconds);
  assert.equal(prm.phase, "PRM_BURN");
  assert.equal(eventIds(prm).filter((id) => id === "PRM_IGNITION").length, 1);

  const tli = advanceGuidedMission(
    prm,
    GUIDED_MISSION_TIMES.tliCompleteSeconds - prm.state.elapsedSeconds,
  ).runtime;
  assert.equal(tli.state.elapsedSeconds, GUIDED_MISSION_TIMES.tliCompleteSeconds);
  assert.equal(tli.phase, "OUTBOUND");
  assert.equal(eventIds(tli).filter((id) => id === "TLI_IGNITION").length, 1);
  assert.equal(eventIds(tli).filter((id) => id === "TLI_COMPLETE").length, 1);
  closeTo(tli.deliveredTliDeltaVMps, 450, 1e-9, "delivered TLI delta-v");
});

test("UI batching cannot change the guided physics schedule", () => {
  const whole = advanceGuidedMission(createGuidedMissionRuntime(), 74_000).runtime;
  let chunked = createGuidedMissionRuntime();
  for (let index = 0; index < 100; index += 1) {
    chunked = advanceGuidedMission(chunked, 740).runtime;
  }

  assert.deepEqual(chunked, whole);
  assert.equal(whole.state.elapsedSeconds, 74_000);
  assert.equal(whole.phase, "OUTBOUND");
});

test("a capped frame retains model debt and draining it reproduces an uncapped run", () => {
  const initial = createGuidedMissionRuntime();
  const direct = advanceGuidedMission(initial, 10_000).runtime;
  const capped = advanceGuidedMission(initial, 10_000, 1);

  assert.equal(capped.caughtUp, false);
  assert.ok(capped.runtime.pendingModelSeconds > 9_000);

  const drained = advanceGuidedMission(capped.runtime, 0).runtime;
  assert.deepEqual(drained, direct);
});

test("nominal and plus branches reach a scoped reentry boundary; minus reports timeout honestly", () => {
  const nominal = advanceGuidedMission(
    createGuidedMissionRuntime("nominal"),
    1_200_000,
  ).runtime;
  const plus = advanceGuidedMission(
    createGuidedMissionRuntime("plus"),
    1_200_000,
  ).runtime;
  const minus = advanceGuidedMission(
    createGuidedMissionRuntime("minus"),
    1_200_000,
  ).runtime;

  for (const runtime of [nominal, plus]) {
    assert.equal(runtime.status, "REENTRY_APPROACH_REACHED");
    assert.equal(runtime.phase, "REENTRY_APPROACH");
    assert.deepEqual(eventIds(runtime).slice(-2), ["REENTRY_APPROACH", "SCOPED_COMPLETE"]);
    assert.ok(runtime.passedLunarFlyby);
    assert.ok(runtime.exitedLunarSphere);
  }
  assert.equal(minus.status, "TIMEOUT");
  assert.equal(eventIds(minus).at(-1), "TIMEOUT");
  assert.ok(minus.passedLunarFlyby);
});

test("single-step and render interpolation are pure and preserve model authority", () => {
  const initial = createGuidedMissionRuntime();
  const snapshot = structuredClone(initial);
  const stepped = stepGuidedMission(initial);

  assert.deepEqual(initial, snapshot);
  assert.equal(stepped.steps, 1);
  assert.equal(stepped.state.elapsedSeconds, 10);

  const withDebt = advanceGuidedMission(initial, 5).runtime;
  const beforeInterpolation = structuredClone(withDebt);
  const display = interpolateGuidedMissionState(withDebt);
  assert.deepEqual(withDebt, beforeInterpolation);
  assert.equal(display.elapsedSeconds, 5);
  assert.equal(withDebt.state.elapsedSeconds, 0);
});

test("invalid model budgets and step caps are rejected", () => {
  const runtime = createGuidedMissionRuntime();
  assert.throws(() => advanceGuidedMission(runtime, -1), /MODEL_BUDGET/u);
  assert.throws(() => advanceGuidedMission(runtime, Number.NaN), /MODEL_BUDGET/u);
  assert.throws(() => advanceGuidedMission(runtime, 1, 0), /MAX_STEPS/u);
});

test("learner-facing burn phases explain PRM and TLI in plain language", () => {
  assert.equal(GUIDED_PHASE_COPY.PRM_COUNTDOWN.title, "Perigee raise countdown");
  assert.match(GUIDED_PHASE_COPY.PRM_BURN.why, /perigee raise maneuver \(PRM\)/u);
  assert.equal(GUIDED_PHASE_COPY.TLI_COUNTDOWN.title, "Moon-transfer burn countdown");
  assert.match(GUIDED_PHASE_COPY.TLI_COUNTDOWN.why, /trans-lunar injection \(TLI\)/u);
});

test("presentation phase numbers follow phases rather than event count", () => {
  assert.equal(GUIDED_PHASE_ORDER.length, 11);
  assert.equal(new Set(GUIDED_PHASE_ORDER).size, GUIDED_PHASE_ORDER.length);
  GUIDED_PHASE_ORDER.forEach((phase, index) => {
    assert.equal(guidedPhaseOrdinal(phase), index + 1);
  });
});
