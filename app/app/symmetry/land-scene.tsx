"use client";

// A block of land floating in space, with a ball sliding over it.

import { useCallback, useMemo, useRef, type RefObject } from "react";
import { SceneStage, type Frame, type Grab, type Shot } from "@/components/scene/stage";
import { CORAL, CYAN, PALE, SUN } from "@/lib/scene/color";
import { sheet } from "@/lib/scene/mesh";
import { add, clamp, level, normalize, scale, smooth, type Vec3 } from "@/lib/scene/vector";
import { FIELD, sample, type Feature, type Land, type Launch, type Quantity } from "@/lib/symmetry/physics";
import { lowest, shiftFor, type Report, type Run } from "./run";

export const PULL = 1.1, FASTEST = 4;
const RISE = .62, PACE = 1.4, BALL = .15, SUNLIGHT: Vec3 = normalize([-.62, .72, .42]);
const DEGREE = Math.PI / 180;

/** The top of the block as a fine grid, then its four sides and its underside. */
const block = () => sheet("land-block", 220, 170, (u, v, patch) => {
  if (patch === 0) return [(u - .5) * 12, 0, (v - .5) * 9, 0];
  if (patch === 5) return [(u - .5) * 12, -1, (v - .5) * 9, 1];
  const across = patch < 3 ? 12 : 9, along = (u - .5) * across, side = patch % 2 ? 1 : -1, down = v < .5 ? 0 : -1;
  return patch < 3 ? [along, down, side * 4.5, 1] : [side * 6, down, along, 1];
}, 6);

const forShader = (features: readonly Feature[]) => features.map((f) => f.kind === "bump" ? { a: [f.x, f.y, f.a, f.s], b: [0, 0, 0, 0] }
  : { a: [Math.cos(f.dir * DEGREE), Math.sin(f.dir * DEGREE), f.a, 0], b: f.kind === "slope" ? [1, 0, 0, 0] : [2, f.k, f.c, 0] });

export interface Test { readonly key: Quantity; readonly id: number }

