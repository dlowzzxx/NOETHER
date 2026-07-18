import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const route = new URL("../app/gravity/light/page.tsx", import.meta.url);
const lab = new URL("../app/gravity/light/black-hole-lab.tsx", import.meta.url);
const canvas = new URL("../app/gravity/light/black-hole-canvas.tsx", import.meta.url);
const renderer = new URL("../app/gravity/light/relativistic-renderer.tsx", import.meta.url);
const penrose = new URL("../app/gravity/light/penrose-descent.tsx", import.meta.url);
const hawking = new URL("../app/gravity/light/hawking-future.tsx", import.meta.url);
const css = new URL("../app/gravity/light/black-hole.module.css", import.meta.url);

test("Black-Hole Flight is one continuous five-chapter lesson with a learner receipt", async () => {
  const [routeSource, labSource] = await Promise.all([
    readFile(route, "utf8"),
    readFile(lab, "utf8"),
  ]);
  assert.match(routeSource, /<BlackHoleLab \/>/);
  assert.match(labSource, /APPROACH/);
  assert.match(labSource, /LAST EXIT/);
  assert.match(labSource, /INSIDE/);
  assert.match(labSource, /AFTERGLOW/);
  assert.match(labSource, /BEND LIGHT/);
  assert.match(labSource, /<RelativisticRenderer/);
  assert.match(labSource, /<PenroseDescent/);
  assert.match(labSource, /<HawkingFuture/);
  assert.match(labSource, /YOU BRACKETED THE CAPTURE EDGE/);
  assert.match(labSource, /ESCAPE · TURN AWAY NOW/);
  assert.match(labSource, /STAY · CROSS THE HORIZON/);
});

test("the room separates a bounded Schwarzschild image, causal diagram, Hawking prediction, and computed beam paths", async () => {
  const [labSource, canvasSource, rendererSource, penroseSource, hawkingSource] = await Promise.all([
    readFile(lab, "utf8"),
    readFile(canvas, "utf8"),
    readFile(renderer, "utf8"),
    readFile(penrose, "utf8"),
    readFile(hawking, "utf8"),
  ]);
  assert.match(labSource, /non-rotating black hole/i);
  assert.match(labSource, /PAIR-SPLITTING CARTOON · HEURISTIC, NOT HAWKING&apos;S DERIVATION/);
  assert.match(labSource, /simulateSchwarzschildLightRay\(impactParameterRs\)/);
  assert.match(labSource, /INTERIOR · CLASSICAL-GR PREDICTION/);
  assert.match(labSource, /ENDPOINT · UNKNOWN/);
  assert.match(canvasSource, /DISK INNER EDGE · ISCO = 3 rₛ/);
  assert.match(canvasSource, /CAPTURE SHADOW · bcrit ≈ 2\.60 rₛ/);
  assert.match(canvasSource, /HORIZON SCALE · rₛ \(NOT DIRECTLY VISIBLE\)/);
  assert.match(rendererSource, /void traceRay/);
  assert.match(rendererSource, /float force = -3\.0 \* h2/);
  assert.match(rendererSource, /pow\(max\(0\.02, shift\), 4\.0\)/);
  assert.match(rendererSource, /BOUNDED MODEL · SCHWARZSCHILD · NON-ROTATING/);
  assert.match(rendererSource, /distance = mix\(12\.0, 2\.12/);
  assert.match(rendererSource, /CRITICAL-CURVE DISPLAY/);
  assert.match(penroseSource, /EVENT HORIZON/);
  assert.match(penroseSource, /SPECULATIVE BOUNCE \/ NEW REGION/);
  assert.match(hawkingSource, /PREDICTED ENDPOINT · NOT OBSERVED/);
});

test("evidence status, reduced motion, and readable controls survive the spectacle", async () => {
  const [labSource, canvasSource, rendererSource, penroseSource, hawkingSource, styleSource] = await Promise.all([
    readFile(lab, "utf8"),
    readFile(canvas, "utf8"),
    readFile(renderer, "utf8"),
    readFile(penrose, "utf8"),
    readFile(hawking, "utf8"),
    readFile(css, "utf8"),
  ]);
  assert.match(labSource, /QUANTUM-FIELD PREDICTION · ASTROPHYSICAL GLOW NOT OBSERVED/);
  assert.match(labSource, /useReducedMotion/);
  assert.match(canvasSource, /reducedMotion \? 12_000/);
  assert.match(canvasSource, /traceElapsedRef\.current = 0/);
  assert.match(rendererSource, /document\.hidden/);
  assert.match(rendererSource, /Math\.min\(1600/);
  assert.match(penroseSource, /data-motion-animates="true"/);
  assert.match(hawkingSource, /startVisibilitySafeLoop/);
  assert.match(hawkingSource, /state\.showCartoon/);
  assert.match(styleSource, /min-height: 54px/);
  assert.match(styleSource, /@media \(prefers-reduced-motion: reduce\)/);
});
