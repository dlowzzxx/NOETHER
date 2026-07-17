import assert from "node:assert/strict";
import test from "node:test";

import { GUIDED_CAMERA_CUES, guidedCameraTarget } from "../lib/mission/camera-director.ts";
import { GUIDED_PHASE_ORDER } from "../lib/mission/live-runtime.ts";

test("every guided phase has one total editorial camera cue", () => {
  assert.deepEqual(Object.keys(GUIDED_CAMERA_CUES), GUIDED_PHASE_ORDER);
  for (const phase of GUIDED_PHASE_ORDER) {
    assert.ok(["orion", "earth", "moon", "fit"].includes(guidedCameraTarget(phase)));
  }
});

test("camera cues follow the mission story without inventing a physics phase", () => {
  assert.equal(guidedCameraTarget("PARKING_ORBIT"), "orion");
  assert.equal(guidedCameraTarget("OUTBOUND"), "fit");
  assert.equal(guidedCameraTarget("LUNAR_SPHERE_ENTRY"), "moon");
  assert.equal(guidedCameraTarget("REENTRY_APPROACH"), "earth");
});
