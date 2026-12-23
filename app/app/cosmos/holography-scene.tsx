"use client";

// Four pictures: a region full of things, a horizon made of cells, a world inside a boundary, and hidden dimensions.

import { useMemo } from "react";
import { SceneStage, type Frame, type Shot } from "@/components/scene/stage";
import { BLUE, CYAN, PALE } from "@/lib/scene/color";
import { sheet, type Mesh } from "@/lib/scene/mesh";
import { calabiYau, orion, probe, rock } from "@/lib/scene/models";
import { Dust, Streaks } from "@/lib/scene/scene";
import { add, clamp, normalize, scale, smooth, sub, type Vec3 } from "@/lib/scene/vector";

export type HolographyView = "volume" | "area" | "ads" | "dimensions";
const SUNLIGHT = normalize([-.55, .55, .65]);
const ring = (radius: number, tilt: number, lift = 0) => Array.from({ length: 129 }, (_, index): Vec3 => {
  const a = index / 128 * Math.PI * 2, x = Math.cos(a) * radius, z = Math.sin(a) * radius;
  return [x, lift + x * Math.sin(tilt), z * Math.cos(tilt * .5)];
});
const onRing = (radius: number, tilt: number, angle: number): Vec3 => [Math.cos(angle) * radius, Math.cos(angle) * radius * Math.sin(tilt), Math.sin(angle) * radius * Math.cos(tilt * .5)];

const flat = (): Mesh => sheet("slice", 1, 1, (u, v) => [(u - .5) * 2.12, 0, (.5 - v) * 2.12, 0]);
const wall = (): Mesh => sheet("cylinder", 96, 24, (u, v) => { const a = u * Math.PI * 2; return [Math.cos(a), (v - .5) * 3.1, Math.sin(a), Math.abs(v - .5) * 2]; });
const SPARKS = new Dust(700), PATHS = new Streaks(300);

/** Every point of space could hide a shape like this. A small copy sits at each corner of a grid. */
const LATTICE = Array.from({ length: 6 * 4 * 6 }, (_, index): Vec3 => [(index % 6 - 2.5) * 2.6, (Math.floor(index / 6) % 4 - 1.5) * 2.4, (Math.floor(index / 24) - 2.5) * 2.6]).filter(([x, y, z]) => Math.hypot(x, y, z) > 2.7);

