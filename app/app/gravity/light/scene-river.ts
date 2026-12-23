// The inside of the hole, seen from outside: space flows in like a river and light swims against it.

import type { Frame, Shot } from "@/components/scene/stage";
import { riverSpeed, sendFlash, type Flash } from "@/lib/gravity/river";
import { BLUE, CORAL, CYAN, SUN } from "@/lib/scene/color";
import { probe } from "@/lib/scene/models";
import { Dust, Streaks } from "@/lib/scene/scene";
import { clamp, normalize, scale, smooth, type Vec3 } from "@/lib/scene/vector";

export type SignalMode = "none" | "inside" | "outside";
export interface RiverState { readonly descent: number; readonly signal: SignalMode; readonly signalProgress: number; readonly bounce: boolean }

const WAY: Vec3 = normalize([.86, .30, .42]), EARLY = 2.3, LATE = .62, RAYS = 1100;
const cache: Partial<Record<"inside" | "outside", Flash>> = {};
const flash = (mode: "inside" | "outside") => (cache[mode] ??= mode === "inside" ? sendFlash(scale(WAY, LATE), RAYS, .95, 70) : sendFlash(scale(WAY, EARLY), RAYS, 7.5, 90));

/** The fall runs from outside to just inside, waits there, and later goes on to the centre. */
export const riverRadius = (descent: number): number => descent <= .72 ? 3.3 + (LATE - 3.3) * clamp((descent - .28) / .44) : LATE * (1 - clamp((descent - .72) / .28)) ** (2 / 3);

const FLOW = new Streaks(1500), LIGHT = new Dust(RAYS), SPRAY = new Dust(500);
const SEEDS = Array.from({ length: 1500 }, (_, index) => {
  const y = 1 - 2 * (index + .5) / 1500, a = index * 2.399963, r = Math.sqrt(1 - y * y);
  return { way: [r * Math.cos(a), y, r * Math.sin(a)] as Vec3, start: (Math.sin(index * 12.9898) * 43758.5453 % 1 + 1) % 1 };
});

export function riverScene({ descent, signal, signalProgress, bounce }: RiverState) {
  const wide = signal === "outside";
  return {
    key: wide ? "river-wide" : "river",
    shot: (time: number): Shot => ({ target: [0, 0, 0], distance: wide ? 8.4 : 5.2, yaw: -.25 + time * .03, pitch: .3, focal: 1.7 }),
    draw({ scene, time, label }: Frame) {
      const eye = scene.camera.eye;
      scene.hole({ at: [0, 0, 0], radius: 1, disk: 0, time, sky: .8, steps: 200, open: true });
      FLOW.clear();
      const far = 4.2, whole = far ** 1.5 / 1.5;
      for (const { way, start } of SEEDS) {
        const left = whole * (1 - (start + time * .075) % 1), r = (1.5 * left) ** (2 / 3);
        if (r < .03) continue;
        const speed = riverSpeed(r), inside = smooth((1.12 - r) / .24), dim = smooth((far - r) / 1.2) * .55;
        FLOW.add(scale(way, r + .055 * speed), scale(way, r), [CYAN[0] * (1 - inside) + CORAL[0] * inside * 1.4, CYAN[1] * (1 - inside) + CORAL[1] * inside, CYAN[2] * (1 - inside) + CORAL[2] * inside], 0, dim * (.55 + .45 * inside));
      }
      scene.streaks(FLOW, 2);
      // The horizon is not a wall. This thin shell only marks where it is.
      scene.ball("glass", { at: [0, 0, 0], radius: 1, tint: [1.2, .42, .16], power: .9, sun: normalize(eye) });
      scene.glow([0, 0, 0], -.34, [1.5, .5, .3], 1.4, true);

      const r = riverRadius(descent), here = scale(WAY, r);
      const trail = Array.from({ length: 40 }, (_, index) => scale(WAY, r + (3.6 - r) * (1 - index / 39)));
      scene.line(trail, { color: CYAN, width: 3.2, power: 1.2, fade: [0, 1] });
      if (r > .05) {
        scene.solid(probe(), { at: here, size: .085, forward: scale(WAY, -1), sun: normalize([-.4, .6, .7]), fill: [.16, .14, .16], power: 1.3 });
        scene.glow(here, 34, CYAN, 2.2, true);
        label("You", here, "#8cecf7");
      }
      if (signal !== "none") {
        const run = flash(signal), at = clamp(signalProgress) * (run.frames.length - 1), index = Math.min(run.frames.length - 2, Math.floor(at)), t = at - index;
        const a = run.frames[index]!, b = run.frames[index + 1]!;
        LIGHT.clear();
        for (let ray = 0; ray < RAYS; ray += 1) {
          const i = ray * 3, point: Vec3 = [a[i]! + (b[i]! - a[i]!) * t, a[i + 1]! + (b[i + 1]! - a[i + 1]!) * t, a[i + 2]! + (b[i + 2]! - a[i + 2]!) * t];
          const from = Math.hypot(...point);
          if (from < .025) continue;
          LIGHT.add(point, 5, from > 1 ? [1.6, 1.15, .35] : [1.7, .62, .22], signal === "outside" ? .9 : 1.1);
        }
        scene.dust(LIGHT);
        const source = scale(WAY, signal === "inside" ? LATE : EARLY), early = 1 - smooth(signalProgress * 5);
        if (early > 0) scene.glow(source, 150, SUN, 3 * early, true);
      }
      if (bounce) {
        SPRAY.clear();
        for (let index = 0; index < 500; index += 1) {
          const { way, start } = SEEDS[index * 3]!, age = (start + time * .22) % 1;
          SPRAY.add(scale(way, .05 + age * .62), 4.5, BLUE, (1 - age) * 1.1);
        }
        scene.dust(SPRAY, [0, 0, 0], true);
        label("A bounce into somewhere new? Pure speculation", [0, 0, 0], "#c3ceff");
      }
      label("Horizon", scale(scene.camera.up, 1), "#ffb489", true);
    },
  };
}
