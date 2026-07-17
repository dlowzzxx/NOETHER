import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const wrapperUrl = new URL("../app/orbit/orbit-lab.tsx", import.meta.url);
const caseStoryUrl = new URL("../app/orbit/orbit-case-story.tsx", import.meta.url);
const labUrl = new URL("../app/orbit/law-duel-lab.tsx", import.meta.url);
const canvasUrl = new URL("../app/orbit/law-duel-canvas.tsx", import.meta.url);
const cssUrl = new URL("../app/orbit/law-duel.module.css", import.meta.url);
const manifestUrl = new URL("../public/data/pinn-h3/manifest.v1.json", import.meta.url);

test("Orbit opens on the June origin case before the live law duel", async () => {
  const [wrapper, story] = await Promise.all([readFile(wrapperUrl, "utf8"), readFile(caseStoryUrl, "utf8")]);
  assert.match(wrapper, /useState<"intro" \| "duel" \| "case-file">\("intro"\)/);
  assert.match(wrapper, /<OrbitCaseIntro/);
  assert.match(wrapper, /<OrbitCaseStory onContinue=\{onDuel\} onOpenInstrument=\{onInvestigate\}/);
  assert.match(wrapper, /<LawDuelLab onOpenCaseFile=/);
  assert.match(wrapper, /<OrbitCaseFile onBack=/);
  assert.match(wrapper, /Return to law duel/);
  assert.match(story, /The AI looked wrong/);
  assert.match(story, /The answer sheet was worse/);
  assert.match(story, /3,197 KM INSIDE EARTH/);
  assert.match(story, /1,463 km/);
  assert.match(story, /about 1 km/);
  assert.match(story, /const DURATION_MS = 11_000/);
  assert.match(story, /startVisibilitySafeLoop\(paint\)/);
  assert.match(story, /CONTINUE · RUN THE LAW DUEL/);
  assert.match(story, /ADVANCED · OPEN THE FORENSIC INSTRUMENT/);
});

test("the duel asks for a learner prediction before running the same launch through both weights", async () => {
  const lab = await readFile(labUrl, "utf8");
  assert.match(lab, /Did the network learn a law—or learn the examples\?/);
  assert.match(lab, /COMMIT: WHO STAYS BOUNDED FOR THREE ORBITS\?/);
  assert.match(lab, /RUN THE SAME LAUNCH THROUGH BOTH/);
  assert.match(lab, /simulateLawDuel\(activePair\.structured, activePair\.baseline, launch\)/);
  assert.match(lab, /!activePair \|\| !prediction \|\| computing/);
  assert.match(lab, /disabled=\{Boolean\(result\)\}/);
  assert.match(lab, /const updateLaunch = \(next: PinnH3Launch\) => \{\s*prepareLaunch\(next\)/);
  assert.match(lab, /ONE LAUNCH · TWO LEARNERS/);
  assert.match(lab, /4,096 exact training examples/);
  assert.match(lab, /REPLAY A REAL SAVED CHECKPOINT/);
  assert.match(lab, /step-0000/);
  assert.match(lab, /REAL STEP/);
  assert.doesNotMatch(lab, /Great job|mastery|correct answer/i);
});

test("the canvas is a direct launch instrument with a keyboard-equivalent control path", async () => {
  const canvas = await readFile(canvasUrl, "utf8");
  const lab = await readFile(labUrl, "utf8");
  assert.match(canvas, /onPointerDown/);
  assert.match(canvas, /setPointerCapture/);
  assert.match(canvas, /onPointerMove/);
  assert.match(canvas, /role="application"/);
  assert.match(canvas, /Drag the amber launch point/);
  assert.match(lab, /STARTING DISTANCE/);
  assert.match(lab, /SIDEWAYS SPEED/);
  assert.match(lab, /STARTING ANGLE/);
});

test("sealed evidence distinguishes the live preview from every-seed 20-period classification", async () => {
  const lab = await readFile(labUrl, "utf8");
  assert.match(lab, /live three-orbit browser preview/);
  assert.match(lab, /24 classified launches × 3 seeds × 2 learners/);
  assert.match(lab, /plus two numerical controls per learner and seed/);
  assert.match(lab, /No failed classified launch was dropped/);
  assert.match(lab, /STRUCTURED_ADVANTAGE/);
  assert.match(lab, /inner_ood_test/);
  assert.match(lab, /outer_ood_test/);
  assert.match(lab, /OPEN EVERY SEED, LAUNCH, HORIZON, EVENT, AND METRIC/);
  assert.match(lab, /no real-gravity discovery/i);
  assert.match(lab, /not applicable · direct vector field/);
});

test("the browser bundle ships every real checkpoint export and one complete raw result record", async () => {
  const manifest = JSON.parse(await readFile(manifestUrl, "utf8")) as {
    schema_version: string;
    classification: string;
    records: readonly { runtime_path: string; sha256: string }[];
  };
  assert.equal(manifest.schema_version, "noether.pinn-h3-browser-bundle.v1");
  assert.equal(manifest.classification, "STRUCTURED_ADVANTAGE");
  assert.equal(manifest.records.length, 37);
  assert.equal(manifest.records.filter((record) => record.runtime_path.includes("/models/")).length, 36);
  assert.equal(manifest.records.filter((record) => record.runtime_path.endsWith(".best.json")).length, 6);
  assert.equal(manifest.records.filter((record) => record.runtime_path.includes("raw-results")).length, 1);
  assert.ok(manifest.records.every((record) => /^[a-f0-9]{64}$/u.test(record.sha256)));
});

test("law duel layout is world-dominant, responsive, touch-safe, and reduced-motion aware", async () => {
  const css = await readFile(cssUrl, "utf8");
  assert.match(css, /height:\s*100svh/);
  assert.match(css, /\.canvas[\s\S]*touch-action:\s*none/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /@media \(max-width:\s*860px\)/);
  assert.match(css, /@media \(max-width:\s*470px\)/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /overflow-y:\s*auto/);
});
