// A hole that slowly leaks away, and what happened to the shape that fell in.

import type { Frame, Shot } from "@/components/scene/stage";
import { BLUE, CYAN, SUN } from "@/lib/scene/color";
import type { Mesh } from "@/lib/scene/mesh";
import { shapes } from "@/lib/scene/models";
import { Dust, Streaks, type Color } from "@/lib/scene/scene";
import { add, clamp, mix, normalize, scale, smooth, type Vec3 } from "@/lib/scene/vector";

export type InformationChannel = "thermal" | "unitary";
export type InformationMessage = "triangle" | "wave";

const random = (index: number, salt: number) => { const value = Math.sin(index * 91.173 + salt * 37.719) * 43758.5453; return value - Math.floor(value); };
const ways = (count: number) => Array.from({ length: count }, (_, index): Vec3 => { const y = 1 - 2 * (index + .5) / count, a = index * 2.399963, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; });
/** Mass left after a share of the lifetime: the smaller the hole, the faster it goes. */
export const massLeft = (lived: number): number => (1 - clamp(lived)) ** (1 / 3);
const RAYS = ways(900), GLOW = new Streaks(900), SPARKS = new Dust(1600), THREADS = new Streaks(500), PAIRS = new Dust(24);
/** Dull red when cold, blue-white when hot. */
const heat = (hot: number): Color => [1.3, .34 + hot * .9, .12 + hot * 1.7];

export function hawkingScene({ progress, cartoon }: Readonly<{ progress: number; cartoon: boolean }>) {
  const mass = massLeft(progress), radius = Math.max(.012, mass), hot = 1 - mass, end = smooth((progress - .93) / .07);
  return {
    key: "hawking",
    shot: (time: number): Shot => ({ target: [0, 0, 0], distance: 2.6 + 5.6 * mass, yaw: 1.4 + time * .035, pitch: .16, focal: 1.7 }),
    draw({ scene, time, label }: Frame) {
      const over = progress >= 1;
      if (over) scene.sky(1); else scene.hole({ at: [0, 0, 0], radius, disk: 0, time, steps: 220 });
      const tint = heat(hot), strength = .10 + hot ** 2 * 1.1;
      GLOW.clear();
      if (!over) RAYS.forEach((way, index) => {
        const age = (random(index, 3) + time * (.10 + hot * .22)) % 1, r = radius * 1.05 + age * (1.6 + 2.6 * hot), wave = .5 + .5 * random(index, 5);
        GLOW.add(scale(way, r), scale(way, r + .04 + .30 * hot * wave), tint, 0, strength * wave * smooth(age * 6) * (1 - age) ** 1.5);
      });
      scene.streaks(GLOW, 2.2);
      if (!over) scene.glow([0, 0, 0], -radius * (4.6 + hot * 7), tint, .10 + hot * .9, false);
      if (cartoon && !over) {
        PAIRS.clear();
        for (let pair = 0; pair < 12; pair += 1) {
          const way = RAYS[(pair * 71 + Math.floor(time * .4 + pair * .37) * 13) % 900]!, age = (time * .4 + pair * .37) % 1, side = normalize([-way[2], .3, way[0]]);
          const born = scale(way, radius * 1.16);
          PAIRS.add(add(born, add(scale(way, age * 1.7), scale(side, age * .3))), 15, SUN, 2 * (1 - age));
          PAIRS.add(add(born, add(scale(way, -age * .24 * radius), scale(side, -age * .2 * radius))), 12, BLUE, 2 * (1 - age));
        }
        scene.dust(PAIRS);
      }
      if (end > 0) {
        const flash = over ? .16 : end ** 3;
        scene.glow([0, 0, 0], -.4 - flash * 9, [1.1, 1.5, 2.4], flash * 2.4, true);
        scene.glow([0, 0, 0], -.15 - flash * 1.6, [3, 3, 3], flash * 6, true);
        label("Nobody knows what happens at the very end", [0, 0, 0], "#fbf1e6");
      }
    },
  };
}

