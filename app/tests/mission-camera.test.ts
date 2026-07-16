import assert from "node:assert/strict";
import test from "node:test";

import {
  createMissionCamera,
  fitMissionCamera,
  followMissionCamera,
  offscreenPointer,
  panMissionCamera,
  screenToWorld,
  worldToScreen,
  zoomMissionCameraAt,
} from "../lib/mission/camera.ts";
import { createMissionState } from "../lib/mission/physics.ts";

const viewport = Object.freeze({ width: 1_000, height: 600 });

function closeTo(actual: number, expected: number, tolerance = 1e-7): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
}

test("camera world and screen transforms round-trip", () => {
  const state = createMissionState();
  const camera = createMissionCamera(state);
  const world = { x: 12_345_678, y: -9_876_543 };
  const screen = worldToScreen(world, camera, viewport);
  const recovered = screenToWorld(screen, camera, viewport);
  closeTo(recovered.x, world.x);
  closeTo(recovered.y, world.y);
});

test("cursor-anchored zoom keeps the selected world point fixed", () => {
  const state = createMissionState();
  const camera = createMissionCamera(state);
  const anchor = { x: 183, y: 411 };
  const before = screenToWorld(anchor, camera, viewport);
  const zoomed = zoomMissionCameraAt(camera, 0.5, anchor, viewport);
  const after = screenToWorld(anchor, zoomed, viewport);

  closeTo(after.x, before.x);
  closeTo(after.y, before.y);
  assert.equal(zoomed.target, "free");
  assert.ok(zoomed.metersPerPixel < camera.metersPerPixel);
});

test("manual pan releases follow and follow targets track live bodies", () => {
  const state = createMissionState();
  const camera = createMissionCamera(state, "orion");
  const movedState = {
    ...state,
    spacecraft: { ...state.spacecraft, x: state.spacecraft.x + 2_000_000 },
  };
  const followed = followMissionCamera(camera, movedState, viewport);
  assert.equal(followed.centerX, movedState.spacecraft.x);
  assert.equal(followed.centerY, movedState.spacecraft.y);

  const panned = panMissionCamera(followed, 25, -12);
  assert.equal(panned.target, "free");
  assert.notEqual(panned.centerX, followed.centerX);
  assert.notEqual(panned.centerY, followed.centerY);
});

test("fit camera places Earth, Moon, and Orion inside the padded viewport", () => {
  const state = createMissionState();
  const camera = fitMissionCamera(state, viewport);
  for (const point of [{ x: 0, y: 0 }, state.moon, state.spacecraft]) {
    const screen = worldToScreen(point, camera, viewport);
    assert.ok(screen.x >= 50 && screen.x <= viewport.width - 50, `${screen.x}`);
    assert.ok(screen.y >= 50 && screen.y <= viewport.height - 50, `${screen.y}`);
  }
  assert.equal(camera.target, "fit");
});

test("offscreen pointers land on an edge and visible points stay unmarked", () => {
  const right = offscreenPointer({ x: 5_000, y: 250 }, viewport, 40);
  assert.equal(right.visible, true);
  closeTo(right.x, viewport.width - 40);
  assert.ok(right.y >= 40 && right.y <= viewport.height - 40);

  const inside = offscreenPointer({ x: 500, y: 300 }, viewport, 40);
  assert.equal(inside.visible, false);
  assert.equal(inside.x, 500);
  assert.equal(inside.y, 300);
});
