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
const runtimeUrl = new URL("../lib/mission/live-runtime.ts", import.meta.url);
const cssUrl = new URL("../app/mission/mission.module.css", import.meta.url);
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

test("the route is a continuously integrated game rather than a precomputed chart", async () => {
  const [lab, canvas, runtime] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(canvasUrl, "utf8"),
    readFile(runtimeUrl, "utf8"),
  ]);

  assert.match(lab, /advanceGuidedMission/);
  assert.match(lab, /requestAnimationFrame/);
  assert.match(lab, /PAUSE/);
  assert.match(lab, /STEP/);
  assert.match(lab, /RESTART WITH A MOON-TRANSFER BURN/);
  assert.match(lab, /10_000/);
  assert.doesNotMatch(lab, /MISSION_BRANCHES|modelProgress|REVEAL THREE FUTURES|MuseumHeader|Director/);

  assert.match(runtime, /stepVelocityVerlet/);
  assert.match(runtime, /pendingModelSeconds/);
  assert.match(runtime, /nextGuidedPhysicsStepSeconds/);
  assert.match(runtime, /PRM_COUNTDOWN/);
  assert.match(runtime, /TLI_BURN/);
  assert.match(runtime, /LUNAR_SPHERE_ENTRY/);
  assert.match(runtime, /REENTRY_APPROACH_REACHED/);
  assert.match(canvas, /interpolateGuidedMissionState/);
  assert.match(canvas, /runtime\.trail/);
  assert.match(canvas, /YOUR BURN/);
  assert.match(canvas, /VELOCITY/);
});

test("the learner starts every mission branch deliberately and motion preferences preserve scientific trails", async () => {
  const [lab, canvas, css] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(canvasUrl, "utf8"),
    readFile(cssUrl, "utf8"),
  ]);

  assert.match(lab, /const \[playing, setPlaying\] = useState\(false\)/);
  assert.match(lab, /const \[missionStarted, setMissionStarted\] = useState\(false\)/);
  assert.match(lab, /useState<\(typeof WARP_OPTIONS\)\[number\]>\(1\)/);
  assert.match(lab, /BEGIN THE MISSION · 1×/);
  assert.match(lab, /setMissionStarted\(true\);\s*setWarp\(1\);\s*setPlaying\(true\)/u);
  assert.match(lab, /missionStarted && tutorialStep === null && <aside className=\{styles\.telemetryPanel\}/);
  assert.match(lab, /setCamera\(createMissionCamera\(nextRuntime\.state\)\);\s*setAutoCamera\(true\);\s*setPlaying\(false\)/u);
  assert.match(lab, /onClick=\{togglePlayback\}/);
  assert.match(lab, /onClick=\{stepOnce\}/);
  assert.match(lab, /MISSION_TUTORIAL_KEY/);
  assert.match(lab, /SKIP TOUR/);
  assert.match(lab, /Now you take it/);
  assert.match(lab, /Pause time/);
  assert.match(lab, /window\.localStorage\.setItem\(MISSION_TUTORIAL_KEY, "dismissed"\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.doesNotMatch(lab, /reducedMotion\s*\?\s*false\s*:\s*playing/u);
  assert.match(canvas, /trail is scientific state/i);
  assert.doesNotMatch(canvas, /!reducedMotion\s*&&\s*runtime\.trail/u);
});

test("mission announcements are phase-scoped and both drawers are real modal dialogs", async () => {
  const lab = await readFile(labUrl, "utf8");

  assert.match(lab, /FOCUSABLE_SELECTOR/);
  assert.match(lab, /event\.key === "Escape"/);
  assert.match(lab, /event\.key !== "Tab"/);
  assert.match(lab, /previousFocus\?\.isConnected[^\n]*previousFocus\.focus\(\)/u);
  assert.match(lab, /surface\.inert = drawerOpen/);
  assert.equal((lab.match(/role="dialog"/gu) ?? []).length, 2);
  assert.equal((lab.match(/aria-modal="true"/gu) ?? []).length, 2);
  assert.equal((lab.match(/ref=\{initialFocusRef\}/gu) ?? []).length, 2);
  assert.match(lab, /id="mission-semantic-state" className=\{styles\.srOnly\}>/);
  assert.match(lab, /aria-live="polite" aria-atomic="true"/);
  assert.doesNotMatch(lab, /id="mission-semantic-state"[^>]*aria-live/iu);
  assert.doesNotMatch(lab, /className=\{styles\.phaseCard\} aria-live/iu);
});

