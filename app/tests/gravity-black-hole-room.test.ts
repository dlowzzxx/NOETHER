import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const route = new URL("../app/gravity/light/page.tsx", import.meta.url);
const lab = new URL("../app/gravity/light/black-hole-lab.tsx", import.meta.url);
const canvas = new URL("../app/gravity/light/black-hole-canvas.tsx", import.meta.url);
const realLens = new URL("../app/gravity/light/real-lens-canvas.tsx", import.meta.url);
const css = new URL("../app/gravity/light/black-hole.module.css", import.meta.url);

test("The One-Way Sky is a real route with a paced eight-scene lesson and a learner receipt", async () => {
  const [routeSource, labSource] = await Promise.all([
    readFile(route, "utf8"),
    readFile(lab, "utf8"),
  ]);
  assert.match(routeSource, /<BlackHoleLab \/>/);
  assert.match(labSource, /THE ONE-WAY DOOR/);
  assert.match(labSource, /THE WARPED DISK/);
  assert.match(labSource, /KEEP THE LABELS STRAIGHT/);
  assert.match(labSource, /THE LIGHT BENDER/);
  assert.match(labSource, /THE REAL THING/);
  assert.match(labSource, /EVERY PIXEL IS AN INTEGRATED SCHWARZSCHILD NULL GEODESIC/);
  assert.match(labSource, /ACT II · RELATIVITY RECEIPT/);
  assert.match(labSource, /durationMs: 19_000/);
});

test("the room separates an illustrative accretion image from computed Schwarzschild light paths", async () => {
  const [labSource, canvasSource, realLensSource] = await Promise.all([
    readFile(lab, "utf8"),
    readFile(canvas, "utf8"),
    readFile(realLens, "utf8"),
  ]);
  assert.match(labSource, /REAL-TIME VISUAL APPROXIMATION · NOT RADIATIVE TRANSFER/);
  assert.match(labSource, /HEURISTIC PICTURE · NOT THE DERIVATION/);
  assert.match(labSource, /simulateSchwarzschildLightRay\(impactParameterRs\)/);
  assert.match(labSource, /The accretion image is an approximation; these beam paths are computed/);
  assert.match(canvasSource, /DISK INNER EDGE · ISCO = 3 rₛ/);
  assert.match(canvasSource, /CAPTURE SHADOW · bcrit ≈ 2\.60 rₛ/);
  assert.match(canvasSource, /HORIZON SCALE · rₛ \(NOT DIRECTLY VISIBLE\)/);
  assert.match(realLensSource, /traceRay\(position\[0\], position\[1\], position\[2\]/);
  assert.match(realLensSource, /-3 \* hSquared/);
  assert.match(realLensSource, /Math\.pow\(shift, 4\)/);
  assert.match(realLensSource, /GARGANTUA WAS KERR/);
  assert.match(realLensSource, /PROCEDURAL SKY/);
});

test("evidence status, reduced motion, and readable controls survive the spectacle", async () => {
  const [labSource, canvasSource, realLensSource, styleSource] = await Promise.all([
    readFile(lab, "utf8"),
    readFile(canvas, "utf8"),
    readFile(realLens, "utf8"),
    readFile(css, "utf8"),
  ]);
  assert.match(labSource, /DERIVED · NOT YET MEASURED/);
  assert.match(labSource, /prefers-reduced-motion: reduce/);
  assert.match(canvasSource, /reducedMotion \? 12_000/);
  assert.match(canvasSource, /drawCausalCones\(context, centerX, centerY, horizonPx, elapsed\)/);
  assert.match(canvasSource, /drawCmbFlow\(context, centerX, centerY, horizonPx, elapsed\)/);
  assert.match(canvasSource, /FINAL FLASH · PREDICTED, NOT OBSERVED/);
  assert.match(canvasSource, /traceElapsedRef\.current = 0/);
  assert.match(realLensSource, /window\.innerWidth > 60 \? window\.innerWidth : 1_280/);
  assert.match(realLensSource, /document\.hidden/);
  assert.match(realLensSource, /REDUCED MOTION · STATIC AFTER TRACE/);
  assert.match(realLensSource, /TRACING \$\{rayCount\.toLocaleString\(\)\} GEODESICS/);
  assert.match(styleSource, /\.sceneRail button[^}]*font-size: 16px/);
  assert.match(styleSource, /\.benderControls button[^}]*font-size: 20px/);
  assert.doesNotMatch(styleSource, /backdrop-filter|(?:linear|radial|conic)-gradient\s*\(/i);
});
