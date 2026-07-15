import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  MISSION_CONSTANTS,
  NASA_ARTEMIS_II_SOURCE,
  PRIOR_GOLDEN_PROFILE,
  adaptiveTimestep,
  circularOrbitSpeed,
  classifyCollision,
  createMissionState,
  earthRelativeSpecificEnergy,
  evaluatePriorProfile,
  keplerianPeriod,
  propagateForDuration,
  radiusFromEarth,
} from "../lib/mission/index.ts";
import type {
  CompactNasaReference,
  KinematicState,
  MissionState,
  NasaReferenceManifest,
} from "../lib/mission/index.ts";

function closeTo(actual: number, expected: number, tolerance: number, label: string): void {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} ± ${tolerance}, got ${actual}`,
  );
}

function stateWithSpacecraft(
  spacecraft: KinematicState,
  base = createMissionState(),
): MissionState {
  return { ...base, spacecraft };
}

test("400 km LEO speed and period preserve the prior model constants", () => {
  const radiusM = MISSION_CONSTANTS.earthRadiusM + 400_000;
  closeTo(circularOrbitSpeed(radiusM), 7_672.4904132836, 1e-9, "LEO circular speed");
  closeTo(keplerianPeriod(radiusM), 5_544.93331673068, 1e-9, "LEO period");
});

test("trajectory propagation is deterministic and does not mutate its initial state", () => {
  const initial = createMissionState();
  const snapshot = structuredClone(initial);
  const first = propagateForDuration(initial, 18_000);
  const second = propagateForDuration(initial, 18_000);
  assert.deepEqual(first, second);
  assert.deepEqual(initial, snapshot);
  assert.equal(first.status, "OK");
  assert.ok(first.steps > 0);
});

test("one 400 km orbit keeps radial and Earth-relative energy drift bounded", () => {
  const initial = createMissionState();
  const initialRadiusM = radiusFromEarth(initial.spacecraft);
  const initialEnergy = earthRelativeSpecificEnergy(initial.spacecraft);
  const periodSeconds = keplerianPeriod(initialRadiusM);
  const propagated = propagateForDuration(initial, periodSeconds, 10);
  const finalRadiusM = radiusFromEarth(propagated.state.spacecraft);
  const finalEnergy = earthRelativeSpecificEnergy(propagated.state.spacecraft);
  const radialDriftM = Math.abs(finalRadiusM - initialRadiusM);
  const relativeEnergyDrift = Math.abs((finalEnergy - initialEnergy) / initialEnergy);

  assert.equal(propagated.status, "OK");
  assert.ok(radialDriftM < 1_000, `radial drift was ${radialDriftM} m`);
  assert.ok(relativeEnergyDrift < 1e-6, `relative energy drift was ${relativeEnergyDrift}`);
});

test("collision classification includes exact Earth and Moon boundaries", () => {
  const base = createMissionState();
  const earthBoundary = stateWithSpacecraft({
    x: MISSION_CONSTANTS.earthRadiusM,
    y: 0,
    vx: 0,
    vy: 0,
  }, base);
  const earthOutside = stateWithSpacecraft({
    x: MISSION_CONSTANTS.earthRadiusM + 1,
    y: 0,
    vx: 0,
    vy: 0,
  }, base);
  const moonBoundary = stateWithSpacecraft({
    x: base.moon.x + MISSION_CONSTANTS.moonRadiusM,
    y: base.moon.y,
    vx: 0,
    vy: 0,
  }, base);
  const moonOutside = stateWithSpacecraft({
    x: base.moon.x + MISSION_CONSTANTS.moonRadiusM + 1,
    y: base.moon.y,
    vx: 0,
    vy: 0,
  }, base);

  assert.equal(classifyCollision(earthBoundary), "CRASH_EARTH");
  assert.equal(classifyCollision(earthOutside), "OK");
  assert.equal(classifyCollision(moonBoundary), "CRASH_MOON");
  assert.equal(classifyCollision(moonOutside), "OK");
});

test("adaptive timestep preserves the prior 10/60/300 second thresholds", () => {
  const nearEarth = createMissionState();
  const nearMoon = stateWithSpacecraft({
    x: nearEarth.moon.x - 20_000_000,
    y: nearEarth.moon.y,
    vx: 0,
    vy: 0,
  }, nearEarth);
  const deepSpace = stateWithSpacecraft({ x: 100_000_000, y: 100_000_000, vx: 0, vy: 0 }, nearEarth);

  assert.equal(adaptiveTimestep(nearEarth), 10);
  assert.equal(adaptiveTimestep(nearMoon), 60);
  assert.equal(adaptiveTimestep(deepSpace), 300);
});

test("the frozen owner-built profile reproduces its prior calibration", () => {
  const profile = evaluatePriorProfile();
  closeTo(profile.score, PRIOR_GOLDEN_PROFILE.expectedScore, 1e-9, "profile score");
  assert.equal(profile.prmTimeSeconds, PRIOR_GOLDEN_PROFILE.expectedPrmTimeSeconds);
  assert.equal(profile.tliTimeSeconds, PRIOR_GOLDEN_PROFILE.expectedTliTimeSeconds);
  closeTo(
    profile.minMoonAltitudeM,
    PRIOR_GOLDEN_PROFILE.expectedMinMoonAltitudeM,
    0.01,
    "model lunar altitude",
  );
  assert.equal(profile.nodes.length, PRIOR_GOLDEN_PROFILE.expectedNodes.length);
  for (let index = 0; index < profile.nodes.length; index += 1) {
    const actual = profile.nodes[index];
    const expected = PRIOR_GOLDEN_PROFILE.expectedNodes[index];
    assert.equal(actual.label, expected.label);
    closeTo(actual.xM, expected.xM, 0.01, `${actual.label} x`);
    closeTo(actual.yM, expected.yM, 0.01, `${actual.label} y`);
  }
});

test("the checked-in NASA reference is pinned, compact, attributed, and uninvented", async () => {
  const referenceUrl = new URL("../public/data/artemis-ii/artemis-ii-eme2000.v1.json", import.meta.url);
  const manifestUrl = new URL("../public/data/artemis-ii/manifest.json", import.meta.url);
  const [referenceText, manifestText] = await Promise.all([
    readFile(referenceUrl, "utf8"),
    readFile(manifestUrl, "utf8"),
  ]);
  const reference = JSON.parse(referenceText) as CompactNasaReference;
  const manifest = JSON.parse(manifestText) as NasaReferenceManifest;

  assert.equal(manifest.source.outerArchive.sha256, NASA_ARTEMIS_II_SOURCE.outerArchiveSha256);
  assert.equal(manifest.source.selectedOem.sha256, NASA_ARTEMIS_II_SOURCE.selectedOemSha256);
  assert.equal(manifest.format.standard, "CCSDS OEM 2.0");
  assert.equal(manifest.format.referenceFrame, "EME2000");
  assert.equal(manifest.format.timeSystem, "UTC");
  assert.equal(manifest.format.positionUnit, "km");
  assert.equal(manifest.format.velocityUnit, "km/s");
  assert.deepEqual(manifest.format.span, {
    start: "2026-04-02T01:57:37.084Z",
    stop: "2026-04-10T23:53:16.723Z",
  });
  assert.match(manifest.attribution, /NASA\/JSC\/FOD\/FDO/u);
  assert.match(manifest.noEndorsement, /does not endorse NOETHER/u);
  assert.match(manifest.transformation.method, /without interpolation/u);

  assert.equal(reference.schemaVersion, "noether.artemis-ii.reference.v1");
  assert.equal(reference.sourceRecordCount, 3_262);
  assert.equal(reference.samples.length, 206);
  assert.equal(reference.sampleSelection.stride, 16);
  assert.equal(reference.sampleSelection.interpolation, "none");
  assert.equal(reference.samples[0][0], 0);
  assert.equal(reference.samples.at(-1)?.[0], 3_261);
  for (let index = 0; index < reference.samples.length; index += 1) {
    const sample = reference.samples[index];
    assert.equal(sample.length, 8);
    assert.equal(sample.every(Number.isFinite), true);
    if (index > 0) {
      assert.ok(sample[0] > reference.samples[index - 1][0]);
      assert.ok(sample[1] > reference.samples[index - 1][1]);
    }
  }
  const maximumEarthRangeKm = Math.max(
    ...reference.samples.map((sample) => Math.hypot(sample[2], sample[3], sample[4])),
  );
  const maximumSpeedKmS = Math.max(
    ...reference.samples.map((sample) => Math.hypot(sample[5], sample[6], sample[7])),
  );
  closeTo(maximumEarthRangeKm, 413_144.445, 0.01, "NASA reference maximum Earth range");
  closeTo(maximumSpeedKmS, 10.98535, 0.00001, "NASA reference maximum speed");

  const derivedSha256 = createHash("sha256")
    .update(referenceText)
    .digest("hex")
    .toUpperCase();
  assert.equal(derivedSha256, manifest.transformation.derivedSha256);
  assert.equal(manifest.transformation.derivedRecordCount, reference.samples.length);
});

test("the mission import surface contains no legacy media, analytics, unsafe HTML, or network fetch", async () => {
  const sourceFiles = [
    "../lib/mission/physics.ts",
    "../lib/mission/profile.ts",
    "../lib/mission/nasa-reference.ts",
    "../lib/mission/build-reference.ts",
    "../lib/mission/index.ts",
  ];
  const sources = await Promise.all(
    sourceFiles.map((path) => readFile(new URL(path, import.meta.url), "utf8")),
  );
  const joined = sources.join("\n");
  assert.equal(/\.mp3\b|interstellar|notimeforcaution|vercel\/analytics|fonts\.googleapis|innerHTML|new\s+Image\s*\(|\bfetch\s*\(/iu.test(joined), false);
});
