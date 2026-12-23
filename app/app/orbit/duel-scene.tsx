"use client";

// The energy landscape as a real shape. Height is energy, so falling inwards means rolling downhill.

import { useCallback, useMemo } from "react";
import { SceneStage, type Frame, type Grab, type Shot } from "@/components/scene/stage";
import type { LawDuelResult, LawSample, PinnH3Launch } from "@/lib/hamiltonian";
import { CORAL, CYAN, PALE, SUN } from "@/lib/scene/color";
import { sheet } from "@/lib/scene/mesh";
import { probe } from "@/lib/scene/models";
import type { Color } from "@/lib/scene/scene";
import { add, clamp, length, normalize, scale, sub, type Vec3 } from "@/lib/scene/vector";

const INNER = .24, OUTER = 3.4;
/** Energy at a distance for the slightly changed gravity used here: the push fades as 1 / r^2.1. */
const height = (r: number) => -.52 * Math.max(INNER, r) ** -1.1 + .3;
const on = (x: number, y: number, lift = .035): Vec3 => [x, height(Math.hypot(x, y)) + lift, -y];
const STAR: Vec3 = [0, height(.42) - .1, 0];
const radiusAt = (u: number) => INNER + (OUTER - INNER) * u ** 1.45;
const shareAt = (r: number) => ((r - INNER) / (OUTER - INNER)) ** (1 / 1.45);
const well = () => sheet("duel-well", 90, 128, (u, v) => {
  const r = radiusAt(u), a = v * Math.PI * 2;
  return [r * Math.cos(a), height(r), r * Math.sin(a), 1 - u];
});

export function DuelScene({ launch, result, progress, still, onLaunchChange }: Readonly<{
  launch: PinnH3Launch;
  result: LawDuelResult | null;
  progress: number;
  still: boolean;
  onLaunchChange: (launch: PinnH3Launch) => void;
}>) {
  const flying = Boolean(result) && progress < 1;
  const runs = useMemo(() => {
    if (!result) return null;
    const limit = progress * 3 * Math.PI * 2;
    const cut = (samples: readonly LawSample[]) => {
      const seen: Vec3[] = [];
      for (const point of samples) { if (point.time > limit) break; if (point.radius > OUTER * 1.6) break; seen.push(on(point.x, point.y)); }
      return seen;
    };
    return { target: result.target.samples.map((point) => on(point.x, point.y, .01)), structured: cut(result.structured.samples), baseline: cut(result.baseline.samples) };
  }, [progress, result]);
  const start = on(launch.radius * Math.cos(launch.angleRadians), launch.radius * Math.sin(launch.angleRadians));
  const way: Vec3 = [-Math.sin(launch.angleRadians), 0, -Math.cos(launch.angleRadians)];

  const shot = useCallback((time: number): Shot => ({
    target: [0, -.32, 0], distance: 5.2, yaw: .5 + time * (flying ? .05 : .02), pitch: flying ? .46 : .56, focal: 1.7,
  }), [flying]);

  const draw = useCallback(({ scene, time, compact, label }: Frame) => {
    scene.sky(.62);
    scene.ball("star", { at: STAR, radius: .17, tint: [1, .55, .2], power: 1.25 });
    scene.sheet(well(), { at: [0, 0, 0], low: [.13, .16, .62], high: [1.2, .42, .16], lines: [26, 48], glass: true, flow: time, band: [shareAt(.6), shareAt(1.6), 1], fade: .95 });
    const facing = Math.atan2(-scene.camera.eye[2], scene.camera.eye[0]) + .5;
    if (!compact) label("They practised in this band", on(1.5 * Math.cos(facing), 1.5 * Math.sin(facing)), "#ffd98a");
    if (runs) {
      scene.line(runs.target, { color: PALE, width: 2.2, power: .75, fade: [.8, .8], behind: .1 });
      const fly = (points: readonly Vec3[], color: Color, name: string, hex: string) => {
        const head = points.at(-1);
        if (!head) return;
        scene.line(points, { color, width: 3.6, power: 1.7, fade: [.12, 1], behind: .12 });
        const before = points.at(-3) ?? add(head, scale(way, -1)), move = sub(head, before);
        scene.solid(probe(), { at: add(head, [0, .035, 0]), size: .062, forward: length(move) > 1e-6 ? normalize(move) : way, sun: normalize(sub(STAR, head)), fill: [.10, .12, .2], fillWay: [0, 1, 0], power: 1.3 });
        scene.glow(head, 34, color, 1.7);
        label(name, head, hex);
      };
      fly(runs.structured, CYAN, "Energy AI", "#8cecf7");
      fly(runs.baseline, CORAL, "Push AI", "#ff9c91");
    }
    if (!flying) {
      const tip = add(start, scale(way, .22 + .3 * launch.tangentialSpeedRatio));
      scene.line([start, tip], { color: SUN, width: 5, power: 1.8, fade: [1, .15] });
      if (!runs) scene.solid(probe(), { at: add(start, [0, .035, 0]), size: .075, forward: way, sun: normalize(sub(STAR, start)), fill: [.2, .2, .3], fillWay: [0, 1, 0], power: 1.5 });
      scene.glow(start, 40, SUN, 1.9);
      label("Drag to move the start", start, "#ffd98a");
    }
  // way and start follow from the launch.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flying, launch, runs]);

  const grab: Grab = useCallback((scene, x, y) => {
    const at = scene.place(start);
    if (!at || Math.hypot(at[0] - x, at[1] - y) > 36) return null;
    return (ray) => {
      // Meet the well at the height the point has now. Close enough, and it settles as you drag.
      const t = (start[1] - ray.from[1]) / ray.way[1];
      if (!Number.isFinite(t) || t < 0) return;
      const px = ray.from[0] + ray.way[0] * t, py = -(ray.from[2] + ray.way[2] * t);
      onLaunchChange({ ...launch, radius: clamp(Math.hypot(px, py), .42, 2), angleRadians: Math.atan2(py, px) });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launch, onLaunchChange]);

  return <SceneStage label="Two probes circle a star inside a funnel that shows energy. Each follows the gravity its AI learned." shot={shot} shotKey={flying ? "fly" : "ready"} draw={draw} still={still} grab={grab} zoom={[.3, 3]} />;
}
