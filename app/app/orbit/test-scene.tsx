"use client";

// The test bench: any launch round Earth, the exact path, and what the old AI says. One unit is the
// long radius of the orbit it learned.

import { useCallback, useMemo } from "react";
import { SceneStage, type Frame, type Grab, type Shot } from "@/components/scene/stage";
import { stateFromVelocityHandle, velocityHandleTip, type OrbitOverlays, type OrbitState, type OrbitTrace, type Point2 } from "@/lib/orbit";
import { BLUE, CORAL, CYAN, SUN } from "@/lib/scene/color";
import { probe } from "@/lib/scene/models";
import { add, clamp, length, level, normalize, scale, sub, type Vec3 } from "@/lib/scene/vector";

const SUNLIGHT: Vec3 = normalize([.35, .42, .8]);
const PRACTICE = [0, 3, 7, 12, 20, 33, 90, 180, 270, 360, 450, 540, 630, 688, 700, 708, 714, 718, 720];
const at = (point: Point2): Vec3 => level(point.x, point.y);

export function TestScene({ reference, prior, supportTrace, initialState, earthRadius, index, overlays, drawing, learnerArc, follow, still, onInitialStateChange, onLearnerArcChange }: Readonly<{
  reference: OrbitTrace;
  prior: OrbitTrace | null;
  supportTrace: OrbitTrace;
  initialState: OrbitState;
  earthRadius: number;
  index: number;
  overlays: OrbitOverlays;
  drawing: boolean;
  learnerArc: readonly Point2[];
  follow: boolean;
  still: boolean;
  onInitialStateChange: (state: OrbitState) => void;
  onLearnerArcChange: (points: readonly Point2[]) => void;
}>) {
  const paths = useMemo(() => ({
    truth: reference.samples.map((sample) => at(sample.state)),
    ai: prior?.samples.map((sample) => at(sample.state)) ?? null,
    learned: supportTrace.samples.map((sample) => at(sample.state)),
  }), [prior, reference, supportTrace]);
  const box = useMemo(() => {
    let low: Vec3 = [-earthRadius * 1.4, 0, -earthRadius * 1.4], high: Vec3 = [earthRadius * 1.4, 0, earthRadius * 1.4];
    for (const point of [...paths.truth, ...(paths.ai ?? [])]) {
      if (length(point) > 6) continue;
      low = [Math.min(low[0], point[0]), 0, Math.min(low[2], point[2])]; high = [Math.max(high[0], point[0]), 0, Math.max(high[2], point[2])];
    }
    return { middle: scale(add(low, high), .5), reach: length(sub(high, low)) / 2 };
  }, [earthRadius, paths]);
  const here = Math.min(index, paths.truth.length - 1), craft = paths.truth[here]!;
  const speed = normalize(sub(paths.truth[Math.min(here + 1, paths.truth.length - 1)]!, paths.truth[Math.max(0, here - 1)]!));

  const shot = useCallback((time: number): Shot => follow
    ? { target: craft, distance: .62, yaw: Math.atan2(-speed[0], -speed[2]) + .7, pitch: .35, focal: 1.5 }
    : { target: box.middle, distance: box.reach * 2.0, yaw: .3 + Math.sin(time * .06) * .1, pitch: .78, focal: 1.7 }, [box, craft, follow, speed]);

  const draw = useCallback(({ scene, time, label }: Frame) => {
    scene.sky(.7);
    if (overlays.domain) scene.ball("glass", { at: [0, 0, 0], radius: earthRadius, sun: SUNLIGHT, tint: [.12, .42, .9], power: 1.5 });
    else scene.ball("earth", { at: [0, 0, 0], radius: earthRadius, sun: SUNLIGHT, spin: 1.2, tilt: .35, clouds: time * .002 });
    const through = overlays.domain ? .8 : .3;
    if (overlays.trainingSupport) scene.line(paths.learned, { color: BLUE, width: 1.8, power: .5, fade: [.6, .6], behind: .1 });
    scene.line(paths.truth, { color: CYAN, width: 2, power: .5, fade: [.5, .5], behind: through });
    scene.line(paths.truth.slice(0, here + 1), { color: CYAN, width: 4, power: 1.7, fade: [.4, 1], behind: through });
    const ai = paths.ai?.[Math.min(here, paths.ai.length - 1)];
    if (paths.ai && ai) {
      scene.line(paths.ai.slice(0, here + 1), { color: BLUE, width: 3, power: 1.6, fade: [.4, 1], behind: through });
      if (overlays.errorVectors) for (let sample = 0; sample <= here; sample += 30) scene.line([paths.truth[sample]!, paths.ai[Math.min(sample, paths.ai.length - 1)]!], { color: CORAL, width: 3, power: 1.6, behind: through });
      scene.solid(probe(), { at: ai, size: .022, forward: speed, sun: SUNLIGHT, fill: [.08, .12, .2] });
      scene.glow(ai, 30, BLUE, 2, true);
    }
    if (overlays.collocationPolicy) for (const practice of PRACTICE) scene.glow(paths.learned[Math.min(practice, paths.learned.length - 1)]!, 20, BLUE, 1.6, true);
    if (learnerArc.length > 1) scene.line(learnerArc.map(at), { color: SUN, width: 4, power: 1.6, behind: .6 });
    if (here > 0) {
      scene.solid(probe(), { at: craft, size: .03, forward: speed, sun: SUNLIGHT, fill: [.08, .12, .2] });
      scene.glow(craft, 34, CYAN, 2.2, true);
      label("Physics", craft, "#8cecf7");
    } else {
      const tip = at(velocityHandleTip(initialState));
      scene.line([at(initialState), tip], { color: SUN, width: 5, power: 1.8, fade: [1, .5], behind: 1 });
      scene.glow(at(initialState), 38, SUN, 2.4, true);
      scene.glow(tip, 26, SUN, 2, true);
      label("Drag the launch", tip, "#ffd98a");
    }
  }, [craft, earthRadius, here, initialState, learnerArc, overlays, paths, speed]);

  const grab: Grab = useCallback((scene, x, y) => {
    const near = (point: Vec3) => { const spot = scene.place(point); return spot !== null && Math.hypot(spot[0] - x, spot[1] - y) < 26; };
    const onPlane = (change: (point: Point2) => void) => ({ from, way }: Readonly<{ from: Vec3; way: Vec3 }>) => {
      const t = -from[1] / way[1];
      if (Number.isFinite(t) && t > 0) change({ x: from[0] + way[0] * t, y: -(from[2] + way[2] * t) });
    };
    if (drawing) { const points = [...learnerArc]; return onPlane((point) => { points.push(point); onLearnerArcChange(points.slice(-240)); }); }
    if (index > 0) return null;
    if (near(at(velocityHandleTip(initialState)))) return onPlane((point) => {
      const next = stateFromVelocityHandle(initialState, point);
      onInitialStateChange({ ...next, vx: clamp(next.vx, -4.5, 4.5), vy: clamp(next.vy, -4.5, 4.5) });
    });
    if (near(at(initialState))) return onPlane((point) => onInitialStateChange({ ...initialState, x: clamp(point.x, -2.5, 2.5), y: clamp(point.y, -2.5, 2.5) }));
    return null;
  }, [drawing, index, initialState, learnerArc, onInitialStateChange, onLearnerArcChange]);

  return <SceneStage label="An orbit round Earth. Drag the yellow launch point or the end of its line to change it." shot={shot} shotKey={follow ? "follow" : `whole-${reference.samples.length}`} draw={draw} still={still} grab={grab} zoom={[.2, 5]} />;
}
