// Space as a river. For a hole that does not spin, Einstein's equations can be written exactly as space
// flowing inwards at a speed of sqrt(1 / r), with light moving through it at speed 1 (Gullstrand and
// Painlevé, 1921). At r = 1, the horizon, the river runs as fast as light. Distances are in horizon radii.

export type Point3 = readonly [x: number, y: number, z: number];

/** The speed of the inward flow. */
export const riverSpeed = (r: number): number => Math.sqrt(1 / r);

/** Where something falling freely from far away is, `after` a time, if it is now at `r`. */
export const drift = (r: number, after: number): number => Math.max(0, r ** 1.5 - 1.5 * after) ** (2 / 3);

export interface Flash {
  /** For each moment, x, y, z of every ray. A ray that reached the centre stays there. */
  readonly frames: readonly Float32Array[];
  readonly rays: number;
  /** How many got away, and how many ended at the centre. */
  readonly escaped: number;
  readonly fallen: number;
  /** The largest drift seen in the energy each ray must keep. */
  readonly energyError: number;
}

/**
 * Sends light in every direction from one point and follows each ray. A ray at x with momentum p has the
 * constant energy |p| - s p·x / r, where s is the river's speed. Its motion follows from that.
 */
export function sendFlash(from: Point3, rays: number, duration: number, count: number): Flash {
  const position = new Float64Array(rays * 3), momentum = new Float64Array(rays * 3), energy = new Float64Array(rays), done = new Uint8Array(rays);
  const energyOf = (x: number, y: number, z: number, px: number, py: number, pz: number) => Math.hypot(px, py, pz) - Math.hypot(x, y, z) ** -1.5 * (px * x + py * y + pz * z);
  for (let ray = 0; ray < rays; ray += 1) {
    const up = 1 - 2 * (ray + .5) / rays, around = ray * 2.399963, flat = Math.sqrt(1 - up * up);
    position.set(from, ray * 3);
    momentum.set([flat * Math.cos(around), up, flat * Math.sin(around)], ray * 3);
    energy[ray] = energyOf(...from, momentum[ray * 3]!, momentum[ray * 3 + 1]!, momentum[ray * 3 + 2]!);
  }
  const frames = [new Float32Array(position)];
  let energyError = 0;
  const slope = new Float64Array(6), state = new Float64Array(6), middle = new Float64Array(6);
  const change = (at: Float64Array) => {
    const [x, y, z, px, py, pz] = at as unknown as [number, number, number, number, number, number];
    const r2 = x * x + y * y + z * z, k = r2 ** -.75, size = Math.hypot(px, py, pz), along = px * x + py * y + pz * z;
    slope[0] = px / size - k * x; slope[1] = py / size - k * y; slope[2] = pz / size - k * z;
    slope[3] = k * (px - 1.5 * along * x / r2); slope[4] = k * (py - 1.5 * along * y / r2); slope[5] = k * (pz - 1.5 * along * z / r2);
  };
  for (let frame = 1; frame < count; frame += 1) {
    for (let ray = 0; ray < rays; ray += 1) {
      if (done[ray]) continue;
      state.set(position.subarray(ray * 3, ray * 3 + 3)); state.set(momentum.subarray(ray * 3, ray * 3 + 3), 3);
      let left = duration / (count - 1);
      while (left > 1e-9) {
        const r = Math.hypot(state[0]!, state[1]!, state[2]!);
        if (r < .02) { done[ray] = 1; break; }
        const step = Math.min(left, .025 * r / (1 + riverSpeed(r)));
        change(state);
        for (let i = 0; i < 6; i += 1) middle[i] = state[i]! + slope[i]! * step / 2;
        change(middle);
        for (let i = 0; i < 6; i += 1) state[i]! += slope[i]! * step;
        left -= step;
      }
      if (done[ray]) { position.set([0, 0, 0], ray * 3); continue; }
      position.set(state.subarray(0, 3), ray * 3); momentum.set(state.subarray(3, 6), ray * 3);
      if (Math.hypot(state[0]!, state[1]!, state[2]!) > .15) energyError = Math.max(energyError, Math.abs(energyOf(state[0]!, state[1]!, state[2]!, state[3]!, state[4]!, state[5]!) - energy[ray]!));
    }
    frames.push(new Float32Array(position));
  }
  const fallen = done.reduce((sum, value) => sum + value, 0);
  return { frames, rays, escaped: rays - fallen, fallen, energyError };
}
