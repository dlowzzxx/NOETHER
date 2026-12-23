import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path: string) => readFile(new URL(path, import.meta.url), "utf8");
const [lab, scene, stage] = await Promise.all([
  read("../app/mission/custom/custom-mission-lab.tsx"),
  read("../app/mission/flight-scene.tsx"),
  read("../components/scene/stage.tsx"),
]);

test("a preview is only drawn when it is shown and matches the plan being flown", () => {
  assert.match(lab, /previewVisible && preview && \(!runtime \|\|/);
  assert.match(lab, /preview\.plan\.ignitionDelayMinutes === runtime\.plan\.ignitionDelayMinutes/);
  assert.match(lab, /preview\.plan\.burnDeltaVMps === runtime\.plan\.burnDeltaVMps/);
  assert.match(lab, /if \(!planned\) return runtime \? /);
});

test("all three previewed flights are drawn from their exact paths, in different colours", () => {
  const colours = ["minus", "plus", "nominal"].map((name) => new RegExp(`points: ${name}\\.runtime\\.trail, color: (\\w+)`).exec(lab)?.[1]);
  assert.ok(colours.every(Boolean), String(colours));
  assert.equal(new Set(colours).size, 3);
});

test("the scene only draws: it never computes a flight of its own", () => {
  assert.doesNotMatch(scene, /simulateCustomMissionPreview|advanceCustomMission|createCustomMissionRuntime|advanceMission/);
  assert.match(scene, /trail\.points\.map\(\(point\) => place\(point\.xM, point\.yM\)\)/);
});

test("reduced motion stops the drifting camera but still draws every new state", () => {
  assert.match(stage, /const frozen = paused \|\| still;/);
  assert.match(stage, /useEffect\(\(\) => \{ live\.current = props; wake\.current = 40; \}\);/);
  assert.match(stage, /prefers-reduced-motion: reduce/);
});

test("Earth and the Moon keep their true sizes and distance, and the burn is marked", () => {
  assert.match(scene, /MISSION_CONSTANTS\.earthRadiusM/);
  assert.match(scene, /MISSION_CONSTANTS\.moonRadiusM/);
  assert.match(scene, /MISSION_CONSTANTS\.earthMoonDistanceM/);
  assert.match(lab, /PROGRADE_BURN/);
  assert.match(lab, /runtime\?\.events/);
});

test("mouse, touch, pinch, wheel, keyboard and the follow buttons all move the camera", () => {
  for (const control of [/setPointerCapture/, /held\.size === 2/, /"wheel", wheel/, /ArrowLeft/, /ArrowUp/, /Home: reset/, /"dblclick", reset/, /tabIndex=\{0\}/]) assert.match(stage, control);
  assert.match(lab, /aria-label="Follow"/);
  for (const view of ["orion", "earth", "moon", "fit"]) assert.match(scene + lab, new RegExp(`"${view}"`));
});

test("the page never claims to show live NASA data", () => {
  assert.doesNotMatch(scene + lab, /live NASA|NASA-certified|actual mission telemetry/iu);
});
