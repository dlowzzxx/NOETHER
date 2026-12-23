import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const canvasUrl = new URL(
  "../app/mission/custom/custom-mission-canvas.tsx",
  import.meta.url,
);

test("custom mission canvas consumes nullable runtime and explicitly revealed preview props", async () => {
  const source = await readFile(canvasUrl, "utf8");

  assert.match(source, /runtime: CustomMissionRuntime \| null/);
  assert.match(source, /preview: CustomMissionPreview \| null/);
  assert.match(source, /showPreview: boolean/);
  assert.match(source, /if \(!showPreview \|\| !preview\) return null/);
  assert.match(source, /preview\.plan\.ignitionDelayMinutes === runtime\.plan\.ignitionDelayMinutes/);
  assert.match(source, /preview\.plan\.burnDeltaVMps === runtime\.plan\.burnDeltaVMps/);
  assert.doesNotMatch(source, /simulateCustomMissionPreview|advanceCustomMission|createCustomMissionRuntime/);
});

test("preview branches stay sealed until supplied and all exact trajectories are distinct", async () => {
  const source = await readFile(canvasUrl, "utf8");

  assert.match(source, /if \(revealedPreview\)/);
  assert.match(source, /revealedPreview\.branches\.minus\.runtime\.trail/);
  assert.match(source, /revealedPreview\.branches\.nominal\.runtime\.trail/);
  assert.match(source, /revealedPreview\.branches\.plus\.runtime\.trail/);
  assert.match(source, /dash: \[4, 7\]/);
  assert.match(source, /dash: \[2, 5\]/);
  assert.match(source, /dash: \[9, 6\]/);
});

test("scientific state survives reduced motion while decoration is frozen", async () => {
  const source = await readFile(canvasUrl, "utf8");

  assert.match(source, /const starDrift = reducedMotion \? 0/);
  assert.match(source, /context\.lineDashOffset = reducedMotion \? 0/);
  assert.match(source, /if \(runtime\) \{\s*drawTrail\(context, runtime\.trail/u);
  assert.doesNotMatch(source, /!reducedMotion\s*&&[^;]*runtime\.trail/u);
  assert.match(source, /trail is scientific state, never decorative motion/i);
});

test("the world renders bodies, events, offscreen cues, and existing canvas styling", async () => {
  const source = await readFile(canvasUrl, "utf8");

  assert.match(source, /MISSION_CONSTANTS\.earthRadiusM/);
  assert.match(source, /MISSION_CONSTANTS\.moonRadiusM/);
  assert.match(source, /runtime\?\.events/);
  assert.match(source, /PROGRADE_BURN/);
  assert.match(source, /drawOffscreenPointer\(context, earthScreen[^\n]*"EARTH"/);
  assert.match(source, /drawOffscreenPointer\(context, moonScreen[^\n]*"MOON"/);
  assert.match(source, /drawOffscreenPointer\(context, orionScreen[^\n]*"ORION"/);
  assert.match(source, /className=\{styles\.canvas\}/);
});

test("pointer, pinch, wheel, keyboard, follow, and fit camera controls remain live", async () => {
  const source = await readFile(canvasUrl, "utf8");

  assert.match(source, /setPointerCapture/);
  assert.match(source, /gestureFrom/);
  assert.match(source, /panMissionCamera/);
  assert.match(source, /zoomMissionCameraAt/);
  assert.match(source, /followMissionCamera/);
  assert.match(source, /selectCameraTarget\("fit"\)/);
  assert.match(source, /selectCameraTarget\("orion"\)/);
  assert.match(source, /selectCameraTarget\("earth"\)/);
  assert.match(source, /selectCameraTarget\("moon"\)/);
  assert.match(source, /CUSTOM_CAMERA_TARGETS\.map/);
  assert.match(source, /aria-label="Custom flight camera targets"/);
  assert.match(source, /tabIndex=\{0\}/);
});

test("the semantic label is honest about scope and controls", async () => {
  const source = await readFile(canvasUrl, "utf8");

  assert.match(source, /aria-label="Interactive 2D educational Earth-Moon model, not NASA flight telemetry\./);
  assert.match(source, /Drag to pan; wheel or pinch to zoom/);
  assert.match(source, /aria-describedby="custom-mission-semantic-state"/);
  assert.doesNotMatch(source, /live NASA|NASA-certified|actual mission telemetry/iu);
});
