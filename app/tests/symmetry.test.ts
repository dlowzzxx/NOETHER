import test from "node:test";
import assert from "node:assert/strict";
import { sample, step, measure, symmetries, inside, drift, Recorder } from "../lib/symmetry/physics.ts";
import type { Ball, Feature, Land, Launch, Quantity } from "../lib/symmetry/physics.ts";
import { PRESETS, GOALS, encode, decode } from "../lib/symmetry/worlds.ts";

const preset = (id: string) => PRESETS.find((p) => p.id === id)!;

function run(world: Land, launch: Launch, seconds: number) {
  const ball: Ball = { ...launch, t: 0 };
  const rec = new Recorder(ball, world);
  for (let i = 0; i < seconds * 1000 && inside(ball, .2); i++) {
    step(ball, world);
    if (i % 8 === 0) rec.add(ball, world);
  }
  return { ball, rec };
}

// Small repeatable random generator, so a failure can be reproduced.
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

test("slopes used by the motion match finite differences of the height", () => {
  const world: Land = {
    features: [
      { kind: "bump", x: 0.5, y: -1, a: -2, s: 1.2 },
      { kind: "slope", a: 0.3, dir: 30 },
      { kind: "ripples", a: 0.4, dir: 60, k: 2, c: 0.7 },
    ],
    pulse: true,
    pivot: { x: 0, y: 0 },
  };
  const e = 1e-5;
  for (const [x, y, t] of [[0, 0, 0], [1.3, -0.4, 0.9], [-2, 2.5, 2.2]]) {
    const g = sample(world, x, y, t);
    const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
    near(g.vx, (sample(world, x + e, y, t).v - sample(world, x - e, y, t).v) / (2 * e));
    near(g.vy, (sample(world, x, y + e, t).v - sample(world, x, y - e, t).v) / (2 * e));
    near(g.vt, (sample(world, x, y, t + e).v - sample(world, x, y, t - e).v) / (2 * e));
  }
});

test("a ball on a slope follows the exact parabola", () => {
  const { land: world, launch } = preset("slope");
  const ball: Ball = { ...launch, t: 0 };
  for (let i = 0; i < 2000; i++) step(ball, world);
  assert.ok(Math.abs(ball.x - (launch.x + launch.vx * 2)) < 1e-9);
  assert.ok(Math.abs(ball.y - (launch.y + launch.vy * 2 - 0.5 * 0.25 * 4)) < 1e-9);
});

const EXPECTED: Record<string, Partial<Record<Quantity, boolean>>> = {
  flat: { energy: true, px: true, py: true, angular: true },
  slope: { energy: true, px: true, py: false, angular: false },
  well: { energy: true, px: false, py: false, angular: true },
  two: { energy: true, px: false, py: false, angular: false },
  ripples: { energy: true, px: false, py: true, angular: false },
  pulse: { energy: false, px: false, py: false, angular: true },
  wave: { energy: false, px: false, py: true, angular: false, combo: true },
};

for (const { id, label: name, land: world, launch } of PRESETS) {
  test(`${name}: map symmetries are right, and its launch shows them`, () => {
    assert.deepEqual(symmetries(world), EXPECTED[id]);
    const { rec } = run(world, launch, 10);
    for (const key of Object.keys(EXPECTED[id]!) as Quantity[]) assert.equal(rec.steady(key), EXPECTED[id]![key], key);
  });
}

