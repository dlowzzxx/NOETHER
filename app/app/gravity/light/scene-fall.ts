// Flying up to the hole, choosing, and falling in. Distances are in horizon radii.

import type { Frame, Shot } from "@/components/scene/stage";
import { sheet } from "@/lib/scene/mesh";
import { clamp, scale, smooth, type Vec3 } from "@/lib/scene/vector";

export type FallView = "approach" | "decision" | "retreat" | "crossing";
export interface FallState { readonly view: FallView; readonly progress: number; readonly curvature: boolean; readonly steps: number }

const YAW = .3, PITCH = .15, EDGE = 7.25, DEEPEST = .3;
const direction = (yaw: number, pitch: number): Vec3 => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];

export function fallDistance({ view, progress }: Pick<FallState, "view" | "progress">): number {
  const eased = progress * progress * (3 - 2 * progress);
  if (view === "approach") return 20 - (20 - EDGE) * eased;
  if (view === "retreat") return EDGE + 10 * eased;
  // Slower and slower near the end, or the last part would be over in a blink.
  if (view === "crossing") return EDGE * (DEEPEST / EDGE) ** progress;
  return EDGE;
}

/** The shape of space around the hole (Flamm's paraboloid): the deeper it dips, the more it is stretched. */
const curvature = () => sheet("flamm", 80, 120, (u, v) => {
  const r = 1.0001 + 15 * u ** 1.7, a = v * Math.PI * 2;
  return [r * Math.cos(a), 1.15 * Math.sqrt(r - 1) - 5.4, r * Math.sin(a), 1 - u];
});

export function fallScene(state: FallState) {
  const distance = fallDistance(state), falling = state.view === "crossing";
  const release = falling ? smooth(clamp(state.progress / .25)) : 0;
  return {
    key: falling ? "crossing" : "orbit",
    shot(time: number): Shot {
      const yaw = YAW + (falling ? 0 : time * .012), roll = -.16;
      if (!falling) return { target: [0, 0, 0], distance, yaw, pitch: PITCH, roll, focal: 1.7 };
      // From inside the ship: the eye falls, and the gaze slides off to the horizon's edge.
      const turn = smooth(clamp((state.progress - .12) / .6));
      return { target: scale(direction(YAW, PITCH), distance), distance: .0004, yaw: YAW + turn * 1.02, pitch: PITCH + turn * .10, roll: roll * (1 - turn), focal: 1.7 - .55 * turn };
    },
    draw({ scene, time }: Frame) {
      scene.hole({ at: [0, 0, 0], radius: 1, time: time + 40, fall: release, steps: state.steps });
      if (state.curvature) scene.sheet(curvature(), { at: [0, 0, 0], low: [.12, .2, .8], high: [1.1, .5, .2], lines: [26, 48], glass: true, flow: time, fade: .8 });
    },
  };
}