export function LandScene({ land, launch, run, picked, test, paused, still, onReport, onTestEnd, onLaunchChange, onLandChange, onPick, onDrop }: Readonly<{
  land: Land;
  launch: Launch;
  /** The flight in the air. It is moved on here, once per frame. */
  run: RefObject<Run>;
  picked: number;
  test: Test | null;
  paused: boolean;
  still: boolean;
  onReport: (report: Report) => void;
  onTestEnd: () => void;
  onLaunchChange: (next: Launch) => void;
  onLandChange: (next: Land) => void;
  onPick: (index: number) => void;
  onDrop: () => void;
}>) {
  const clock = useRef({ test: -1, from: 0, told: -1, run: null as Run | null, holding: false });
  const looks = useMemo(() => ({ features: forShader(land.features), pulse: land.pulse, pivot: [land.pivot.x, land.pivot.y] as const, rise: RISE, base: Math.min(-1.1, lowest(land) * RISE - .5), sun: SUNLIGHT }), [land]);

  const shot = useCallback((time: number): Shot => ({ target: [0, -.45, 0], distance: 14.8, yaw: -.42 + Math.sin(time * .06) * .16, pitch: .66, focal: 1.7 }), []);

  const spots = useCallback((t: number) => {
    const on = (x: number, y: number, up = 0): Vec3 => level(x, y, sample(land, x, y, t).v * RISE + up);
    const start = on(launch.x, launch.y, BALL), tip = level(launch.x + launch.vx / PULL, launch.y + launch.vy / PULL, start[1]);
    return { on, start, tip, pivot: level(land.pivot.x, land.pivot.y, 1.5), beads: land.features.map((f) => (f.kind === "bump" ? level(f.x, f.y, Math.max(0, f.a * RISE) + .75) : null)) };
  }, [land, launch]);

  const draw = ({ scene, time, delta, label }: Frame) => {
    const now = clock.current, flight = run.current;
    if (test && now.test !== test.id) { now.test = test.id; now.from = time; }
    if (now.run !== flight) { now.run = flight; now.told = -1; }
    if (!test && !now.holding) flight.advance(still ? (flight.ball.t ? 0 : 12) : delta * PACE);
    if (time - now.told > .1 || now.told < 0 || still) { now.told = time; onReport(flight.report()); }

    const t = now.holding ? 0 : flight.ball.t, { on, start, tip, pivot, beads } = spots(t);
    const ball = now.holding ? start : on(flight.ball.x, flight.ball.y, BALL);
    scene.sky(.7);
    scene.land(block(), { at: [0, 0, 0], time: t, lamp: add(ball, [0, .12, 0]), ...looks });

    if (test) {
      const seconds = still ? 1.5 : time - now.from, u = smooth(seconds / 1.2) - smooth((seconds - 2.9) / 1.1);
      scene.land(block(), { at: [0, 0, 0], time: t, lamp: ball, ...looks, ghost: true, shift: shiftFor(test.key, land, u), fade: smooth(Math.min(seconds / .35, (4 - seconds) / .35)) });
      if (seconds > 4) onTestEnd();
    }

    if (!now.holding && flight.trail.length > 1) scene.line([...flight.trail.map((spot) => on(spot.x, spot.y, BALL)), ball], { color: CYAN, width: 4.5, power: 1.8, fade: [.12, 1], behind: .12 });
    scene.ball("star", { at: ball, radius: BALL, tint: [.55, .95, 1.2], power: 1.1 });

    // The next launch, ready to be dragged.
    scene.line([start, tip], { color: SUN, width: 4, power: 1.5, fade: [.5, 1], behind: .5 });
    scene.glow(start, 26, SUN, 1.6, true); scene.glow(tip, 40, SUN, 2.8, true);
    label("Aim", tip, "#ffd98a");
    beads.forEach((bead, index) => {
      const f = land.features[index]!;
      if (!bead || f.kind !== "bump") return;
      const on2 = index === picked, color = f.a < 0 ? CORAL : CYAN;
      scene.line([on(f.x, f.y), bead], { color, width: 2.4, power: on2 ? 1.6 : .7, fade: [.2, 1], behind: .4 });
      scene.glow(bead, on2 ? 44 : 30, color, on2 ? 3.4 : 2, true);
      if (on2) label(f.a < 0 ? "Well" : "Hill", bead, f.a < 0 ? "#ff9c91" : "#8cecf7", true);
    });
    scene.line([level(land.pivot.x, land.pivot.y, looks.base), pivot], { color: PALE, width: 2, power: .6, fade: [.1, 1], behind: .35 });
    scene.glow(pivot, 24, PALE, 1.5, true);
    label("Pivot", pivot, "#fbf1e6", true);
  };

  const grab: Grab = (scene, x, y) => {
    const { start, tip, pivot, beads } = spots(clock.current.holding ? 0 : run.current.ball.t);
    const near = (point: Vec3, reach = 24) => { const spot = scene.place(point); return spot !== null && Math.hypot(spot[0] - x, spot[1] - y) < reach; };
    const hold = (height: number, change: (x: number, y: number) => void) => ({ from, way }: Readonly<{ from: Vec3; way: Vec3 }>) => {
      const far = (height - from[1]) / way[1];
      if (!Number.isFinite(far) || far <= 0) return;
      clock.current.holding = true;
      const at = add(from, scale(way, far));
      change(at[0], -at[2]);
    };
    const snap = (value: number, limit: number) => clamp(Math.round(value * 4) / 4, -limit, limit);
    if (near(tip, 30)) return hold(tip[1], (px, py) => {
      const vx = (px - launch.x) * PULL, vy = (py - launch.y) * PULL, speed = Math.hypot(vx, vy), fit = speed > FASTEST ? FASTEST / speed : speed < .12 ? 0 : 1;
      onLaunchChange({ ...launch, vx: vx * fit, vy: vy * fit });
    });
    for (const [index, bead] of beads.entries()) {
      const f = land.features[index]!;
      if (bead && f.kind === "bump" && near(bead)) {
        return hold(bead[1], (px, py) => { onPick(index); onLandChange({ ...land, features: land.features.map((old, at) => (at === index ? { ...f, x: snap(px, FIELD.halfW), y: snap(py, FIELD.halfH) } : old)) }); });
      }
    }
    if (near(pivot)) return hold(pivot[1], (px, py) => onLandChange({ ...land, pivot: { x: snap(px, FIELD.halfW), y: snap(py, FIELD.halfH) } }));
    if (near(start)) return hold(start[1], (px, py) => onLaunchChange({ ...launch, x: clamp(px, -FIELD.halfW, FIELD.halfW), y: clamp(py, -FIELD.halfH, FIELD.halfH) }));
    return null;
  };

  return <SceneStage label="A floating block of land with a ball sliding over it. Drag the yellow light to aim the next launch, or a red or blue light to move a well or hill." shot={shot} shotKey="land" draw={draw} paused={paused} still={still}
    grab={grab} onDrop={() => { clock.current.holding = false; onDrop(); }} zoom={[.3, 3]} />;
}
