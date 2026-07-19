import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  alcubierreShape,
  estimatePageTransition,
  normalizedWarpEnergyDensity,
  radiationEntropyAt,
} from "../lib/gravity/black-hole-concepts.ts";

const route = new URL("../app/gravity/light/page.tsx", import.meta.url);
const lab = new URL("../app/gravity/light/black-hole-lab.tsx", import.meta.url);
const canvas = new URL("../app/gravity/light/black-hole-canvas.tsx", import.meta.url);
const renderer = new URL("../app/gravity/light/relativistic-renderer.tsx", import.meta.url);
const geodesicShaders = new URL("../app/gravity/light/geodesic-shaders.ts", import.meta.url);
const penrose = new URL("../app/gravity/light/penrose-descent.tsx", import.meta.url);
const hawking = new URL("../app/gravity/light/hawking-future.tsx", import.meta.url);
const information = new URL("../app/gravity/light/information-paradox.tsx", import.meta.url);
const warp = new URL("../app/gravity/light/alcubierre-counterfactual.tsx", import.meta.url);
const bridge = new URL("../app/gravity/light/er-epr-bridge.tsx", import.meta.url);
const css = new URL("../app/gravity/light/black-hole.module.css", import.meta.url);

test("Black-Hole Flight is one continuous eight-chapter lesson with causal counterfactuals and receipts", async () => {
  const [routeSource, labSource] = await Promise.all([readFile(route, "utf8"), readFile(lab, "utf8")]);
  assert.match(routeSource, /<BlackHoleLab \/>/);
  for (const chapter of ["APPROACH", "LAST EXIT", "INSIDE", "WARP", "HAWKING", "PARADOX", "BRIDGE", "BEND LIGHT"]) {
    assert.match(labSource, new RegExp(chapter));
  }
  assert.match(labSource, /<RelativisticRenderer/);
  assert.match(labSource, /<PenroseDescent/);
  assert.match(labSource, /<AlcubierreCounterfactual/);
  assert.match(labSource, /<HawkingFuture/);
  assert.match(labSource, /<InformationParadox/);
  assert.match(labSource, /YOU BRACKETED THE CAPTURE EDGE/);
  assert.match(labSource, /ESCAPE · TURN AWAY NOW/);
  assert.match(labSource, /STAY · CROSS THE HORIZON/);
  assert.match(labSource, /COUNTERFACTUAL METRIC SURGERY · NOT AN ESCAPE TECHNOLOGY/);
});