test("the live camera supports pointer, touch, wheel, keyboard, follow, fit, and offscreen cues", async () => {
  const [lab, canvas] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(canvasUrl, "utf8"),
  ]);

  assert.match(canvas, /onPointerDown/);
  assert.match(canvas, /onPointerMove/);
  assert.match(canvas, /setPointerCapture/);
  assert.match(canvas, /gestureFrom/);
  assert.match(canvas, /onWheel/);
  assert.match(canvas, /ArrowLeft/);
  assert.match(canvas, /zoomMissionCameraAt/);
  assert.match(canvas, /offscreenPointer/);
  assert.match(canvas, /tabIndex=\{0\}/);
  assert.match(canvas, /aria-describedby="mission-semantic-state"/);
  assert.match(lab, /Orion/);
  assert.match(lab, /Earth/);
  assert.match(lab, /Moon/);
  assert.match(lab, /Fit/);
  assert.match(lab, /guidedCameraTarget\(runtime\.phase\)/);
  assert.match(lab, /const \[autoCamera, setAutoCamera\] = useState\(true\)/);
  assert.match(lab, /setAutoCamera\(false\)/);
});

test("NASA evidence remains a separate scoped same-origin reference lane", async () => {
  const lab = await readFile(labUrl, "utf8");

  assert.match(lab, /\/data\/artemis-ii\/artemis-ii-eme2000\.v1\.json/);
  assert.match(lab, /credentials: "same-origin"/);
  assert.match(lab, /NASA\/JSC flight-derived reference/);
  assert.match(lab, /Earth-centered EME2000/);
  assert.match(lab, /3D Earth range/);
  assert.match(lab, /3D speed/);
  assert.match(lab, /NO POSITION SCORE/);
  assert.match(lab, /not this 2D model, live telemetry/);
  assert.doesNotMatch(lab, /NASA-certified|actual live mission|positionRmse|\bRMSE\b/iu);
  assert.doesNotMatch(lab, /fetch\s*\(\s*["']https?:|XMLHttpRequest|WebSocket/iu);
});

test("mission sources contain no legacy media, unsafe HTML, analytics, or nondeterminism", async () => {
  const sources = await Promise.all(
    [labUrl, canvasUrl, scenariosUrl, runtimeUrl, pageUrl]
      .map((url) => readFile(url, "utf8")),
  );
  const joined = sources.join("\n");
  assert.equal(
    /\.mp3\b|interstellar|notimeforcaution|vercel\/analytics|fonts\.googleapis|innerHTML|dangerouslySetInnerHTML|new\s+Image\s*\(|Math\.random/iu.test(joined),
    false,
  );
});

test("module CSS is world-dominant, touchable, responsive, and reduced-motion safe", async () => {
  const css = await readFile(cssUrl, "utf8");
  assert.match(css, /height:\s*100svh/);
  assert.match(css, /\.worldStage\s*\{/);
  assert.match(css, /touch-action:\s*none/);
  assert.match(css, /@media \(max-width: 650px\)/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /@media \(max-height: 650px\)/);
  assert.match(css, /\.shell\s*\{\s*overflow-y:\s*auto/);
  assert.match(css, /\.canvas\s*\{\s*order:\s*1;\s*min-height:\s*240px/);
  assert.doesNotMatch(css, /url\s*\(|fonts\.googleapis/iu);
});
