// The objects that fly through the worlds. All point along -z with +y up, about two units long.

import { Builder, moved, sheet, turned, type Mesh, type Paint } from "./mesh.ts";
import { normalize, type Vec3 } from "./vector.ts";

const once = <T>(make: () => T) => { let made: T | undefined; return () => (made ??= make()); };
const SILVER: Paint = [.42, .43, .46, .75], WHITE: Paint = [.62, .62, .6, .3], DARK: Paint = [.03, .03, .035, .55], GOLD: Paint = [.55, .33, .08, .85], CELL: Paint = [.012, .025, .11, .95], CELL2: Paint = [.02, .042, .16, .95];

function wing(build: Builder, length: number, width: number, panels: number): void {
  const each = length / panels;
  build.box([length, .022, .05], [length / 2, 0, 0], SILVER);
  for (let panel = 0; panel < panels; panel += 1) {
    const x = panel * each + .04;
    for (let column = 0; column < 4; column += 1) for (let row = 0; row < 6; row += 1) {
      const w = (each - .07) / 4, d = width / 6;
      build.box([w - .012, .012, d - .012], [x + w * (column + .5), 0, -width / 2 + d * (row + .5)], (column + row) % 2 ? CELL : CELL2);
    }
    build.box([each - .05, .008, width], [x + (each - .07) / 2, -.008, 0], SILVER);
  }
}

/** The Orion crew capsule with its European service module and four solar wings. */
export const orion = once((): Mesh => {
  const build = new Builder();
  build.lathe([[.0, -1.12], [.2, -1.11], [.27, -1.04]], SILVER);
  build.lathe([[.27, -1.04], [.36, -.9], [.5, -.68], [.64, -.46], [.78, -.24]], (part, side) => (side % 10 < 1 && part > 0 ? DARK : part === 0 ? SILVER : [.34, .35, .38, .55]));
  build.lathe([[.78, -.24], [.8, -.2], [.76, -.12]], DARK);
  build.lathe([[.76, -.12], [.76, .02]], WHITE);
  build.lathe([[.76, .02], [.7, .06], [.7, .62]], (part, side) => (part === 0 ? SILVER : side % 5 === 0 ? SILVER : side % 10 < 5 ? WHITE : [.5, .49, .47, .35]));
  build.lathe([[.7, .62], [.5, .72], [.0, .74]], GOLD);
  build.lathe([[.1, .72], [.14, .82], [.24, .98], [.3, 1.14]], [.16, .13, .12, .8]);
  for (let index = 0; index < 8; index += 1) {
    const a = index / 8 * Math.PI * 2;
    build.within(moved([Math.cos(a) * .48, Math.sin(a) * .48, .74]), () => build.lathe([[.018, 0], [.045, .1]], SILVER, 10));
  }
  [[.24, .5], [-.24, .5]].forEach(([x, y]) => build.box([.12, .1, .16], [x!, y!, -.5], [.01, .02, .04, 1]));
  for (let index = 0; index < 4; index += 1) build.within(turned([0, 0, 1], Math.PI / 4 + index * Math.PI / 2), () => {
    build.within(moved([.68, 0, .46]), () => build.within(turned([1, 0, 0], 1.18), () => wing(build, 2.5, .66, 3)));
  });
  return build.build();
});

/** A small deep-space probe with a dish. */
export const probe = once((): Mesh => {
  const build = new Builder();
  build.lathe([[.0, -.42], [.34, -.4], [.36, -.36], [.36, .3], [.3, .36], [.0, .38]], (part, side) => (part === 3 && side % 2 === 0 ? GOLD : [.48, .28, .07, .8]), 8);
  build.within(moved([0, .44, 0]), () => build.within(turned([1, 0, 0], -Math.PI / 2 + .25), () => {
    build.lathe([[.02, .04], [.24, .1], [.44, .24], [.56, .4]], WHITE);
    build.lathe([[.0, .5], [.03, .5], [.015, .06]], SILVER, 8);
  }));
  for (const side of [0, Math.PI]) build.within(turned([0, 1, 0], side), () => build.within(moved([.36, 0, 0]), () => build.within(turned([1, 0, 0], .3), () => wing(build, 1.5, .55, 2))));
  build.lathe([[.08, .36], [.14, .5], [.2, .62]], DARK, 20);
  return build.build();
});

/** The ship used in the warp drive. */
export const warpShip = once((): Mesh => {
  const build = new Builder(), hull: Paint = [.5, .5, .54, .6];
  build.lathe([[.0, -1.25], [.07, -1.15], [.15, -.9], [.2, -.5], [.22, 0], [.2, .55], [.14, .8]], (part, side) => (side % 8 === 0 ? SILVER : part === 2 ? DARK : hull), 32);
  build.lathe([[.14, .8], [.1, .84], [.0, .8]], [.1, .4, .8, .9], 24);
  for (const [z, size] of [[-.38, .78], [.38, .78]] as const) {
    const ring = 56, tube = 10;
    for (let i = 0; i < ring; i += 1) for (let j = 0; j < tube; j += 1) {
      const at = (a: number, b: number): Vec3 => { const u = a / ring * Math.PI * 2, v = b / tube * Math.PI * 2, r = size + .055 * Math.cos(v); return [r * Math.cos(u), r * Math.sin(u), z + .11 * Math.sin(v)]; };
      const n = (a: number, b: number): Vec3 => { const u = a / ring * Math.PI * 2, v = b / tube * Math.PI * 2; return [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)]; };
      const paint = i % 7 === 0 ? GOLD : hull;
      build.triangle(at(i, j), at(i + 1, j), at(i + 1, j + 1), paint, [n(i, j), n(i + 1, j), n(i + 1, j + 1)]);
      build.triangle(at(i, j), at(i + 1, j + 1), at(i, j + 1), paint, [n(i, j), n(i + 1, j + 1), n(i, j + 1)]);
    }
    for (let index = 0; index < 4; index += 1) build.within(turned([0, 0, 1], index * Math.PI / 2 + Math.PI / 4), () => build.box([.56, .035, .13], [.46, 0, z], SILVER));
  }
  return build.build();
});