test("in 150 random worlds, every symmetry comes with a constant quantity", () => {
  const r = random(1918);
  const snap = (v: number) => Math.round(v * 4) / 4;
  let checked = 0;
  for (let n = 0; n < 150; n++) {
    const pivot = { x: snap(r() * 4 - 2), y: snap(r() * 4 - 2) };
    const features: Feature[] = [];
    const kind = Math.floor(r() * 4);
    if (kind === 0) features.push({ kind: "bump", ...pivot, a: r() * 4 - 2.5, s: 0.6 + r() });
    if (kind === 1) features.push({ kind: "slope", a: r() * 0.5, dir: 90 * Math.floor(r() * 4) });
    if (kind === 2) features.push({ kind: "ripples", a: r() * 0.8, dir: 90 * Math.floor(r() * 4), k: 2, c: r() < 0.5 ? 0 : r() });
    if (kind === 3) for (let i = 0; i < 3; i++) features.push({ kind: "bump", x: r() * 8 - 4, y: r() * 6 - 3, a: r() * 4 - 2.5, s: 0.6 + r() });
    const world: Land = { features, pulse: r() < 0.3, pivot };
    const launch = { x: r() * 8 - 4, y: r() * 6 - 3, vx: r() * 3 - 1.5, vy: r() * 3 - 1.5 };
    const flags = symmetries(world);
    const { rec } = run(world, launch, 6);
    for (const key of Object.keys(flags) as Quantity[]) {
      if (!flags[key]) continue;
      checked++;
      assert.ok(rec.steady(key), `world ${n}: ${key} drifted by ${rec.range[key]![1] - rec.range[key]![0]}`);
    }
  }
  assert.ok(checked > 150, `only ${checked} symmetries came up`);
});

test("a broken symmetry can still look steady on one special launch", () => {
  const { land: world } = preset("two");
  const along = run(world, { x: -3.5, y: 0, vx: 0.5, vy: 0 }, 8).rec;
  assert.equal(symmetries(world).py, false);
  assert.equal(along.steady("py"), true);
});

test("moving the pivot off the well breaks turning, and moving it back restores it", () => {
  const world = structuredClone(preset("well").land) as { features: Feature[]; pulse: boolean; pivot: { x: number; y: number } };
  world.pivot.x = 0.25;
  assert.equal(symmetries(world).angular, false);
  world.pivot.x = 0;
  assert.equal(symmetries(world).angular, true);
});

test("the combined quantity only exists when a wave moves", () => {
  assert.equal(drift(preset("ripples").land), null);
  assert.ok(!("combo" in measure({ x: 0, y: 0, vx: 1, vy: 0, t: 0 }, preset("ripples").land)));
});

test("every goal can be reached with the available tools", () => {
  const bump = (x: number): Feature => ({ kind: "bump", x, y: 0, a: -2, s: 1.2 });
  const wave: Feature = { kind: "ripples", a: 0.35, dir: 0, k: 2, c: 0 };
  const answers: Record<string, Pick<Land, "features" | "pulse">> = {
    centre: { features: [bump(0)], pulse: false },
    stripe: { features: [wave], pulse: false },
    energy: { features: [bump(-2), bump(2)], pulse: false },
    spin: { features: [bump(0)], pulse: true },
    updown: { features: [wave], pulse: true },
    none: { features: [bump(-2), bump(2)], pulse: true },
  };
  for (const goal of GOALS) {
    const flags = symmetries({ ...answers[goal.id]!, pivot: { x: 0, y: 0 } });
    for (const key of ["energy", "px", "py", "angular"] as const) assert.equal(flags[key], goal.keep.includes(key), `${goal.id} ${key}`);
  }
});

test("shared links survive a round trip and reject bad input", () => {
  const { land: world, launch } = preset("wave");
  assert.deepEqual(decode(encode(world, launch)), { land: world, launch });
  assert.equal(decode("not json"), null);
  assert.equal(decode(encodeURIComponent('{"f":3}')), null);
  const wild = decode(encodeURIComponent(JSON.stringify({ f: [{ kind: "bump", x: 1e99, a: "x", s: 0 }, { kind: "evil" }], l: { vx: 900 } })))!;
  assert.equal(wild.land.features.length, 1);
  assert.deepEqual(wild.land.features[0], { kind: "bump", x: 6, y: 0, a: -2, s: 0.5 });
  assert.equal(wild.launch.vx, 4);
});
