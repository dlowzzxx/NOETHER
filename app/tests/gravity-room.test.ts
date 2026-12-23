import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const labUrl = new URL("../app/gravity/cannonball-lab.tsx", import.meta.url);
const canvasUrl = new URL("../app/gravity/cannonball-canvas.tsx", import.meta.url);
const cssUrl = new URL("../app/gravity/gravity.module.css", import.meta.url);
const visibilityLoopUrl = new URL("../lib/qa/visibility-safe-loop.ts", import.meta.url);
const pageUrl = new URL("../app/gravity/page.tsx", import.meta.url);
const workbenchUrl = new URL("../components/workbench/curiosity-workbench.tsx", import.meta.url);

test("Newton's Cannonball is a product route with direct aim and one dominant fire action", async () => {
  const [lab, canvas, page, workbench] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(canvasUrl, "utf8"),
    readFile(pageUrl, "utf8"),
    readFile(workbenchUrl, "utf8"),
  ]);
  assert.match(page, /<CannonballLab/);
  assert.match(workbench, /href="\/gravity">START WITH ONE SHOT/);
  assert.match(lab, /ONE OBJECT · ONE ACTION/);
  assert.match(lab, /FIRE · SPACE/);
  assert.match(canvas, /DRAG THE AMBER|Drag the amber arrow/i);
  assert.match(canvas, /onPointerDown/);
  assert.match(canvas, /setPointerCapture/);
  assert.match(canvas, /ArrowUp/);
  assert.match(canvas, /event\.key === " " \|\| event\.key === "Enter"/);
});

test("mass, radius, pull vectors, and numerical audit are earned after the first shot", async () => {
  const [lab, canvas] = await Promise.all([readFile(labUrl, "utf8"), readFile(canvasUrl, "utf8")]);
  assert.match(lab, /shots > 0 && <div className=\{styles\.earnedControls\}/);
  assert.match(lab, /CENTRAL MASS/);
  assert.match(lab, /BODY RADIUS/);
  assert.match(lab, /SHOW THE PULL/);
  assert.match(lab, /YOU EARNED THE THRESHOLDS/);
  assert.match(lab, /√2 × circular/);
  assert.match(lab, /changing launch speed does not change gravitational acceleration/);
  assert.match(canvas, /config\.centralMass \/ point\.radius \*\* 2/);
  assert.match(lab, /Velocity Verlet · fixed step/);
  assert.match(lab, /Energy drift/);
  assert.match(lab, /Angular momentum drift/);
});

test("the world states its regime boundary and preserves reduced-motion and hidden-tab control", async () => {
  const [lab, css, visibilityLoop] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(cssUrl, "utf8"),
    readFile(visibilityLoopUrl, "utf8"),
  ]);
  assert.match(lab, /startVisibilitySafeLoop/);
  assert.match(visibilityLoop, /document\.hidden/);
  assert.match(visibilityLoop, /setTimeout/);
  assert.match(visibilityLoop, /visibilitychange/);
  assert.match(lab, /prefers-reduced-motion: reduce/);
  assert.match(lab, />STEP<\/button>/);
  assert.match(lab, />SHOW RESULT<\/button>/);
  assert.match(lab, /Newtonian · planar · weak-field · no atmosphere/);
  assert.match(lab, /A black hole requires a different physical model/);
  assert.match(lab, /carryHref="\/gravity\/light"/);
  assert.match(lab, /varyLabel="Change the central mass"/);
  assert.doesNotMatch(lab, /black hole is this slider|hallucination valley|string theory explains/i);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /max-width:\s*820px/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(css, /(?:linear|radial|conic)-gradient\s*\(/i);
});
