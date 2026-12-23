"use client";

// A star, a planet in ordinary gravity and its twin in yours. The funnel is the energy of your gravity.

import { useCallback, useMemo } from "react";
import { SceneStage, type Frame, type Shot } from "@/components/scene/stage";
import { CYAN, PALE, SUN } from "@/lib/scene/color";
import { sheet } from "@/lib/scene/mesh";
import { clamp, type Vec3 } from "@/lib/scene/vector";

type Point = Readonly<{ x: number; y: number }>;
const INNER = .2, OUTER = 3;

export function RuleScene({ reference, candidate, progress, turnRad, fading, strength, still }: Readonly<{
  reference: readonly Point[];
  candidate: readonly Point[];
  progress: number;
  turnRad: number | null;
  /** How much steeper gravity fades than usual, and how strong it is. */
  fading: number;
  strength: number;
  still: boolean;
}>) {
  const well = useMemo(() => {
    // The energy that belongs to a pull of strength / r^(2 + fading).
    const power = 1 + fading, height = (r: number) => -.36 * strength / power * Math.max(INNER, r) ** -power + .16;
    return {
      height,
      mesh: () => sheet(`rule-${fading.toFixed(2)}-${strength.toFixed(2)}`, 72, 112, (u, v) => {
        const r = INNER + (OUTER - INNER) * u ** 1.5, a = v * Math.PI * 2;
        return [r * Math.cos(a), height(r), r * Math.sin(a), 1 - u];
      }),
    };
  }, [fading, strength]);
  const on = useCallback(({ x, y }: Point, lift = .05): Vec3 => [x, well.height(Math.hypot(x, y)) + lift, -y], [well]);
  const paths = useMemo(() => ({ reference: reference.map((point) => on(point)), candidate: candidate.map((point) => on(point, .055)) }), [candidate, on, reference]);

  const shot = useCallback((time: number): Shot => ({ target: [0, -.22, 0], distance: 4, yaw: .35 + time * .025, pitch: .62, focal: 1.7 }), []);
  const draw = useCallback(({ scene, time, label }: Frame) => {
    const star: Vec3 = [0, well.height(.4) - .04, 0];
    scene.sky(.62);
    scene.ball("star", { at: star, radius: .15, tint: [1, .72, .34], power: 1.25 });
    scene.sheet(well.mesh(), { at: [0, 0, 0], low: [.13, .16, .62], high: [1.1, .5, .2], lines: [22, 48], glass: true, flow: time, fade: .85 });
    const fly = (points: readonly Vec3[], planet: Vec3, color: Vec3, tint: Vec3, name: string, hex: string, width: number) => {
      const at = Math.floor(clamp(progress) * (points.length - 1));
      if (progress > 0) scene.line(points.slice(0, at + 1), { color, width, power: 1.5, fade: [.3, 1], behind: .12 });
      const here = points[at]!, sun: Vec3 = [star[0] - here[0], star[1] - here[1] + .1, star[2] - here[2]], far = Math.hypot(...sun);
      scene.ball("planet", { at: here, radius: planet[0], tint, spin: time * .5, sun: [sun[0] / far, sun[1] / far, sun[2] / far], power: 1.3 });
      label(name, here, hex);
    };
    if (!paths.reference.length || !paths.candidate.length) return;
    fly(paths.reference, [.062, 0, 0], PALE, [.75, .62, .5], progress > .02 ? "Ordinary gravity" : "", "#fbf1e6", 2.6);
    fly(paths.candidate, [.072, 0, 0], CYAN, [.12, .55, .8], "Your gravity", "#8cecf7", 3.6);
    if (turnRad !== null && Math.abs(turnRad) > .004) {
      const first = candidate[0]!, from = Math.atan2(first.y, first.x), r = .42;
      const arc = Array.from({ length: 41 }, (_, index) => on({ x: r * Math.cos(from + turnRad * index / 40), y: r * Math.sin(from + turnRad * index / 40) }, .03));
      const spoke = (angle: number) => Array.from({ length: 30 }, (_, index) => { const d = .24 + index / 29 * .62; return on({ x: d * Math.cos(angle), y: d * Math.sin(angle) }, .03); });
      scene.line(arc, { color: SUN, width: 7, power: 2.2 });
      scene.line(spoke(from), { color: SUN, width: 3, power: .9 });
      scene.line(spoke(from + turnRad), { color: SUN, width: 3, power: 1.5 });
      label("How far it turned", arc[20]!, "#ffd98a");
    }
  }, [candidate, on, paths, progress, turnRad, well]);

  return <SceneStage label="Two planets circle a star inside a funnel that shows the energy of gravity." shot={shot} shotKey="rule" draw={draw} still={still} zoom={[.3, 3]} />;
}
