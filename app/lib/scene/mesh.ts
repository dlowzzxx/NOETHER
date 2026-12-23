// Builds 3D shapes: spacecraft and rocks from simple parts, and curved sheets from formulas.

import { add, cross, dot, normalize, scale, sub, type Vec3 } from "./vector.ts";

/** Each point holds a position, a normal, and `extra` numbers: colour and gloss, or two line coordinates and a tone. */
export interface Mesh { readonly vertices: Float32Array; readonly indices: Uint32Array; readonly extra: 3 | 4 }
/** Red, green, blue, and how shiny it is. */
export type Paint = readonly [number, number, number, number];
type Shape = (point: Vec3) => Vec3;

export class Builder {
  private readonly points: number[] = [];
  private readonly faces: number[] = [];
  private shape: Shape = (point) => point;

  /** Everything added inside `make` is moved by `shape`. */
  within(shape: Shape, make: () => void): void {
    const before = this.shape;
    this.shape = (point) => before(shape(point));
    make();
    this.shape = before;
  }

  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3, paint: Paint): void { this.triangle(a, b, c, paint); this.triangle(a, c, d, paint); }

  triangle(a: Vec3, b: Vec3, c: Vec3, paint: Paint, normals?: readonly [Vec3, Vec3, Vec3]): void {
    const corners = [a, b, c].map(this.shape), flat = normalize(cross(sub(corners[1]!, corners[0]!), sub(corners[2]!, corners[0]!)));
    const origin = this.shape([0, 0, 0]);
    corners.forEach((corner, index) => {
      const normal = normals ? normalize(sub(this.shape(normals[index]!), origin)) : flat;
      this.faces.push(this.points.length / 10);
      this.points.push(...corner, ...normal, ...paint);
    });
  }

  box([w, h, d]: Vec3, at: Vec3, paint: Paint): void {
    const p = (x: number, y: number, z: number): Vec3 => [at[0] + x * w / 2, at[1] + y * h / 2, at[2] + z * d / 2];
    this.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), paint);
    this.quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), paint);
    this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), paint);
    this.quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), paint);
    this.quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), paint);
    this.quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), paint);
  }

  /** Spins an outline of [radius, z] points round the z axis. */
  lathe(outline: readonly (readonly [radius: number, z: number])[], paint: Paint | ((part: number, turn: number) => Paint), sides = 40): void {
    for (let part = 0; part + 1 < outline.length; part += 1) {
      const [r0, z0] = outline[part]!, [r1, z1] = outline[part + 1]!, slope = r0 - r1, run = z1 - z0;
      for (let side = 0; side < sides; side += 1) {
        const a = side / sides * Math.PI * 2, b = (side + 1) / sides * Math.PI * 2;
        const at = (r: number, angle: number, z: number): Vec3 => [r * Math.cos(angle), r * Math.sin(angle), z];
        const out = (angle: number): Vec3 => normalize([Math.cos(angle) * run, Math.sin(angle) * run, slope]);
        const color = typeof paint === "function" ? paint(part, side) : paint;
        this.triangle(at(r0, a, z0), at(r0, b, z0), at(r1, b, z1), color, [out(a), out(b), out(b)]);
        this.triangle(at(r0, a, z0), at(r1, b, z1), at(r1, a, z1), color, [out(a), out(b), out(a)]);
      }
    }
  }

  ball(radius: number, paint: Paint, bump: (n: Vec3) => number = () => 0, rows = 28): void {
    const at = (row: number, column: number): Vec3 => {
      const a = row / rows * Math.PI, b = column / (rows * 2) * Math.PI * 2, n: Vec3 = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
      return scale(n, radius * (1 + bump(n)));
    };
    const smoothBall = bump([0, 1, 0]) === 0 && bump([1, 0, 0]) === 0;
    for (let row = 0; row < rows; row += 1) for (let column = 0; column < rows * 2; column += 1) {
      const a = at(row, column), b = at(row + 1, column), c = at(row + 1, column + 1), d = at(row, column + 1);
      if (row < rows - 1) this.triangle(a, c, b, paint, smoothBall ? [a, c, b] : undefined);
      if (row > 0) this.triangle(a, d, c, paint, smoothBall ? [a, d, c] : undefined);
    }
  }

  build(): Mesh { return { vertices: new Float32Array(this.points), indices: new Uint32Array(this.faces), extra: 4 }; }
}

const sheets = new Map<string, Mesh>();
/** Builds a curved sheet once and keeps it. `at` returns x, y, z and a tone from 0 to 1, for u and v from 0 to 1. */
export function sheet(key: string, columns: number, rows: number, at: (u: number, v: number, patch: number) => readonly [number, number, number, number], patches = 1): Mesh {
  const known = sheets.get(key);
  if (known) { sheets.delete(key); sheets.set(key, known); return known; }
  const across = columns + 1, each = across * (rows + 1);
  const raw = new Float64Array(each * patches * 4), vertices = new Float32Array(each * patches * 9), indices = new Uint32Array(columns * rows * patches * 6);
  for (let patch = 0; patch < patches; patch += 1) for (let row = 0; row <= rows; row += 1) for (let column = 0; column <= columns; column += 1) {
    raw.set(at(column / columns, row / rows, patch), (patch * each + row * across + column) * 4);
  }
  const point = (index: number): Vec3 => [raw[index * 4]!, raw[index * 4 + 1]!, raw[index * 4 + 2]!];
  let face = 0;
  for (let patch = 0; patch < patches; patch += 1) for (let row = 0; row <= rows; row += 1) for (let column = 0; column <= columns; column += 1) {
    const from = patch * each, index = from + row * across + column;
    const u = sub(point(from + row * across + Math.min(columns, column + 1)), point(from + row * across + Math.max(0, column - 1)));
    const v = sub(point(from + Math.min(rows, row + 1) * across + column), point(from + Math.max(0, row - 1) * across + column));
    vertices.set([...point(index), ...normalize(cross(u, v)), column / columns, row / rows, raw[index * 4 + 3]!], index * 9);
    if (column < columns && row < rows) { indices.set([index, index + 1, index + across, index + 1, index + across + 1, index + across], face); face += 6; }
  }
  const mesh: Mesh = { vertices, indices, extra: 3 };
  if (sheets.size > 10) sheets.delete(sheets.keys().next().value!);
  sheets.set(key, mesh);
  return mesh;
}

/** Turns a shape round an axis. */
export const turned = (axis: Vec3, angle: number): Shape => (point) => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return add(add(scale(point, c), scale(cross(axis, point), s)), scale(axis, dot(axis, point) * (1 - c)));
};
export const moved = (by: Vec3, size = 1): Shape => (point) => add(scale(point, size), by);