export function HolographyScene({ view, title, paused, still }: Readonly<{ view: HolographyView; title: string; paused: boolean; still: boolean }>) {
  const began = useMemo(() => ({ view: "", at: 0 }), []);

  const shot = (time: number): Shot => {
    const turn = time * .035;
    if (view === "volume") return { target: [0, 0, 0], distance: 5.4, yaw: .4 + turn, pitch: .24, focal: 1.7 };
    if (view === "area") return { target: [0, 0, 0], distance: 5.6, yaw: 2 + turn * .6, pitch: .16, focal: 1.7 };
    if (view === "ads") return { target: [0, 0, 0], distance: 5, yaw: turn * .7, pitch: .5 + .1 * Math.sin(time * .12), focal: 1.7 };
    return { target: [0, 0, 0], distance: 4.3, yaw: 5 + turn * 1.6, pitch: .3 + .12 * Math.sin(time * .1), focal: 1.7 };
  };

  const draw = ({ scene, time, compact, label }: Frame) => {
    // eslint-disable-next-line react-hooks/immutability
    if (began.view !== view) { began.view = view; began.at = time; }
    const since = still ? 9 : time - began.at, up = scene.camera.up, eye = normalize(scene.camera.eye);

    if (view === "volume") {
      scene.sky(.5);
      scene.ball("star", { at: [0, 0, 0], radius: .19, tint: [1, .62, .24], power: 1.15 });
      const orbits: readonly (readonly [number, number, number])[] = [[.52, .25, .9], [.86, -.18, .55], [1.24, .32, .34]];
      orbits.forEach(([radius, tilt]) => scene.line(ring(radius, tilt), { color: BLUE, width: 2, power: .55, behind: .1 }));
      const at = orbits.map(([radius, tilt, speed], index) => onRing(radius, tilt, time * speed + index * 2.2));
      const lit = (point: Vec3) => normalize(scale(point, -1));
      scene.ball("planet", { at: at[0]!, radius: .075, tint: [.95, .42, .2], sun: lit(at[0]!), spin: time, power: 1.4 });
      scene.ball("earth", { at: at[1]!, radius: .12, sun: lit(at[1]!), spin: -time * .5, tilt: .4, clouds: time * .02, power: 1.2 });
      const moon = add(at[1]!, [Math.cos(time * 1.7) * .22, .04, Math.sin(time * 1.7) * .22]);
      scene.ball("moon", { at: moon, radius: .034, sun: lit(moon), power: 1.3 });
      scene.ball("planet", { at: at[2]!, radius: .18, tint: [.85, .68, .45], sun: lit(at[2]!), spin: time * .7, tilt: .3, power: 1.4 });
      const ship: Vec3 = [Math.sin(time * .3) * .9, .72, Math.cos(time * .3) * .9];
      scene.solid(orion(), { at: ship, size: .085, forward: [Math.cos(time * .3), 0, -Math.sin(time * .3)], sun: lit(ship), fill: [.12, .12, .2], power: 1.4 });
      const far: Vec3 = [Math.cos(time * .2) * .7, -.85, Math.sin(time * .2) * .7];
      scene.solid(probe(), { at: far, size: .1, forward: [-Math.sin(time * .2), 0, Math.cos(time * .2)], sun: lit(far), fill: [.12, .12, .2], power: 1.4 });
      for (let index = 0; index < 16; index += 1) {
        const a = index * 2.4 + time * .07, r = 1.02 + .13 * Math.sin(index * 5.1), stone: Vec3 = [Math.cos(a) * r, .1 * Math.sin(index * 7.7), Math.sin(a) * r];
        scene.solid(rock(), { at: stone, size: .014 + .012 * Math.abs(Math.sin(index * 3.3)), forward: normalize([Math.sin(index + time), 1, Math.cos(index)]), sun: lit(stone), fill: [.05, .05, .08], power: 1.4 });
      }
      scene.ball("glass", { at: [0, 0, 0], radius: 1.55, tint: [.35, .45, 1.4], power: 1.3 * smooth(since / 1.5), sun: SUNLIGHT });
    }

    if (view === "area") {
      scene.hole({ at: [0, 0, 0], radius: .62, disk: 0, time, steps: 220, sky: .9 });
      // The shadow is wider than the hole, so the cells are drawn at the size the dark circle appears.
      scene.ball("cells", { at: [0, 0, 0], radius: 1.42, spin: time * .07, tilt: .35, clouds: smooth(since / 3.2), power: 1.5 });
      if (!compact && since > 2.6) label("One patch, one piece of information", scale(up, -1.62), "#a9d4ff");
    }

    if (view === "ads") {
      scene.sky(.45);
      const slices = 5, levels = Array.from({ length: slices }, (_, index) => ((index + (time * .055) % 1) / slices)), above = scene.camera.eye[1] > 0;
      scene.sheet(wall(), { at: [0, 0, 0], low: [.03, .42, .8], high: [.02, .10, .35], lines: [28, 8], glass: true, fade: 1.1 * smooth(since / 2), flow: time });
      // The far slices go down first, so the near ones lie over them.
      levels.sort((a, b) => (above ? a - b : b - a)).forEach((level) => {
        const fade = smooth(level / .16) * smooth((1 - level) / .16) * smooth(since / 1.4);
        scene.disc(flat(), { at: [0, (level - .5) * 2.9, 0], fade, flow: time, age: level * 4 });
      });
      SPARKS.clear();
      for (let index = 0; index < 700; index += 1) {
        const pick = Math.abs(Math.sin(index * 78.233) * 43758.5453) % 1, a = index * 2.399963 + time * (index % 2 ? .35 : -.28), y = ((pick + time * .012) % 1 - .5) * 2.9;
        SPARKS.add([Math.cos(a) * 1.004, y, Math.sin(a) * 1.004], 4, index % 5 ? CYAN : PALE, (.35 + .65 * Math.sin(time * 2 + index) ** 2) * smooth((1.45 - Math.abs(y)) / .3));
      }
      scene.dust(SPARKS);
      if (!compact) {
        const side = scene.camera.right;
        label("Quantum theory on the edge", add(scale(side, 1.02), [0, .55, 0]), "#8cecf7");
        label("Gravity inside", [0, 1.42, 0], "#ffd98a", true);
      }
    }

    if (view === "dimensions") {
      scene.sky(.42);
      const grow = smooth(since / 1.8), light = normalize(add(scene.camera.right, add(up, eye)));
      PATHS.clear();
      for (const point of LATTICE) {
        const near = clamp(1.25 - Math.hypot(...sub(point, scene.camera.eye)) / 13), next = add(point, [2.6, 0, 0]);
        scene.sheet(small(), { at: point, size: .19 * grow, forward: normalize([Math.sin(time * .25), .3, Math.cos(time * .25)]), low: [.20, .13, .62], high: [1, .46, .13], lines: [0, 0], sun: light, fade: near, flow: time });
        PATHS.add(point, add(point, [0, 2.4, 0]), BLUE, .16 * near, .16 * near); PATHS.add(point, next, BLUE, .16 * near, .16 * near); PATHS.add(point, add(point, [0, 0, 2.6]), BLUE, .16 * near, .16 * near);
      }
      scene.streaks(PATHS, 1.6);
      scene.sheet(calabiYau(), { at: [0, 0, 0], size: .82 * grow, forward: normalize([Math.sin(time * .16), .35, Math.cos(time * .16)]), low: [.20, .13, .62], high: [1, .46, .13], lines: [5, 5], sun: light, flow: time });
      scene.glow([0, 0, 0], -4.6, [.35, .16, 1], .28);
    }
  };

  return <SceneStage label={`${title}. An animated picture of the idea explained beside it.`} shot={shot} shotKey={view} draw={draw} paused={paused} still={still} zoom={[.35, 3]} />;
}

/** The same shape with fewer pieces, for the crowd in the distance. */
const small = (): Mesh => calabiYau(8);
