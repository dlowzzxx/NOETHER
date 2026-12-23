// One launch over one landscape, and what has been recorded about it so far.

import { DT, Recorder, drift, inside, sample, step, symmetries, type Ball, type Land, type Launch, type Quantity, type Spot } from "@/lib/symmetry/physics";

const LONGEST = 60, KEPT = 900;

export interface Reading { readonly key: Quantity; readonly kept: boolean; readonly steady: boolean; /** From -1 to 1, where 0 is the value it started with. */ readonly now: number; readonly low: number; readonly high: number }
export interface Report { readonly readings: readonly Reading[]; readonly settled: boolean; readonly left: boolean }

export class Run {
  readonly kept: Partial<Record<Quantity, boolean>>;
  readonly trail: Spot[] = [];
  readonly ball: Ball;
  private readonly recorder: Recorder;
  running = true;

  constructor(readonly land: Land, readonly launch: Launch) {
    this.kept = symmetries(land);
    this.ball = { ...launch, t: 0 };
    this.recorder = new Recorder(this.ball, land);
    this.trail.push({ x: launch.x, y: launch.y });
  }

  advance(seconds: number): void {
    if (!this.running) return;
    const steps = Math.max(1, Math.round(seconds / DT));
    for (let index = 1; index <= steps && this.running; index += 1) {
      step(this.ball, this.land);
      if (index % 8 === 0 || index === steps) this.recorder.add(this.ball, this.land);
      if (index % 25 === 0 || index === steps) this.trail.push({ x: this.ball.x, y: this.ball.y });
      if (!inside(this.ball) || this.ball.t > LONGEST) this.running = false;
    }
    if (this.trail.length > KEPT) this.trail.splice(0, this.trail.length - KEPT);
  }

  /** A run counts once it has gone on long enough to show what changes. */
  get settled(): boolean { return this.ball.t > 4 || (!this.running && this.ball.t > .8); }

  report(): Report {
    const readings = (Object.keys(this.kept) as Quantity[]).map((key): Reading => {
      const start = this.recorder.start[key]!, [low, high] = this.recorder.range[key]!, span = Math.max(this.recorder.scale(key) * .6, start - low, high - start) * 1.05;
      return { key, kept: this.kept[key]!, steady: this.recorder.steady(key), now: (this.recorder.latest[key]! - start) / span, low: (low - start) / span, high: (high - start) / span };
    });
    return { readings, settled: this.settled, left: !this.running && !inside(this.ball) };
  }
}

/** How each test moves the copy of the land: slide x, slide y, turn, wait. `u` runs from 0 to 1. */
export function shiftFor(key: Quantity, land: Land, u: number): readonly [number, number, number, number] {
  if (key === "energy") return [0, 0, 0, 1.5 * u];
  if (key === "px") return [1.7 * u, 0, 0, 0];
  if (key === "py") return [0, 1.7 * u, 0, 0];
  if (key === "angular") return [0, 0, 1.1 * u, 0];
  const c = drift(land) ?? { x: 0, y: 0 };
  return [2 * u * c.x, 2 * u * c.y, 0, 2 * u];
}

/** The lowest point of the land over time, so the block under it can be made deep enough. */
export function lowest(land: Land): number {
  let low = 0;
  for (let t = 0; t < 3.2; t += .4) for (let x = -6; x <= 6; x += .5) for (let y = -4.5; y <= 4.5; y += .5) low = Math.min(low, sample(land, x, y, t).v);
  return low;
}
