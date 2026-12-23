import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { DESIGN_COLORS, DESIGN_CSS_VARIABLES, withAlpha } from "../lib/design/tokens.ts";

const livingOrbitUrl = new URL("../components/workbench/living-orbit.tsx", import.meta.url);
const bottleneckUrl = new URL("../components/workbench/bottleneck-opening.tsx", import.meta.url);
const missionUrl = new URL("../app/mission/mission-canvas.tsx", import.meta.url);
const customMissionUrl = new URL("../app/mission/custom/custom-mission-canvas.tsx", import.meta.url);
const orbitUrl = new URL("../app/orbit/orbit-world.tsx", import.meta.url);
const cannonballUrl = new URL("../app/gravity/cannonball-canvas.tsx", import.meta.url);
const workbenchCssUrl = new URL("../components/workbench/workbench.module.css", import.meta.url);

test("authorship colors have one exact code source and CSS-variable bridge", () => {
  assert.deepEqual(DESIGN_COLORS, {
    night: "#11171b",
    nightDeep: "#0a0e11",
    nightLift: "#192126",
    nightRule: "#39464e",
    paper: "#f2eee4",
    paperMuted: "#b9b5ac",
    learner: "#f0c96a",
    gpt: "#7192ff",
    engine: "#d7f542",
    vermilion: "#ff715b",
    mint: "#6ed5b0",
  });
  assert.equal(DESIGN_CSS_VARIABLES["--learner"], DESIGN_COLORS.learner);
  assert.equal(DESIGN_CSS_VARIABLES["--gpt"], DESIGN_COLORS.gpt);
  assert.equal(DESIGN_CSS_VARIABLES["--engine"], DESIGN_COLORS.engine);
  assert.equal(DESIGN_CSS_VARIABLES["--vermilion"], DESIGN_COLORS.vermilion);
  assert.equal(withAlpha(DESIGN_COLORS.learner, .5), "rgba(240, 201, 106, 0.5)");
  assert.throws(() => withAlpha("not-a-color", .5), /Expected a six-digit hex color/);
});

test("every live canvas consumes the shared token and cinematic drawing bridge", async () => {
  const sources = await Promise.all([
    livingOrbitUrl, bottleneckUrl, missionUrl, customMissionUrl, orbitUrl, cannonballUrl,
  ].map((url) => readFile(url, "utf8")));
  for (const source of sources) {
    assert.match(source, /@\/lib\/design\/tokens/);
    assert.match(source, /@\/lib\/design\/canvas-kit/);
  }
  const joined = sources.join("\n");
  assert.doesNotMatch(joined, /#(?:f0c96a|7192ff|d7f542|ff715b|6ed5b0|f2eee4)/iu);
  assert.match(joined, /drawTrailWithDepth/);
  assert.match(joined, /drawStateGlow/);
  assert.match(joined, /CANVAS_EASING/);
  assert.match(joined, /YOUR BURN/);
});

test("DOM states preserve learner, GPT, engine, and source authorship after selection", async () => {
  const css = await readFile(workbenchCssUrl, "utf8");
  assert.match(css, /--human:\s*var\(--learner\)/);
  assert.match(css, /--ai:\s*var\(--gpt\)/);
  assert.match(css, /--measure:\s*var\(--engine\)/);
  assert.match(css, /data-actor="learner"\]\[data-selected="true"\]/);
  assert.match(css, /data-actor="engine"\]\[data-selected="true"\]/);
  assert.match(css, /data-actor="source"\]\[data-selected="true"\]/);
});
