import assert from "node:assert/strict";
import test from "node:test";
import {
  alcubierreShape,
  estimatePageTransition,
  normalizedWarpEnergyDensity,
  radiationEntropyAt,
} from "../lib/gravity/black-hole-concepts.ts";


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

