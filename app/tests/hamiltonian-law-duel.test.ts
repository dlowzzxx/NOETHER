import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  PINN_H3_SEEDS,
  assertPinnH3BrowserModel,
  correctionAcceleration,
  simulateLawDuel,
  type PinnH3BrowserModel,
  type PinnH3Kind,
  type PinnH3Seed,
} from "../lib/hamiltonian/index.ts";

async function loadModel(kind: PinnH3Kind, seed: PinnH3Seed): Promise<PinnH3BrowserModel> {
  const url = new URL(`../public/data/pinn-h3/models/${kind}-seed-${seed}.best.json`, import.meta.url);
  const model = JSON.parse(await readFile(url, "utf8")) as unknown;
  assertPinnH3BrowserModel(model);
  return model;
}

test("all six public best models remain bound to the frozen schema, lane, and seed", async () => {
  for (const seed of PINN_H3_SEEDS) {
    const [structured, baseline] = await Promise.all([
      loadModel("structured", seed),
      loadModel("baseline", seed),
    ]);
    assert.equal(structured.model.model_kind, "structured");
    assert.equal(baseline.model.model_kind, "baseline");
    assert.equal(structured.model.model_seed, seed);
    assert.equal(baseline.model.model_seed, seed);
    assert.equal(structured.claims.sympnet, false);
    assert.equal(structured.claims.exact_energy_conservation, false);
    assert.equal(baseline.claims.baseline_is_hamiltonian, false);
  }
});
test("the structured correction is radial because it is differentiated from one scalar V(r)", async () => {
  const model = await loadModel("structured", 17);
  const [ax, ay] = correctionAcceleration(model, .73, -1.18);
  const cross = .73 * ay - (-1.18) * ax;
  assert.ok(Math.abs(cross) < 1e-14, `structured correction must remain radial, cross=${cross}`);
});

test("browser inference reproduces the preregistered outer-OOD failure direction for every seed", async () => {
  const launch = {
    radius: 1.95,
    angleRadians: 2.243994752564138,
    tangentialSpeedRatio: 1,
  };
  for (const seed of PINN_H3_SEEDS) {
    const [structured, baseline] = await Promise.all([
      loadModel("structured", seed),
      loadModel("baseline", seed),
    ]);
    const result = simulateLawDuel(structured, baseline, launch);
    assert.equal(result.target.event, "finite");
    assert.equal(result.structured.event, "finite");
    assert.equal(result.baseline.event, "escape");
    assert.ok((result.baseline.eventTime ?? Infinity) < 3 * Math.PI * 2);
    assert.ok(result.structured.absoluteAngularMomentumDrift < 1e-12);
    assert.ok(result.baseline.absoluteAngularMomentumDrift > 1e-4);
  }
});

test("a lane or seed mismatch is refused instead of silently comparing different experiments", async () => {
  const structured17 = await loadModel("structured", 17);
  const baseline29 = await loadModel("baseline", 29);
  assert.throws(
    () => simulateLawDuel(structured17, baseline29, { radius: 1, angleRadians: 0, tangentialSpeedRatio: 1 }),
    /PINN_H3_DUEL_SEED_MISMATCH/,
  );
  assert.throws(
    () => simulateLawDuel(structured17, structured17, { radius: 1, angleRadians: 0, tangentialSpeedRatio: 1 }),
    /PINN_H3_DUEL_LANES_REVERSED/,
  );
});

test("malformed weights and out-of-domain launches fail closed", async () => {
  const model = structuredClone(await loadModel("structured", 17)) as unknown as { layers: unknown[] };
  model.layers = model.layers.slice(0, 4);
  assert.throws(() => assertPinnH3BrowserModel(model), /PINN_H3_LAYERS_INVALID/);

  const [structured, baseline] = await Promise.all([
    loadModel("structured", 17),
    loadModel("baseline", 17),
  ]);
  assert.throws(
    () => simulateLawDuel(structured, baseline, { radius: 2.01, angleRadians: 0, tangentialSpeedRatio: 1 }),
    /PINN_H3_LAUNCH_RADIUS_OUT_OF_RANGE/,
  );
});
