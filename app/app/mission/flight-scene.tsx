"use client";

// Earth, the Moon and Orion in 3D. One unit is one Earth radius. The paths come from the flight model.

import { useCallback, useMemo, useRef } from "react";
import { SceneStage, type Frame, type Shot } from "@/components/scene/stage";
import { MISSION_CONSTANTS, type MissionState } from "@/lib/mission/physics.ts";
import { BLUE, CYAN, SUN } from "@/lib/scene/color";
import { sheet } from "@/lib/scene/mesh";
import { orion } from "@/lib/scene/models";
import { Dust, type Color } from "@/lib/scene/scene";
import { add, length, level, normalize, scale, smooth, sub, type Vec3 } from "@/lib/scene/vector";

export type FlightView = "orion" | "earth" | "moon" | "fit";
export interface FlightTrail { readonly points: readonly Readonly<{ xM: number; yM: number }>[]; readonly color: Color; readonly strength?: number }

const RADIUS = MISSION_CONSTANTS.earthRadiusM;
const MOON_RADIUS = MISSION_CONSTANTS.moonRadiusM / RADIUS;
const MOON_DISTANCE = MISSION_CONSTANTS.earthMoonDistanceM / RADIUS;
const SUNLIGHT: Vec3 = normalize([-.78, .3, .55]);
const place = (x: number, y: number): Vec3 => level(x / RADIUS, y / RADIUS);
const heading = (way: Vec3) => Math.atan2(way[0], way[2]);

/** How deep gravity's well is, squashed so that Earth and the Moon both show. The Moon sits on the x axis. */
const gravitySheet = () => sheet("earth-moon-gravity", 150, 150, (u, v) => {
  const spread = (t: number) => { const s = (t - .5) * 2; return s * (.25 + .75 * s * s) * 84; };
  const x = spread(u) + 16, z = spread(v);
  const depth = 1 / Math.max(1, Math.hypot(x, z)) + .0123 * 9 / Math.max(MOON_RADIUS * 1.6, Math.hypot(x - MOON_DISTANCE, z));
  return [x, -2.2 - 15 * depth ** .62, z, Math.min(1, depth * 2.6)];
});

const FLAME = new Dust(90);
const RING = Array.from({ length: 241 }, (_, index): Vec3 => level(MOON_DISTANCE * Math.cos(index / 120 * Math.PI), MOON_DISTANCE * Math.sin(index / 120 * Math.PI)));

