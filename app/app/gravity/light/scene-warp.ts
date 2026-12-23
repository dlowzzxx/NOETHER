// Riding a warp bubble, and what a round trip does to time.

import type { Frame, Shot } from "@/components/scene/stage";
import { alcubierreShape } from "@/lib/gravity";
import { BLUE, CORAL, CYAN, PALE, SUN } from "@/lib/scene/color";
import { sheet } from "@/lib/scene/mesh";
import { warpShip } from "@/lib/scene/models";
import { Dust, Streaks } from "@/lib/scene/scene";
import { normalize, type Vec3 } from "@/lib/scene/vector";

export interface WarpState { readonly speed: number; readonly returning: boolean }

const WALL = 5.5, HOLE: Vec3 = [-7.5, .9, -7], SUNLIGHT = normalize([-.6, .5, .65]);
const STARS = new Streaks(1300), RIM = new Dust(420);
const LANES = Array.from({ length: 1300 }, (_, index) => {
  const pick = (salt: number) => { const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453; return value - Math.floor(value); };
  const a = pick(1) * Math.PI * 2, r = .35 + 9 * pick(2) ** .7;
  return { y: r * Math.sin(a), z: r * Math.cos(a), r, x: pick(3), power: .25 + .75 * pick(4) ** 3, blue: pick(5) > .35 };
});

/** How much space stretches at each spot: it swells behind the bubble and shrinks in front of it. */
const warped = (speed: number) => sheet(`warp-${speed.toFixed(2)}`, 150, 110, (u, v) => {
  const x = (u - .5) * 6.4, z = (v - .5) * 5, r = Math.max(.001, Math.hypot(x, z));
  const slope = (alcubierreShape(r + .01, 1.15, WALL) - alcubierreShape(Math.max(0, r - .01), 1.15, WALL)) / .02;
  const swell = x / r * slope / (WALL / 2);
  return [x, swell * .62 * Math.min(1.7, .35 + speed * .6), z, .5 + swell * .5];
});

/** Time runs upwards and light climbs at 45 degrees. */
const cone = () => sheet("light-cone", 40, 72, (u, v) => { const r = u * 3.1, a = v * Math.PI * 2; return [r * Math.cos(a), r, r * Math.sin(a), u]; });

/** When you get home, measured from when you left, if both legs run at the same speed past fast enough neighbours. */
export function returnTime(speed: number, distance = 1): number {
  // Seen by someone moving at u towards the star, a trip home at `speed` runs backwards in our time.
  const least = 2 * speed / (1 + speed * speed), u = (1 + least) / 2;
  return distance / speed - distance * (speed * u - 1) / (speed - u);
}

export function warpScene({ speed, returning }: WarpState) {
  if (returning && speed > 1) {
    const far = 1.7, there: Vec3 = [far, far / speed, 0], back: Vec3 = [0, Math.max(-.9, returnTime(speed, far)), 0];
    return {
      key: "cone",
      shot: (time: number): Shot => ({ target: [.55, .75, 0], distance: 6.4, yaw: .35 + Math.sin(time * .12) * .35, pitch: .17, focal: 1.7 }),
      draw({ scene, time, label }: Frame) {
        scene.sky(.55);
        scene.sheet(cone(), { at: [0, 0, 0], low: [.5, .35, .1], high: [1, .62, .16], lines: [10, 24], glass: true, flow: time, fade: .75 });
        scene.line([[0, -1.3, 0], [0, 3, 0]], { color: PALE, width: 3, power: .9, fade: [.25, .7], behind: .4 });
        scene.line([[far, -1.3, 0], [far, 3, 0]], { color: BLUE, width: 3, power: .9, fade: [.25, .7], behind: .4 });
        scene.line([[0, 0, 0], there], { color: CYAN, width: 5, power: 2, behind: .5 });
        scene.line([there, back], { color: CORAL, width: 5, power: 2, behind: .5 });
        const t = time * .28 % 2, along = t < 1 ? t : t - 1, a: Vec3 = t < 1 ? [0, 0, 0] : there, b = t < 1 ? there : back;
        scene.glow([a[0] + (b[0] - a[0]) * along, a[1] + (b[1] - a[1]) * along, 0], 46, t < 1 ? CYAN : CORAL, 3.4, true);
        scene.glow([0, 0, 0], 34, SUN, 2.4, true); scene.glow(there, 34, CYAN, 2, true); scene.glow(back, 40, CORAL, 3, true);
        label("You leave home", [0, 0, 0], "#ffd98a", true);
        label("You reach the star", there, "#8cecf7", true);
        label("You’re home before you left", back, "#ff9c91");
        label("Light’s fastest path", [-1.9, 1.9, 0], "#ffd98a");
        label("Later", [0, 3, 0], "#fbf1e6", true);
      },
    };
  }
  return {
    key: "warp",
    shot: (time: number): Shot => ({ target: [0, -.12, 0], distance: 6.1, yaw: .72 + Math.sin(time * .1) * .22, pitch: .34 + Math.sin(time * .07) * .05, focal: 1.7 }),
    draw({ scene, time, compact, label }: Frame) {
      scene.hole({ at: HOLE, radius: .95, time, sky: .8, steps: 220, axis: normalize([.2, 1, .25]) });
      const shown = Math.round(speed * 20) / 20;
      scene.sheet(warped(shown), { at: [0, -.62, 0], low: [1.3, .18, .10], high: [.05, .75, 1.3], lines: [56, 44], glass: true, flow: time * 2, edge: .5 });
      STARS.clear();
      const rush = .06 + speed * .16, long = .10 + speed * .34;
      for (const lane of LANES) {
        const x = 9 - 18 * ((lane.x + time * rush * (.7 + lane.power * .3)) % 1), near = Math.hypot(x, lane.r);
        if (near < 1.2) continue;
        // Outside light and dust slide round the bubble.
        const push = 1 + .55 / Math.max(1, near * near), fade = Math.min(1, (9 - Math.abs(x)) / 2.5) * lane.power * .75;
        STARS.add([x + long, lane.y * push, lane.z * push], [x, lane.y * push, lane.z * push], lane.blue ? BLUE : PALE, fade, 0);
      }
      scene.streaks(STARS, 1.8);
      scene.solid(warpShip(), { at: [0, 0, 0], size: .52, forward: [1, 0, 0], sun: SUNLIGHT, fill: [.10, .12, .26], fillWay: [0, 1, 0], power: 1.2 });
      scene.glow([-.46, 0, 0], -.62, [.25, .9, 1.8], 1.1 + .15 * Math.sin(time * 9));
      scene.ball("glass", { at: [0, 0, 0], radius: 1.15, tint: [.45, .35, 1.3], power: 1.1, sun: SUNLIGHT });
      // The price: a ring of negative energy round the bubble's waist.
      RIM.clear();
      for (let index = 0; index < 420; index += 1) {
        const a = index * 2.399963 + time * .5, spread = Math.sin(index * 78.233) * .16, r = 1.15 + Math.cos(index * 37.7) * .09;
        RIM.add([spread, r * Math.cos(a), r * Math.sin(a)], 4.4, CORAL, .55 * Math.min(1.6, speed));
      }
      scene.dust(RIM);
      if (!compact) {
        label("Space swells", [-2.1, -.2, 1.3], "#8cecf7");
        label("Space shrinks", [1.5, -.75, 1.2], "#ff9c91");
        label("Negative energy", [0, 1.2, 0], "#ff9c91", true);
      }
    },
  };
}
