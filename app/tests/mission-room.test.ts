import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  MISSION_BRANCHES,
  buildMissionBranches,
} from "../app/mission/mission-scenarios.ts";

const labUrl = new URL("../app/mission/mission-lab.tsx", import.meta.url);
const sceneUrl = new URL("../app/mission/flight-scene.tsx", import.meta.url);
const scenariosUrl = new URL("../app/mission/mission-scenarios.ts", import.meta.url);
const runtimeUrl = new URL("../lib/mission/live-runtime.ts", import.meta.url);
const pageUrl = new URL("../app/mission/page.tsx", import.meta.url);

function closeTo(actual: number, expected: number, tolerance: number, label: string): void {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} ± ${tolerance}, got ${actual}`,
  );
}

test("the prior deterministic ±5 m/s ensemble remains a frozen regression reference", () => {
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
});

test("mission sources contain no legacy media, unsafe HTML, analytics, or nondeterminism", async () => {
  const sources = await Promise.all(
    [labUrl, sceneUrl, scenariosUrl, runtimeUrl, pageUrl]
      .map((url) => readFile(url, "utf8")),
  );
  const joined = sources.join("\n");
  assert.equal(
    /\.mp3\b|interstellar|notimeforcaution|vercel\/analytics|fonts\.googleapis|innerHTML|dangerouslySetInnerHTML|new\s+Image\s*\(|Math\.random/iu.test(joined),
    false,
  );
});

