export type Vec3 = readonly [x: number, y: number, z: number];

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, by: number): Vec3 => [a[0] * by, a[1] * by, a[2] * by];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const normalize = (a: Vec3): Vec3 => { const size = length(a) || 1; return [a[0] / size, a[1] / size, a[2] / size]; };
export const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Flat physics lives in x and y. In a scene that plane lies level, with +y in the physics pointing away. */
export const level = (x: number, y: number, height = 0): Vec3 => [x, height, -y];

export const clamp = (value: number, low = 0, high = 1): number => Math.max(low, Math.min(high, value));
/** Eases from 0 to 1 with a gentle start and stop. */
export const smooth = (value: number): number => { const t = clamp(value); return t * t * t * (t * (t * 6 - 15) + 10); };

/** A smooth curve through every point given (Catmull-Rom), with a few steps between neighbours. */
export function curve(points: readonly Vec3[], steps = 4): Vec3[] {
  const found: Vec3[] = [], last = points.length - 1;
  for (let index = 0; index < last; index += 1) {
    const a = points[Math.max(0, index - 1)]!, b = points[index]!, c = points[index + 1]!, d = points[Math.min(last, index + 2)]!;
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps, along = (k: 0 | 1 | 2) => b[k] + .5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])));
      found.push([along(0), along(1), along(2)]);
    }
  }
  if (last >= 0) found.push(points[last]!);
  return found;
}
