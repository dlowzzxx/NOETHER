// A whole ring of light fired past the hole at once.

import type { Frame, Shot } from "@/components/scene/stage";
import type { LightRayTrace } from "@/lib/gravity";
import { CORAL, CYAN, PALE, SUN } from "@/lib/scene/color";
import { Dust, Streaks } from "@/lib/scene/scene";
import { clamp, type Vec3 } from "@/lib/scene/vector";

export interface LightState { readonly traces: readonly LightRayTrace[]; readonly aim: number; readonly since: number }

const BEAMS = 40, PIECES = 130, START = -11, SPEED = 9;
const RING = new Streaks(BEAMS * PIECES), OLD = new Streaks(BEAMS * PIECES), HEADS = new Dust(BEAMS);

/** One path as evenly spaced [along, away] points in horizon radii, from the start line on. */
const thin = new WeakMap<LightRayTrace, readonly (readonly [number, number])[]>();
function pathOf(trace: LightRayTrace): readonly (readonly [number, number])[] {
  const known = thin.get(trace);
  if (known) return known;
  const all = trace.points.map((point) => [point.xM / 2, -point.yM / 2] as const).filter(([x]) => x > START);
  let total = 0;
  const far = all.map((point, index) => (total += index ? Math.hypot(point[0] - all[index - 1]![0], point[1] - all[index - 1]![1]) : 0));
  const step = .2, path: (readonly [number, number])[] = [];
  for (let index = 0, next = 0; index < all.length && path.length <= PIECES; index += 1) if (far[index]! >= next) { path.push(all[index]!); next += step + (path.length > 90 ? .12 : 0); }
  path.push(all.at(-1)!);
  thin.set(trace, path);
  return path;
}
const spin = ([along, away]: readonly [number, number], angle: number): Vec3 => [along, away * Math.cos(angle), away * Math.sin(angle)];

export function lightScene({ traces, aim, since }: LightState) {
  return {
    key: "light",
    shot: (time: number): Shot => ({ target: [-.6, 0, 0], distance: 17, yaw: .5 + Math.sin(time * .07) * .3, pitch: .26, focal: 1.7 }),
    draw({ scene, time, label }: Frame) {
      scene.hole({ at: [0, 0, 0], radius: 1, disk: 0, time, steps: 240 });
      const paint = (batch: Streaks, trace: LightRayTrace, reveal: number, power: number) => {
        const path = pathOf(trace), color = trace.outcome === "captured" ? CORAL : CYAN;
        for (let beam = 0; beam < BEAMS; beam += 1) {
          const angle = beam / BEAMS * Math.PI * 2, last = Math.min(path.length - 1, Math.floor(reveal));
          for (let index = 0; index < last; index += 1) {
            const glow = (at: number) => power * (.32 + .68 * Math.exp(-Math.max(0, reveal - at) * .03));
            batch.add(spin(path[index]!, angle), spin(path[index + 1]!, angle), color, glow(index), glow(index + 1));
          }
          if (batch === RING && last < path.length - 1) HEADS.add(spin(path[last]!, angle), 20, PALE, 1.6);
        }
      };
      RING.clear(); OLD.clear(); HEADS.clear();
      const latest = traces.at(-1), before = traces.at(-2);
      if (before) paint(OLD, before, 1e3, .13);
      if (latest) paint(RING, latest, since * SPEED * 4, .8);
      scene.streaks(OLD, 1.8);
      scene.streaks(RING, 2.8);
      scene.dust(HEADS);
      const ready = Array.from({ length: 97 }, (_, index) => spin([START, aim], index / 96 * Math.PI * 2));
      scene.line(ready, { color: SUN, width: 4, power: 1.8 });
      for (let beam = 0; beam < 8; beam += 1) { const a = beam / 8 * Math.PI * 2; scene.line([spin([START, aim], a), spin([START + 1.5, aim], a)], { color: SUN, width: 3, power: 1.5, fade: [clamp(.7), 0] }); }
      label("Your ring of light", spin([START, aim], Math.PI), "#ffd98a");
    },
  };
}