const IRON: Paint = [.05, .05, .056, .7];
/** Newton's cannon, with the mouth at the front. */
export const cannon = once((): Mesh => {
  const build = new Builder(), wood: Paint = [.17, .085, .035, .25];
  build.within(moved([0, .3, 0]), () => {
    build.lathe([[.0, 1.02], [.09, .98], [.05, .9], [.24, .84], [.27, .7], [.25, .3], [.21, -.4], [.19, -.95], [.25, -1.0], [.26, -1.12], [.2, -1.16]], (part) => (part === 9 ? GOLD : IRON), 36);
    build.lathe([[.2, -1.16], [.13, -1.15], [.12, -.5]], [.005, .005, .005, 0], 28);
  });
  for (const x of [-.36, .36]) {
    build.within(moved([x, 0, .1]), () => build.within(turned([0, 1, 0], Math.PI / 2), () => {
      build.lathe([[.34, -.05], [.4, -.05], [.4, .05], [.34, .05], [.34, -.05]], IRON, 32);
      for (let spoke = 0; spoke < 5; spoke += 1) build.within(turned([0, 0, 1], spoke * Math.PI / 5), () => build.box([.7, .05, .05], [0, 0, 0], wood));
    }));
    build.box([.08, .24, 1.3], [x * .6, .02, .5], wood);
  }
  build.box([.6, .06, .06], [0, 0, .1], IRON);
  return build.build();
});

export const cannonball = once((): Mesh => { const build = new Builder(); build.ball(1, IRON); return build.build(); });

const wave = (n: Vec3, seed: number) => Math.sin(n[0] * 5.1 + seed) * Math.sin(n[1] * 4.3 + seed * 2) * Math.sin(n[2] * 4.7 + seed * 3);
export const rock = once((): Mesh => { const build = new Builder(); build.ball(1, [.2, .19, .18, .15], (n) => wave(n, 1) * .22 + wave([n[0] * 2.3, n[1] * 2.1, n[2] * 2.2], 4) * .1, 20); return build.build(); });

/** The two things you can throw into the black hole. */
export const shapes = once((): Readonly<Record<"triangle" | "wave", Mesh>> => {
  const pyramid = new Builder(), coil = new Builder(), paint: Paint = [1, .55, .06, .8];
  const top: Vec3 = [0, 1.05, 0], base = [0, 1, 2].map((i): Vec3 => [Math.cos(i * 2.0944) * .95, -.55, Math.sin(i * 2.0944) * .95]);
  base.forEach((point, index) => pyramid.triangle(top, base[(index + 1) % 3]!, point, paint));
  pyramid.triangle(base[0]!, base[1]!, base[2]!, paint);
  const along = (t: number): Vec3 => [Math.cos(t * 15) * (.25 + .6 * t), (t - .5) * 1.5, Math.sin(t * 15) * (.25 + .6 * t)];
  for (let i = 0; i < 90; i += 1) for (let j = 0; j < 8; j += 1) {
    const at = (a: number, b: number): readonly [Vec3, Vec3] => {
      const t = a / 90, p = along(t), v = b / 8 * Math.PI * 2, out = normalize([p[0], 0, p[2]]), n: Vec3 = [out[0] * Math.cos(v), Math.sin(v), out[2] * Math.cos(v)];
      return [[p[0] + n[0] * .13, p[1] + n[1] * .13, p[2] + n[2] * .13], n];
    };
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
    coil.triangle(a[0], b[0], c[0], paint, [a[1], b[1], c[1]]);
    coil.triangle(a[0], c[0], d[0], paint, [a[1], c[1], d[1]]);
  }
  return { triangle: pyramid.build(), wave: coil.build() };
});

/**
 * A slice through the Fermat quintic, the best-known Calabi-Yau shape: z1^5 + z2^5 = 1.
 * It has more real dimensions than we can see, so one of them is mixed in by an angle.
 */
export function calabiYau(detail = 30): Mesh {
  const n = 5, angle = Math.PI / 4;
  return sheet(`calabi-yau-${detail}`, detail, detail, (u, v, patch) => {
    const x = (u - .5) * 2, y = v * Math.PI / 2, k1 = patch % n, k2 = Math.floor(patch / n);
    const power = (re: number, im: number, turn: number): readonly [number, number] => {
      const size = Math.hypot(re, im) ** (2 / n), phase = Math.atan2(im, re) * 2 / n + turn;
      return [size * Math.cos(phase), size * Math.sin(phase)];
    };
    const z1 = power(Math.cosh(x) * Math.cos(y), Math.sinh(x) * Math.sin(y), 2 * Math.PI * k1 / n);
    const z2 = power(Math.cosh(x) * Math.sin(y), -Math.sinh(x) * Math.cos(y), 2 * Math.PI * k2 / n);
    return [z1[0], z2[0], z1[1] * Math.cos(angle) + z2[1] * Math.sin(angle), ((k1 + k2) % n) / (n - 1)];
  }, n * n);
}