test("the exterior computes the beautiful frame from bounded geodesics and an adaptive volumetric display", async () => {
  const [labSource, rendererSource, shaderSource] = await Promise.all([
    readFile(lab, "utf8"),
    readFile(renderer, "utf8"),
    readFile(geodesicShaders, "utf8"),
  ]);
  assert.match(labSource, /LIVE GPU LENS/);
  assert.match(labSource, /Every pixel is a light path, bent by the hole/);
  assert.match(rendererSource, /GEODESIC_RAY_SHADER/);
  assert.match(rendererSource, /GEODESIC_BLOOM_SHADER/);
  assert.match(rendererSource, /performance: \{ label: "PERFORMANCE"/);
  assert.match(rendererSource, /ultra: \{ label: "ULTRA"/);
  assert.match(rendererSource, /RESOLVING SPACETIME/);
  assert.match(rendererSource, /measuredFps < 17/);
  assert.match(rendererSource, /Math\.min\(2560/);
  assert.match(rendererSource, /Math\.min\(1440/);
  assert.match(rendererSource, /devicePixelRatio/);
  assert.doesNotMatch(rendererSource, /og-black-hole-v2\.png/);
  assert.doesNotMatch(rendererSource, /3840×2160|EXPORT 3840/);
  assert.match(shaderSource, /const int MAX_STEPS = 900/);
  assert.match(shaderSource, /float force = -3\.0 \* angularMomentumSquared/);
  assert.match(shaderSource, /proceduralUniverse\(velocity\)/);
  assert.match(shaderSource, /float scaleHeight/);
  assert.match(shaderSource, /float orbitalRate/);
  assert.match(shaderSource, /uGrid/);
  assert.match(shaderSource, /not GRMHD or radiative transfer/);
});

test("Hawking, information, warp, and light-bending claims keep distinct evidence labels", async () => {
  const [labSource, canvasSource, penroseSource, hawkingSource, informationSource, warpSource] = await Promise.all([
    readFile(lab, "utf8"),
    readFile(canvas, "utf8"),
    readFile(penrose, "utf8"),
    readFile(hawking, "utf8"),
    readFile(information, "utf8"),
    readFile(warp, "utf8"),
  ]);
  assert.match(labSource, /QUANTUM-FIELD PREDICTION · ASTROPHYSICAL GLOW NOT OBSERVED/);
  assert.match(labSource, /PAIR-SPLITTING CARTOON · HEURISTIC, NOT HAWKING&apos;S DERIVATION/);
  assert.match(labSource, /CONTROLLED THEORY, NOT OBSERVATION/);
  assert.match(labSource, /This is not a photographed region/);
  assert.match(labSource, /If a geometry truly allowed this escape, that surface was never the real horizon/);
  assert.match(labSource, /simulateSchwarzschildLightRay\(impactParameterRs\)/);
  assert.match(canvasSource, /CAPTURE SHADOW/);
  assert.match(penroseSource, /EVENT HORIZON/);
  assert.match(penroseSource, /SPECULATIVE BOUNCE \/ NEW REGION/);
  assert.match(hawkingSource, /QUANTUM-GRAVITY ENDPOINT UNKNOWN/);
  assert.match(hawkingSource, /IDEALIZED POWER/);
  assert.match(informationSource, /PAGE TRANSITION/);
  assert.match(informationSource, /ISLAND · ENTROPY BOOKKEEPING REGION/);
  assert.match(warpSource, /NEGATIVE-ENERGY REGION · ORIGINAL METRIC/);
});

test("ER equals EPR stays a conjecture and entanglement never becomes a remote telescope or detonator", async () => {
  const [labSource, bridgeSource] = await Promise.all([readFile(lab, "utf8"), readFile(bridge, "utf8")]);
  assert.match(labSource, /highly quantum — not a smooth tunnel/);
  assert.match(labSource, /Entanglement alone cannot remotely destroy a black hole/);
  assert.match(labSource, /specially prepared two-sided AdS model/);
  assert.match(labSource, /not a telescope into, or detonator for, an astrophysical black hole/);
  assert.match(bridgeSource, /NO REMOTE DETONATION/);
  assert.doesNotMatch(labSource, /every entangled pair may be a microscopic/);
  assert.doesNotMatch(labSource, /only message that ever crosses/);
});

test("normalized Page teaching curves separate semiclassical growth from a unitary return", () => {
  const start = radiationEntropyAt(0);
  const middle = radiationEntropyAt(.60);
  const end = radiationEntropyAt(1);
  const transition = estimatePageTransition();
  assert.equal(start.hawkingSemiclassical, 0);
  assert.equal(start.unitaryPage, 0);
  assert.ok(middle.hawkingSemiclassical > start.hawkingSemiclassical);
  assert.ok(middle.unitaryPage > 0);
  assert.equal(end.hawkingSemiclassical, 1);
  assert.equal(end.unitaryPage, 0);
  assert.ok(transition.lifetimeFraction > .3 && transition.lifetimeFraction < .8);
  assert.ok(Math.abs(transition.hawkingSemiclassical - transition.remainingAreaFraction) < .001);
});

test("the Alcubierre teaching profile is flat inside, decays outside, and exposes negative wall energy", () => {
  assert.ok(alcubierreShape(0) > .99);
  assert.ok(alcubierreShape(3) < .001);
  assert.ok(Math.abs(normalizedWarpEnergyDensity(0, 1, 1.5)) < 1e-12);
  assert.ok(normalizedWarpEnergyDensity(1, 1, 1.5) < 0);
  assert.ok(normalizedWarpEnergyDensity(1, 1, 2) < normalizedWarpEnergyDensity(1, 1, 1));
});

test("motion, mobile chapter access, and reduced-motion fallbacks survive the spectacle", async () => {
  const [labSource, rendererSource, penroseSource, hawkingSource, informationSource, warpSource, styleSource] = await Promise.all([
    readFile(lab, "utf8"),
    readFile(renderer, "utf8"),
    readFile(penrose, "utf8"),
    readFile(hawking, "utf8"),
    readFile(information, "utf8"),
    readFile(warp, "utf8"),
    readFile(css, "utf8"),
  ]);
  assert.match(labSource, /useReducedMotion/);
  assert.match(rendererSource, /document\.hidden/);
  assert.match(rendererSource, /onPointerDown/);
  assert.match(penroseSource, /data-motion-animates="true"/);
  assert.match(hawkingSource, /startVisibilitySafeLoop/);
  assert.match(informationSource, /startVisibilitySafeLoop/);
  assert.match(warpSource, /startVisibilitySafeLoop/);
  assert.match(styleSource, /grid-template-columns: repeat\(8, 1fr\)/);
  assert.match(styleSource, /min-height: 54px/);
  assert.match(styleSource, /@media \(prefers-reduced-motion: reduce\)/);
});
