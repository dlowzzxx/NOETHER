"use client";

// Newton's cannon on a mountain far too tall for Earth. The planet, the shot and its path in 3D.

import { useCallback, useMemo, useRef } from "react";
import { SceneStage, type Frame, type Grab, type Shot } from "@/components/scene/stage";
import { CANNONBALL_LIMITS, simulateCannonball, type CannonballConfig, type CannonballTrace } from "@/lib/gravity";
import { BLUE, CYAN, PALE, SUN } from "@/lib/scene/color";
import type { Mesh } from "@/lib/scene/mesh";
import { cannon, cannonball } from "@/lib/scene/models";
import { Dust, type Scene } from "@/lib/scene/scene";
import { add, clamp, cross, dot, length, mix, normalize, scale, smooth, sub, type Vec3 } from "@/lib/scene/vector";

const SUNLIGHT: Vec3 = normalize([-.35, .75, .62]);
/** The model measures y downwards. Up is up here. */
const place = (point: Readonly<{ x: number; y: number }>): Vec3 => [point.x, -point.y, 0];
const TOP = 1.06, REACH = .16;

let peak: Mesh | undefined;
/** A mountain for a planet of radius 1. Its flat top sits just under the cannon and its foot sinks below the sea. */
function mountain(): Mesh {
  if (peak) return peak;
  const side = 220, reach = .17;
  const random = (x: number, z: number) => { let n = Math.imul(x, 374761393) + Math.imul(z, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const noise = (x: number, z: number) => {
    const ix = Math.floor(x), iz = Math.floor(z), fx = smooth(x - ix), fz = smooth(z - iz);
    return (random(ix, iz) * (1 - fx) + random(ix + 1, iz) * fx) * (1 - fz) + (random(ix, iz + 1) * (1 - fx) + random(ix + 1, iz + 1) * fx) * fz;
  };
  const ridges = (x: number, z: number) => { let sum = 0, weight = .5, size = 34; for (let i = 0; i < 6; i += 1) { sum += (1 - Math.abs(noise(x * size + i * 9, z * size + i * 5) * 2 - 1)) * weight; weight *= .5; size *= 2.1; } return sum; };
  const height = (x: number, z: number) => {
    const r = Math.hypot(x, z), rough = ridges(x + 3, z + 7), summit = TOP - 1.0024;
    const rise = summit * Math.exp(-((r / .042) ** 1.15)) * (.72 + .62 * (rough - .25)) + .021 * Math.exp(-((r / .085) ** 2)) * rough - .0075 * smooth((r - .05) / .11);
    return rise + (summit - rise) * smooth(1 - (r - .0035) / .006);
  };
  const at = (x: number, z: number): Vec3 => { const h = 1 + height(x, z), r2 = x * x + z * z; return [x * h, Math.sqrt(1 - r2) * h, z * h]; };
  const vertices = new Float32Array((side + 1) ** 2 * 10), indices = new Uint32Array(side * side * 6);
  for (let row = 0; row <= side; row += 1) for (let column = 0; column <= side; column += 1) {
    // Points crowd towards the middle, where the camera is.
    const spread = (t: number) => { const s = t * 2 - 1; return s * (.3 + .7 * s * s) * reach; };
    const x = spread(column / side), z = spread(row / side), point = at(x, z), e = .0007;
    const normal = normalize(cross(sub(at(x, z + e), at(x, z - e)), sub(at(x + e, z), at(x - e, z))));
    const h = length(point) - 1, flat = dot(normal, normalize(point)), grain = .7 + .6 * noise(x * 900, z * 900);
    const snow = smooth((h - .036 + (flat - .60) * .045 + (grain - 1) * .012) / .008), grass = smooth((.017 - h) / .010) * smooth((flat - .5) / .3), sand = smooth((.0012 - h) / .0008);
    const rock: Vec3 = [.085 * grain, .070 * grain, .062 * grain], green: Vec3 = [.016 * grain, .030 * grain, .011 * grain], white: Vec3 = [.60, .64, .71], beach: Vec3 = [.24, .19, .12];
    const color = mix(mix(mix(rock, green, grass), beach, sand), white, snow);
    vertices.set([...point, ...normal, ...color, .05 + snow * .2], (row * (side + 1) + column) * 10);
    if (row < side && column < side) { const i = row * (side + 1) + column; indices.set([i, i + side + 1, i + 1, i + 1, i + side + 1, i + side + 2], (row * side + column) * 6); }
  }
  return (peak = { vertices, indices, extra: 4 });
}

const RAIN = new Dust(900);

export function CannonballScene({ config, trace, sampleIndex, ghosts, showPull, complete, still, onConfigChange }: Readonly<{
  config: CannonballConfig;
  trace: CannonballTrace | null;
  sampleIndex: number;
  ghosts: readonly CannonballTrace[];
  showPull: boolean;
  complete: boolean;
  still: boolean;
  onConfigChange: (next: CannonballConfig) => void;
}>) {
  const size = config.centralRadius, muzzle: Vec3 = useMemo(() => [0, size * TOP, 0], [size]);
  const aim = config.aimDegrees * Math.PI / 180, forward: Vec3 = useMemo(() => [Math.cos(aim), Math.sin(aim), 0], [aim]);
  const path = useMemo(() => trace?.samples.map(place) ?? [], [trace]);
  const older = useMemo(() => ghosts.map((ghost) => ghost.samples.filter((_, index) => index % 3 === 0).map(place)), [ghosts]);
  const next = useMemo(() => {
    const samples = simulateCannonball(config).samples.map(place), points: Vec3[] = [];
    let far = 0;
    for (const point of samples) { if (points.length) far += length(sub(point, points.at(-1)!)); points.push(point); if (far > config.speedRatio * REACH * 1.5 * size) break; }
    return points;
  }, [config, size]);
  const ball = trace ? path[Math.min(sampleIndex, path.length - 1)]! : null;
  const speed = trace ? normalize(sub(path[Math.min(sampleIndex + 1, path.length - 1)]!, path[Math.max(0, Math.min(sampleIndex, path.length - 2))]!)) : forward;
  const bounds = useMemo(() => {
    const seen = path.filter((point) => length(point) < size * 9);
    let low: Vec3 = [0, size * .4, 0], high: Vec3 = [0, size * 1.1, 0];
    for (const point of seen) { low = [Math.min(low[0], point[0]), Math.min(low[1], point[1]), 0]; high = [Math.max(high[0], point[0]), Math.max(high[1], point[1]), 0]; }
    return { middle: scale(add(low, high), .5), reach: Math.max(size * .5, length(sub(high, low)) / 2) };
  }, [path, size]);
  const step = !trace ? "aim" : complete ? "whole" : "chase";

  const shot = useCallback((time: number): Shot => {
    const drift = Math.sin(time * .08) * .12;
    if (step === "aim") return { target: add(muzzle, [size * .05, size * -.012, 0]), distance: size * .30, yaw: -.62 + drift, pitch: .13, focal: 1.4 };
    if (step === "chase" && ball) {
      const flown = clamp(sampleIndex / Math.max(1, path.length * .16)), out = normalize(ball);
      const way = normalize(add(add(scale(out, .5), scale(speed, -.45)), [0, 0, .85]));
      return { target: ball, distance: size * (.32 + 1.1 * smooth(flown)), yaw: Math.atan2(way[0], way[2]), pitch: Math.asin(way[1]), focal: 1.4 };
    }
    return { target: bounds.middle, distance: bounds.reach * 2.2, yaw: .42 + drift, pitch: .26, focal: 1.7 };
  }, [ball, bounds, muzzle, path.length, sampleIndex, size, speed, step]);

  const seeds = useRef(Array.from({ length: 900 }, (_, index) => {
    const y = 1 - 2 * (index + .5) / 900, a = index * 2.399963, r = Math.sqrt(1 - y * y);
    return { way: [r * Math.cos(a), y, r * Math.sin(a)] as Vec3, start: (Math.sin(index * 91.7) * 43758.5453 % 1 + 1) % 1 };
  }));

  const draw = useCallback(({ scene, time }: Frame) => {
    scene.sky(.75);
    scene.ball("earth", { at: [0, 0, 0], radius: size, sun: SUNLIGHT, spin: 3.5, tilt: 1.45, clouds: 1.1 + time * .002 });
    const lit = { sun: SUNLIGHT, fill: [.10, .16, .28] as const, fillWay: [0, 1, 0] as Vec3 };
    scene.solid(mountain(), { at: [0, 0, 0], size, up: [0, 1, 0], ...lit });
    const gun = size * .0085;
    scene.solid(cannon(), { at: sub(muzzle, [0, gun * .3, 0]), size: gun, forward, ...lit });

    if (showPull) {
      // Dust let go from rest. It falls straight to the middle, faster as it gets closer.
      RAIN.clear();
      const rate = Math.sqrt(config.centralMass) * .16;
      for (const { way, start } of seeds.current) {
        const t = (start + time * rate) % 1, r = size * 3.1 * Math.max(.02, 1 - t * .82) ** (2 / 3);
        if (r < size * 1.004) continue;
        const glow = Math.min(1, t * 5) * (.35 + .9 * (size / r) ** 2);
        for (let tail = 0; tail < 1; tail += 1) RAIN.add(scale(way, r), 3.2, BLUE, glow);
      }
      scene.dust(RAIN);
    }
    older.forEach((points, index) => scene.line(points, { color: PALE, width: 2, power: .5, fade: [.1, .42 - index * .1], behind: .05 }));
    scene.line(next, { color: SUN, width: 4, power: 1.7, fade: [1, .05] });
    const tip = add(muzzle, scale(forward, config.speedRatio * REACH * size));
    scene.glow(tip, 34, SUN, 2.4);
    if (ball) {
      scene.line(path.slice(0, sampleIndex + 1), { color: CYAN, width: 3.6, power: 1.7, fade: [.35, 1], behind: .06 });
      scene.solid(cannonball(), { at: ball, size: size * .006, ...lit });
      scene.glow(ball, 30, CYAN, 2.4);
    }
  }, [ball, config, forward, muzzle, next, older, path, sampleIndex, showPull, size]);

  const grab: Grab = useCallback((scene: Scene, x: number, y: number) => {
    const tip = scene.place(add(muzzle, scale(forward, config.speedRatio * REACH * size)));
    if (!tip || Math.hypot(tip[0] - x, tip[1] - y) > 34) return null;
    return ({ from, way }) => {
      if (Math.abs(way[2]) < 1e-4) return;
      const at = add(from, scale(way, -from[2] / way[2])), dx = at[0] - muzzle[0], dy = at[1] - muzzle[1];
      const { speedRatio, aimDegrees } = CANNONBALL_LIMITS;
      onConfigChange({ ...config, speedRatio: Math.round(clamp(Math.hypot(dx, dy) / REACH / size, speedRatio.min, speedRatio.max) * 100) / 100, aimDegrees: Math.round(clamp(Math.atan2(dy, dx) * 180 / Math.PI, aimDegrees.min, aimDegrees.max)) });
    };
  }, [config, forward, muzzle, onConfigChange, size]);

  return <SceneStage label="A cannon on a mountain, firing sideways round a planet. Drag the yellow light to aim." shot={shot} shotKey={step} draw={draw} still={still} grab={grab} zoom={[.25, 6]} />;
}