const samples = new Map<Mesh, readonly Vec3[]>();
/** Points spread evenly over a shape's surface. */
function pointsOn(mesh: Mesh): readonly Vec3[] {
  const known = samples.get(mesh);
  if (known) return known;
  const corner = (index: number): Vec3 => { const at = mesh.indices[index]! * 10; return [mesh.vertices[at]!, mesh.vertices[at + 1]!, mesh.vertices[at + 2]!]; };
  const sums: number[] = [];
  let total = 0;
  for (let face = 0; face < mesh.indices.length; face += 3) {
    const [a, b, c] = [corner(face), corner(face + 1), corner(face + 2)], u = add(b, scale(a, -1)), v = add(c, scale(a, -1));
    total += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
    sums.push(total);
  }
  const points = Array.from({ length: 1300 }, (_, index): Vec3 => {
    const pick = (index + .5) / 1300 * total, face = sums.findIndex((sum) => sum >= pick) * 3;
    let u = random(index, 41), v = random(index, 43);
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const [a, b, c] = [corner(face), corner(face + 1), corner(face + 2)];
    return [a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v];
  });
  samples.set(mesh, points);
  return points;
}

const REBUILT: Vec3 = [2.7, .35, 1.2];
export function paradoxScene({ progress, channel, message, island }: Readonly<{ progress: number; channel: InformationChannel; message: InformationMessage; island: boolean }>) {
  const falling = clamp(progress / .24), mass = Math.max(.09, massLeft(clamp((progress - .2) / .8))), linked = channel === "unitary" ? smooth((progress - .5) / .48) : 0;
  const shape = shapes()[message];
  return {
    key: progress >= .5 && channel === "unitary" ? "rebuilt" : "paradox",
    shot: (time: number): Shot => progress >= .5 && channel === "unitary"
      ? { target: [1.35, .15, .5], distance: 7.4, yaw: .35 + Math.sin(time * .1) * .25, pitch: .2, focal: 1.7 }
      : { target: [0, .5 * (1 - smooth(falling)), 0], distance: 6.8, yaw: .35 + Math.sin(time * .1) * .2, pitch: .22, focal: 1.7 },
    draw({ scene, time, label }: Frame) {
      scene.hole({ at: [0, 0, 0], radius: mass, disk: progress < .24 ? .8 : .8 * (1 - smooth((progress - .24) / .16)), time, steps: 220 });
      if (falling < 1) {
        // Falling freely: slow at first, then gone.
        const t = falling ** 1.7, at: Vec3 = [.25 * (1 - t), 2.35 * (1 - t) ** .8 + .1, .9 * (1 - t)];
        scene.solid(shape, { at, size: .36 * (1 - .5 * t), forward: normalize([Math.sin(time * .9), .2, Math.cos(time * .9)]), sun: normalize([-.5, .5, .7]), fill: [.35, .16, .05], fillWay: [0, -1, 0], power: 1.3 });
        scene.glow(at, 90, SUN, .5);
      }
      const points = pointsOn(shape), born = clamp((progress - .2) / .8), turn = time * .3, c = Math.cos(turn), s = Math.sin(turn);
      SPARKS.clear(); THREADS.clear();
      let before: Vec3 | null = null;
      const shown = Math.floor(born * 1300);
      for (let index = 0; index < shown; index += 1) {
        const way = RAYS[(index * 61) % 900]!, age = born - index / 1300;
        const drift = mass * 1.1 + age * (3.2 + random(index, 7) * 3.4) + .15 * Math.sin(time * .5 + index);
        const p = points[index]!, home: Vec3 = add(REBUILT, scale([p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s], .92));
        const pull = linked * smooth(clamp(linked * 1.7 - random(index, 9) * .7));
        const at = mix(scale(way, drift), home, pull), warm = random(index, 19);
        const color: Color = pull > .6 ? [1.5, .82, .12] : warm > .55 ? [.7, .9, 1.4] : warm > .22 ? BLUE : [1.4, .6, .2];
        SPARKS.add(at, 3.6 + random(index, 23) * 2.6, color, .35 + .65 * pull + .25 * Math.min(1, age * 4));
        if (linked > .02 && index % 4 === 0) { if (before && THREADS.count < 320) THREADS.add(before, at, CYAN, .20 * linked, .20 * linked); before = at; }
      }
      scene.streaks(THREADS, 1.6);
      scene.dust(SPARKS);
      if (island) {
        scene.ball("glass", { at: [0, 0, 0], radius: mass * .62, tint: [.7, .5, 1.8], power: 2 });
        scene.glow([0, 0, 0], -mass * 1.5, [.6, .45, 1.6], 1.6, true);
        label("The “island”", [0, 0, 0], "#c3ceff");
      }
      if (linked > .9) label("The shape, spread over all the light", add(REBUILT, [0, -1.0, 0]), "#ffd98a");
    },
  };
}
