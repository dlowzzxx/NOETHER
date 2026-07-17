import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const labUrl = new URL("../app/orbit/orbit-lab.tsx", import.meta.url);
const worldUrl = new URL("../app/orbit/orbit-world.tsx", import.meta.url);
const cssUrl = new URL("../app/orbit/orbit.module.css", import.meta.url);

test("Orbit Challenge opens as the founder's broken-benchmark case, then reveals the full instrument", async () => {
  const lab = await readFile(labUrl, "utf8");
  assert.match(lab, /The AI looked wrong\. The benchmark was worse\./);
  assert.match(lab, /CASE FILE №1 · THIS ACTUALLY HAPPENED/);
  assert.match(lab, /1,463 km and put periapsis 3,197 km inside Earth/);
  assert.match(lab, /Open case file/);
  assert.match(lab, /<OrbitWorld/);
  assert.match(lab, /Launch/);
  assert.match(lab, /Pause/);
  assert.match(lab, />Step</);
  assert.match(lab, />Reset</);
  assert.match(lab, /Scrub orbit time/);
  assert.match(lab, /Precise launch controls/);
  assert.match(lab, /INITIAL_CONDITION_UNSUPPORTED|prior\.code/);
  assert.match(lab, /Make the physics calculation too coarse/);
  assert.match(lab, /Compare the movie the AI actually learned/);
  assert.match(lab, /1,463\.753 km from the analytic orbit/);
  assert.match(lab, /3,197\.18 km below Earth/);
  assert.match(lab, /corrected saved-model endpoint miss was 1\.012 km/);
  assert.match(lab, /NO · TEST INVALID/);
  assert.match(lab, /NO · AI HAS NO PREDICTION/);
  assert.match(lab, /Draw where I think it goes/);
  assert.doesNotMatch(lab, /mastery|correct answer|Great job|Hamiltonian lane|HNN placeholder/i);
});

test("Orbit stages one action before revealing instruments and advanced sections", async () => {
  const [lab, world, css] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(worldUrl, "utf8"),
    readFile(cssUrl, "utf8"),
  ]);
  assert.match(lab, /const \[experimentStarted, setExperimentStarted\] = useState\(false\)/);
  assert.match(lab, /setExperimentStarted\(true\)/);
  assert.match(lab, /data-started=\{experimentStarted\}/);
  assert.match(lab, /instrumentsVisible=\{experimentStarted\}/);
  assert.match(lab, /experimentStarted && <div className=\{styles\.metricHud\}/);
  assert.match(lab, /experimentStarted && <aside className=\{styles\.controlPanel\}/);
  assert.match(lab, /ORBIT_TUTORIAL_KEY/);
  assert.match(lab, /SKIP 3-BEAT GUIDE/);
  assert.match(lab, /Open section 04/);
  assert.match(lab, /window\.localStorage\.setItem\(ORBIT_TUTORIAL_KEY, "dismissed"\)/);
  assert.equal((lab.match(/<summary className=\{styles\.sectionHeading\}>/gu) ?? []).length, 4);
  assert.match(world, /instrumentsVisible &&/);
  assert.match(css, /\.lab\[data-started="false"\] \.instrument/);
  assert.match(css, /\.transport\[data-started="false"\]/);
});

test("saved evidence and collocation copy cannot impersonate training checkpoints", async () => {
  const lab = await readFile(labUrl, "utf8");
  assert.match(lab, /Final saved model · directly measured/);
  assert.match(lab, /No earlier training snapshots were saved/);
  assert.match(lab, /We do not invent missing training stages or replay them as measurements\./);
  assert.match(lab, /reconstruction of the training sampling policy; the exact random training batches were not preserved\./);
  assert.doesNotMatch(lab, /measured checkpoint|live training|training replay/i);
});

test("first-screen lanes are one DOM legend and scientific terms remain available in disclosure", async () => {
  const [lab, world] = await Promise.all([readFile(labUrl, "utf8"), readFile(worldUrl, "utf8")]);
  assert.match(world, /className=\{styles\.orbitLegend\}/);
  assert.match(world, /Physics calculation/);
  assert.match(world, /Old AI movie/);
  assert.match(world, /Your prediction/);
  assert.doesNotMatch(world, /fillText\(/);
  assert.match(lab, /physics-informed neural network \(PINN\)/);
  assert.match(lab, /specific orbital energy \(ΔE\)/);
  assert.match(lab, /specific angular momentum \(Δh\)/);
  assert.match(lab, /ordinary differential equation \(ODE\) residual norm/);
});

test("learner prediction has a keyboard-equivalent authored-point path", async () => {
  const lab = await readFile(labUrl, "utf8");
  assert.match(lab, /Build my prediction with a keyboard/);
  assert.match(lab, /Prediction point horizontal position/);
  assert.match(lab, /Prediction point vertical position/);
  assert.match(lab, /Add this point/);
  assert.match(lab, /Clear my prediction/);
  assert.match(lab, /setLearnerArc\(\(current\) => \[\.\.\.current, predictionPoint\]/);
});

test("world implements direct manipulation, pan/zoom/follow, touch, and keyboard camera access", async () => {
  const world = await readFile(worldUrl, "utf8");
  assert.match(world, /dragMode\.current === "position"/);
  assert.match(world, /dragMode\.current === "velocity"/);
  assert.match(world, /setPointerCapture/);
  assert.match(world, /activePointers\.current\.size === 2/);
  assert.match(world, /onWheel=\{wheel\}/);
  assert.match(world, /Follow/);
  assert.match(world, /event\.key\.startsWith\("Arrow"\)/);
  assert.match(world, /event\.key\.toLowerCase\(\) === "f"/);
  assert.match(world, /role="application"/);
});

test("orbit layout has a world-dominant responsive surface and reduced-motion behavior", async () => {
  const css = await readFile(cssUrl, "utf8");
  assert.match(css, /grid-template-columns:\s*minmax\(0, 1fr\) 340px/);
  assert.match(css, /height:\s*100svh/);
  assert.match(css, /max-width:\s*760px/);
  assert.match(css, /max-width:\s*430px/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /overflow-y:\s*auto/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /\.orbitLegend[\s\S]*background:\s*var\(--orbit-bg\)/);
  assert.match(css, /@media \(max-width:\s*430px\)[\s\S]*\.metricHud span[\s\S]*font-size:\s*9px/);
});
