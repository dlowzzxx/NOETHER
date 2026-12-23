// Two entangled particles, and the wormhole that may be the same thing.

import type { Frame, Shot } from "@/components/scene/stage";
import { BLUE, CORAL, CYAN, PALE, SUN } from "@/lib/scene/color";
import { Builder, sheet, type Mesh } from "@/lib/scene/mesh";
import { add, clamp, normalize, scale, smooth, type Vec3 } from "@/lib/scene/vector";

export type BridgePhase = "pair" | "bridge" | "drop" | "read" | "attack" | "open";
/** `since` and `sinceMeasure` are seconds since the phase began and since the last measurement. */
export interface BridgeState { readonly phase: BridgePhase; readonly measures: number; readonly since: number; readonly sinceMeasure: number }

const HALF = 2.5, LEFT: Vec3 = [-HALF, 0, 0], RIGHT: Vec3 = [HALF, 0, 0], MOUTH = .86;
const tube = (throat: number) => sheet(`throat-${throat.toFixed(2)}`, 110, 80, (u, v) => {
  const x = (u - .5) * 2, r = throat + (MOUTH - throat) * Math.abs(x) ** 2.8, a = v * Math.PI * 2;
  return [x * HALF, r * Math.cos(a), r * Math.sin(a), Math.abs(x)];
});
let needle: Mesh | undefined;
/** A small arrow along the particle's spin. */
function arrow(): Mesh {
  if (needle) return needle;
  const build = new Builder();
  build.lathe([[.0, 1], [.05, 1], [.05, -.35], [.17, -.35], [.0, -1]], [.75, .72, .66, .6], 24);
  return (needle = build.build());
}

export function bridgeScene({ phase, measures, since, sinceMeasure }: BridgeState) {
  const wormhole = phase !== "pair", fallen = phase === "drop" || phase === "read" || phase === "attack" || phase === "open";
  const opening = phase === "open" ? clamp(since / 6) : 0, wide = Math.sin(clamp((opening - .25) / .55) * Math.PI);
  return {
    key: wormhole ? "bridge" : "pair",
    shot: (time: number): Shot => wormhole
      ? { target: [0, 0, 0], distance: 7.6, yaw: .5 + Math.sin(time * .11) * .35, pitch: .24 + Math.sin(time * .08) * .08, focal: 1.7 }
      : { target: [0, .1, 0], distance: 7.2, yaw: Math.sin(time * .1) * .4, pitch: .16, focal: 1.7 },
    draw({ scene, time, label }: Frame) {
      if (fallen) scene.hole({ at: LEFT, radius: .36, disk: .9, axis: normalize([.5, 1, .2]), time, steps: 220 }); else scene.sky(.9);
      const flash = sinceMeasure < 1.6 ? 1 - smooth(sinceMeasure / 1.6) : 0;
      if (wormhole) {
        const grow = smooth(phase === "bridge" ? since / 1.4 : 1), throat = Math.round((.15 + .34 * wide) * 50) / 50;
        scene.sheet(tube(throat), { at: [0, 0, 0], low: [.12, .85, 1.3], high: [.36, .16, 1.2], lines: [34, 28], glass: true, fade: grow * 1.15, flow: phase === "open" ? time * 3 : time * .6 });
        scene.glow([0, 0, 0], -(1.4 + wide * 2.4), phase === "open" ? CYAN : BLUE, (.35 + wide * 1.1) * grow);
      } else {
        // Strands that wind round each other: one shared state, not two separate ones.
        for (let strand = 0; strand < 6; strand += 1) {
          const points = Array.from({ length: 121 }, (_, index): Vec3 => {
            const t = index / 120, swell = Math.sin(t * Math.PI) * (.11 + strand * .035), a = t * (11 + strand * 1.5) - time * (1.6 - strand * .16) + strand * 1.047;
            return [-HALF + HALF * 2 * t, Math.cos(a) * swell, Math.sin(a) * swell];
          });
          scene.line(points, { color: strand % 2 ? BLUE : CYAN, width: strand < 2 ? 3.4 : 2, power: (strand < 2 ? 1.3 : .55) + flash * 2.4 });
        }
      }
      const leftUp = measures % 2 === 0;
      for (const [at, up, tint, light] of [[LEFT, leftUp, [.75, .82, 1], PALE], [RIGHT, !leftUp, [1, .62, .12], SUN]] as const) {
        const mine = at === RIGHT, hidden = fallen && !mine;
        if (hidden) continue;
        // Unmeasured, the spin has no direction. The needle tumbles until you look.
        const loose = measures === 0, wobble = flash * Math.sin(sinceMeasure * 26) * .5;
        const way: Vec3 = loose ? normalize([Math.sin(time * 2.1 + (mine ? 2 : 0)), Math.cos(time * 1.7), Math.sin(time * 1.3)]) : normalize([wobble, up ? 1 : -1, wobble * .5]);
        scene.ball("glass", { at, radius: .42, tint, power: 1 + flash * 2, sun: normalize([-.4, .7, .6]) });
        scene.solid(arrow(), { at, size: .32, forward: way, up: [0, 0, 1], sun: normalize([-.4, .7, .6]), fill: mine ? [.7, .35, .05] : [.25, .3, .5], fillWay: way, power: 1.4 });
        scene.glow(at, -1.5, light, .55 + flash * 1.5);
        if (flash > 0) scene.ball("glass", { at, radius: .42 + (1 - flash) * 1.1, tint: CYAN, power: flash * 2 });
      }
      label(fallen ? "Its partner, inside the hole" : "Its partner", fallen ? add(LEFT, scale(scene.camera.up, -1.45)) : [-HALF, -.42, 0], "#dfe6ff");
      label("Your particle", [HALF, -.42, 0], "#ffd98a");
      if ((phase === "read" || phase === "attack") && flash > .1) label("No message gets through", [0, .3, 0], "#ff9c91", true);
      if (phase === "attack") for (let ring = 0; ring < 4; ring += 1) {
        const age = (time * .55 + ring / 4) % 1;
        scene.ball("glass", { at: RIGHT, radius: .45 + age * 1.5, tint: CORAL, power: (1 - age) ** 2 * 2 });
      }
      if (phase === "open") {
        // Linked energy goes in from both ends, the throat widens, and one thing crosses.
        const pulse = clamp(opening / .35);
        if (pulse < 1) for (const side of [-1, 1]) scene.glow([side * HALF * 1.7 * (1 - pulse), 0, 0], 60, BLUE, 3.4, true);
        const cross = clamp((opening - .42) / .48);
        if (cross > 0 && cross < 1) {
          const at: Vec3 = [-HALF + HALF * 2 * smooth(cross), 0, 0];
          scene.glow(at, 80, CYAN, 4, true);
          scene.line([[Math.max(-HALF, at[0] - 1.1), 0, 0], at], { color: CYAN, width: 5, power: 2, fade: [0, 1], behind: .8 });
        }
        if (opening >= .92) label("It crossed", [HALF, .42, 0], "#8cecf7", true);
      }
    },
  };
}