export function FlightScene({ state, trails, marks = [], view, burning = false, gravity = false, still, label }: Readonly<{
  state: MissionState;
  trails: readonly FlightTrail[];
  marks?: readonly Readonly<{ xM: number; yM: number; name: string }>[];
  view: FlightView;
  burning?: boolean;
  gravity?: boolean;
  still: boolean;
  label: string;
}>) {
  const flame = useRef(0);
  const paths = useMemo(() => trails.map((trail) => ({ ...trail, points: trail.points.map((point) => place(point.xM, point.yM)) })), [trails]);
  const reach = useMemo(() => {
    let far = 0, low: Vec3 = [0, 0, 0], high: Vec3 = [0, 0, 0];
    for (const point of [...paths.flatMap((path) => path.points), place(state.moon.x, state.moon.y)]) {
      low = [Math.min(low[0], point[0]), 0, Math.min(low[2], point[2])]; high = [Math.max(high[0], point[0]), 0, Math.max(high[2], point[2])];
      far = Math.max(far, length(point));
    }
    const end = paths.flatMap((path) => path.points).reduce<Vec3>((best, point) => (length(point) > length(best) ? point : best), place(state.moon.x, state.moon.y));
    return { middle: scale(add(low, high), .5), size: Math.max(12, length(sub(high, low)) / 2), far, turn: heading([-end[2], 0, end[0]]) };
  // The Moon only moves the frame a little, so the view is held steady while it does.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, trails.length > 1 ? paths : trails.length]);

  const ship = place(state.spacecraft.x, state.spacecraft.y), moon = place(state.moon.x, state.moon.y);
  const speed: Vec3 = normalize(level(state.spacecraft.vx, state.spacecraft.vy));
  // To the right of the flight direction, which is away from Earth while circling it.
  const [ahead, , side] = speed, outward: Vec3 = useMemo(() => [-side, 0, ahead], [ahead, side]);

  const shot = useCallback((time: number): Shot => {
    const drift = Math.sin(time * .07) * .16;
    if (view === "orion") {
      const way = normalize(add(scale(speed, length(ship) < 3 ? .55 : -.8), scale(outward, .8)));
      return { target: ship, distance: .036, yaw: heading(way) + drift, pitch: .2 + .05 * Math.sin(time * .09), focal: 1.35 };
    }
    if (view === "earth") return { target: [0, 0, 0], distance: Math.max(4.4, Math.min(24, length(ship) * 1.9)), yaw: heading(SUNLIGHT) + .75 + drift, pitch: .52, focal: 1.7 };
    if (view === "moon") {
      const away = normalize(moon);
      return { target: moon, distance: MOON_RADIUS * 8.2, yaw: heading(add(SUNLIGHT, scale(away, .35))) + .55 + drift * .6, pitch: .2, focal: 1.7 };
    }
    return { target: reach.middle, distance: reach.size * 1.75, yaw: reach.turn + .3 + drift * .5, pitch: .62, focal: 1.7 };
  // Values are read fresh on every frame through the stage.
  }, [view, ship, moon, speed, outward, reach]);

  const draw = useCallback(({ scene, time, delta, label: name }: Frame) => {
    const eye = scene.camera.eye, day = state.elapsedSeconds;
    // From far away true sizes are only a few pixels, so both bodies grow a little as you pull back.
    const grown = 1 + 2.2 * smooth((Math.min(length(eye), length(sub(eye, moon))) - 20) / 80);
    scene.sky(.8);
    scene.ball("earth", { at: [0, 0, 0], radius: grown, sun: SUNLIGHT, spin: -day * 7.292e-5 + 1.9, tilt: .3, clouds: day * 4e-6 + time * .0012 });
    scene.ball("moon", { at: moon, radius: MOON_RADIUS * grown, sun: SUNLIGHT, spin: -Math.atan2(state.moon.y, state.moon.x) + Math.PI / 2 });
    const wide = smooth((length(sub(eye, ship)) - .5) / 6);

    if (gravity) scene.sheet(gravitySheet(), { at: [0, 0, 0], forward: normalize([moon[2], 0, -moon[0]]), low: [.10, .16, .5], high: [.2, .9, 1.2], lines: [60, 60], glass: true, flow: time, edge: .6 });
    if (view === "fit") scene.line(RING, { color: BLUE, width: 1.8, power: .5, fade: [.34, .34], behind: .1 });
    paths.forEach(({ points, color, strength = 1 }) => scene.line(points, { color, width: 3.4, power: 1.5 * strength, fade: [.25, 1], behind: .08 }));
    const last = paths.at(-1)?.points.at(-1);
    if (last && paths.length === 1) scene.line([last, ship], { color: CYAN, width: 3.4, power: 1.5 });

    for (const mark of marks) {
      const at = place(mark.xM, mark.yM);
      scene.glow(at, 26, SUN, 1.6);
      if (wide > .5 && (view !== "fit" || length(at) > 9)) name(mark.name, at, "#ffd98a");
    }

    const near = length(sub(eye, ship)), size = Math.min(.0046, near * .13) + Math.min(.03, Math.max(0, near - .1) * .012);
    if (near < 40) scene.solid(orion(), { at: ship, size, forward: speed, up: normalize([.25, 1, .1]), sun: SUNLIGHT, fill: length(ship) < 3 ? [.10, .17, .3] : [.03, .035, .05], fillWay: scale(normalize(ship), -1) });
    if (burning) {
      flame.current += delta;
      FLAME.clear();
      for (let index = 0; index < 90; index += 1) {
        const age = (index / 90 + flame.current * 2.4) % 1, a = index * 2.399, wild = Math.sin(index * 12.9898) * .5;
        const spread = (.05 + age * .55) * size * (.4 + .6 * Math.abs(wild));
        const back = scale(speed, -size * (1.1 + age * 7)), around = add(scale(outward, Math.cos(a) * spread), [0, Math.sin(a) * spread, 0]);
        FLAME.add(add(back, around), -size * (.5 + age * 1.5), age < .25 ? [.6, .8, 1.6] : [1.5, .62 - age * .3, .16], (1 - age) ** 1.6 * 1.1);
      }
      scene.dust(FLAME, ship);
      scene.glow(add(ship, scale(speed, -size * 1.3)), -size * 7, [1.6, 1.2, .8], .9);
    }
    if (wide > 0) scene.glow(ship, 30, CYAN, 3 * wide);
    if (view === "fit" || length(eye) > 30) { name("Earth", [0, 0, 0], "#a9d4ff"); }
    if (view === "fit") name("Moon", moon);
    if (wide > .5 && length(ship) > (view === "fit" ? 9 : 0)) name("Orion", ship, "#7fe9f5");
  }, [burning, gravity, marks, moon, outward, paths, ship, speed, state, view]);

  return <SceneStage label={label} shot={shot} shotKey={view} draw={draw} still={still} zoom={[.12, 12]} />;
}
