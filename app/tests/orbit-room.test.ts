import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path: string) => readFile(new URL(path, import.meta.url), "utf8");
const [scene, stage, lab] = await Promise.all([read("../app/orbit/test-scene.tsx"), read("../components/scene/stage.tsx"), read("../app/orbit/orbit-lab.tsx")]);

test("the launch point and its speed can both be dragged, inside the allowed range", () => {
  assert.match(scene, /near\(at\(velocityHandleTip\(initialState\)\)\)/);
  assert.match(scene, /near\(at\(initialState\)\)/);
  assert.match(scene, /clamp\(next\.vx, -4\.5, 4\.5\)/);
  assert.match(scene, /clamp\(point\.x, -2\.5, 2\.5\)/);
  assert.match(scene, /grab=\{grab\}/);
});

test("the view turns, zooms and follows by mouse, touch or keyboard", () => {
  for (const control of [/setPointerCapture/, /held\.size === 2/, /"wheel", wheel/, /ArrowLeft/, /tabIndex=\{0\}/]) assert.match(stage, control);
  assert.match(lab, /Follow the satellite/);
});
