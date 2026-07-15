import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  MISSION_BRANCHES,
  buildMissionBranches,
} from "../app/mission/mission-scenarios.ts";

const labUrl = new URL("../app/mission/mission-lab.tsx", import.meta.url);
const canvasUrl = new URL("../app/mission/mission-canvas.tsx", import.meta.url);
const scenariosUrl = new URL("../app/mission/mission-scenarios.ts", import.meta.url);
const cssUrl = new URL("../app/mission/mission.module.css", import.meta.url);
const pageUrl = new URL("../app/mission/page.tsx", import.meta.url);

function closeTo(actual: number, expected: number, tolerance: number, label: string): void {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} ± ${tolerance}, got ${actual}`,
  );
}

test("the deterministic ±5 m/s ensemble is frozen and reproducible", () => {
  const rebuilt = buildMissionBranches();
  assert.deepEqual(rebuilt, MISSION_BRANCHES);
  assert.deepEqual(
    MISSION_BRANCHES.map((branch) => [
      branch.id,
      branch.deltaFromNominalMps,
      branch.transLunarDvMps,
      branch.outcome,
    ]),
    [
      ["minus", -5, 445, "ARRIVE"],
      ["nominal", 0, 450, "RETURN"],
      ["plus", 5, 455, "RETURN"],
    ],
  );
  closeTo(MISSION_BRANCHES[0].minMoonAltitudeKm, 1_164.0525, 0.01, "minus lunar altitude");
  closeTo(MISSION_BRANCHES[1].minMoonAltitudeKm, 7_552.8602, 0.01, "nominal lunar altitude");
  closeTo(MISSION_BRANCHES[2].minMoonAltitudeKm, 13_696.0350, 0.01, "plus lunar altitude");
  assert.equal(MISSION_BRANCHES[0].endReason, "MODEL_HORIZON");
  assert.equal(MISSION_BRANCHES[1].endReason, "EARTH_RADIUS_CROSSING");
  assert.equal(MISSION_BRANCHES[2].endReason, "EARTH_RADIUS_CROSSING");

  for (const branch of MISSION_BRANCHES) {
    assert.ok(branch.path.length > 100, branch.id);
    assert.equal(branch.path[0].elapsedSeconds, 0);
    for (let index = 0; index < branch.path.length; index += 1) {
      const point = branch.path[index];
      assert.equal([point.elapsedSeconds, point.xM, point.yM].every(Number.isFinite), true);
      if (index > 0) assert.ok(point.elapsedSeconds > branch.path[index - 1].elapsedSeconds);
    }
  }
});

test("the room enforces learner commitment before model and NASA reveal", async () => {
  const lab = await readFile(labUrl, "utf8");

  assert.match(lab, /MuseumHeader/);
  assert.match(lab, /<Director/);
  assert.match(lab, /<RoomExit/);
  assert.match(lab, /room="mission"/);
  assert.match(lab, /BURN BRANCH/);
  assert.match(lab, /YOUR OUTCOME/);
  assert.match(lab, /ARRIVE[\s\S]*MISS[\s\S]*IMPACT[\s\S]*RETURN/);
  assert.match(lab, /COMMIT YOUR OUTCOME \/ REVEAL THREE FUTURES/);
  assert.match(lab, /revealed=\{phase !== "predict"\}/);
  assert.match(lab, /phase === "model"/);
  assert.match(lab, /OPEN THE NASA REFERENCE LANE/);
  assert.match(lab, /No trajectory, outcome, or NASA reference is present before commitment\./);
  assert.match(lab, /Prior simulator · rebuilt \+ NASA\/JSC reference/);
  assert.match(lab, /PRIOR SIMULATOR · APRIL 2026/);
  assert.match(lab, /RE-ENGINEERED \+ NASA REFERENCE · BUILD WEEK JULY 2026/);
  assert.match(
    lab,
    /Small choices branch under one law; good judgment keeps the model and evidence visible\./,
  );
});

test("model playback and its text equivalent expose every branch accessibly", async () => {
  const [lab, canvas] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(canvasUrl, "utf8"),
  ]);

  assert.match(lab, /"PAUSE"/);
  assert.match(lab, /STEP \+5%/);
  assert.match(lab, /Scrub the deterministic model replay/);
  assert.match(lab, /Text equivalent for all deterministic branches/);
  assert.match(lab, /Closest lunar altitude/);
  assert.match(canvas, /ResizeObserver/);
  assert.match(canvas, /devicePixelRatio/);
  assert.match(canvas, /requestAnimationFrame/);
  assert.match(canvas, /role="img"/);
  assert.match(canvas, /aria-describedby="mission-canvas-description"/);
  assert.match(canvas, /PLANAR EARTH–MOON FUTURES/);
});

test("NASA evidence stays scoped to range, speed, and a labeled EME2000 projection", async () => {
  const [lab, canvas] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(canvasUrl, "utf8"),
  ]);

  assert.match(lab, /\/data\/artemis-ii\/artemis-ii-eme2000\.v1\.json/);
  assert.match(lab, /EARTH-CENTER RANGE/);
  assert.match(lab, /EARTH-CENTER SPEED/);
  assert.match(lab, /Math\.hypot\(nasaSample\[2\], nasaSample\[3\], nasaSample\[4\]\)/);
  assert.match(lab, /Math\.hypot\(nasaSample\[5\], nasaSample\[6\], nasaSample\[7\]\)/);
  assert.match(lab, /EME2000 X–Y PROJECTION \/ REFERENCE ONLY/);
  assert.match(lab, /no position-error score is computed/);
  assert.match(canvas, /NASA-JSC EME2000 X–Y PROJECTION/);
  assert.doesNotMatch(`${lab}\n${canvas}`, /\bRMSE\b|positionRmse|naive.*error/iu);
  assert.doesNotMatch(lab, /fetch\s*\(\s*["']https?:|XMLHttpRequest|WebSocket/iu);
});

test("room sources contain no legacy media, remote assets, analytics, or nondeterminism", async () => {
  const sources = await Promise.all(
    [labUrl, canvasUrl, scenariosUrl, pageUrl].map((url) => readFile(url, "utf8")),
  );
  const joined = sources.join("\n");
  assert.equal(/\.mp3\b|interstellar|notimeforcaution|vercel\/analytics|fonts\.googleapis|innerHTML|dangerouslySetInnerHTML|new\s+Image\s*\(|Math\.random|https?:\/\//iu.test(joined), false);
});

test("module CSS supplies flat reduced-motion and one-column reflow paths", async () => {
  const css = await readFile(cssUrl, "utf8");
  const narrowStart = css.indexOf("@media (max-width: 960px)");
  const narrowEnd = css.indexOf("@media (max-width: 620px)");
  const narrowLayout = css.slice(narrowStart, narrowEnd);

  assert.match(css, /height:\s*100svh/);
  assert.match(css, /overflow-y:\s*auto/);
  assert.match(css, /max-width:\s*960px/);
  assert.match(css, /max-width:\s*620px/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /grid-template-columns:\s*1fr/);
  assert.match(
    narrowLayout,
    /\.shell\[data-phase="predict"\]\s+\.decisionPanel\s*\{[^}]*order:\s*-1;/,
    "narrow prediction controls must precede the sealed model instrument",
  );
  assert.doesNotMatch(css, /(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(/iu);
  assert.doesNotMatch(css, /box-shadow|text-shadow|backdrop-filter|filter\s*:/iu);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/iu);
});
