// The whole physical model: a unit-mass ball on a landscape of heights V(x, y, t).
// Nothing here touches the page, so it runs unchanged in the tests.

export const FIELD = { halfW: 6, halfH: 4.5 } as const;
export const PULSE = { depth: .6, omega: (2 * Math.PI) / 3 } as const;
export const DT = 1 / 1000;

/** `a` below 0 makes a well, above 0 a hill. `s` is its width. */
export interface Bump { readonly kind: "bump"; readonly x: number; readonly y: number; readonly a: number; readonly s: number }
/** Rises by `a` for every step towards `dir` degrees. */
export interface Slope { readonly kind: "slope"; readonly a: number; readonly dir: number }
/** Waves along `dir`, moving at speed `c`. */
export interface Ripples { readonly kind: "ripples"; readonly a: number; readonly dir: number; readonly k: number; readonly c: number }
export type Feature = Bump | Slope | Ripples;
export interface Spot { readonly x: number; readonly y: number }
export interface Land { readonly features: readonly Feature[]; readonly pulse: boolean; readonly pivot: Spot }
export interface Launch extends Spot { readonly vx: number; readonly vy: number }
export interface Ball { x: number; y: number; vx: number; vy: number; t: number }
export type Quantity = "energy" | "px" | "py" | "angular" | "combo";
export type Measured = Partial<Record<Quantity, number>>;

const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** The height at a spot, and how fast it changes sideways, up and with time. */
export function sample(land: Land, x: number, y: number, t: number): { v: number; vx: number; vy: number; vt: number } {
  let v = 0, vx = 0, vy = 0, vt = 0;
  for (const f of land.features) {
    if (f.kind === "bump") {
      const dx = x - f.x, dy = y - f.y, s2 = f.s * f.s, h = f.a * Math.exp(-(dx * dx + dy * dy) / (2 * s2));
      v += h; vx -= (h * dx) / s2; vy -= (h * dy) / s2;
      continue;
    }
    const nx = Math.cos(rad(f.dir)), ny = Math.sin(rad(f.dir)), along = nx * x + ny * y;
    if (f.kind === "slope") { v += f.a * along; vx += f.a * nx; vy += f.a * ny; continue; }
    const phase = f.k * (along - f.c * t), d = -f.a * f.k * Math.sin(phase);
    v += f.a * Math.cos(phase); vx += d * nx; vy += d * ny; vt -= d * f.c;
  }
  if (land.pulse) {
    const g = 1 + PULSE.depth * Math.sin(PULSE.omega * t), gt = PULSE.depth * PULSE.omega * Math.cos(PULSE.omega * t);
    vt = vt * g + v * gt; v *= g; vx *= g; vy *= g;
  }
  return { v, vx, vy, vt };
}

/** One velocity-Verlet step. The ball is changed in place. */
export function step(ball: Ball, land: Land, dt = DT): void {
  let g = sample(land, ball.x, ball.y, ball.t);
  ball.vx -= (g.vx * dt) / 2; ball.vy -= (g.vy * dt) / 2;
  ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.t += dt;
  g = sample(land, ball.x, ball.y, ball.t);
  ball.vx -= (g.vx * dt) / 2; ball.vy -= (g.vy * dt) / 2;
}

export const inside = (spot: Spot, margin = 0): boolean => Math.abs(spot.x) <= FIELD.halfW + margin && Math.abs(spot.y) <= FIELD.halfH + margin;

/** The first moving wave sets the direction and speed for "slide and wait together". */
export function drift(land: Land): Spot | null {
  const wave = land.features.find((f): f is Ripples => f.kind === "ripples" && f.c !== 0);
  return wave ? { x: wave.c * Math.cos(rad(wave.dir)), y: wave.c * Math.sin(rad(wave.dir)) } : null;
}

/** What the ball carries. Uses only the ball's motion and the height under it. */
export function measure(ball: Ball, land: Land): Measured {
  const { x, y, vx, vy, t } = ball, energy = (vx * vx + vy * vy) / 2 + sample(land, x, y, t).v, c = drift(land);
  return { energy, px: vx, py: vy, angular: (x - land.pivot.x) * vy - (y - land.pivot.y) * vx, ...(c ? { combo: energy - c.x * vx - c.y * vy } : {}) };
}

/**
 * Does the land survive each change? Uses only the land, never the ball: it asks how fast every
 * height would change if you slid, turned or waited.
 */
export function symmetries(land: Land): Partial<Record<Quantity, boolean>> {
  const worst: Record<Quantity, number> = { energy: 0, px: 0, py: 0, angular: 0, combo: 0 }, c = drift(land);
  const see = (key: Quantity, value: number) => { worst[key] = Math.max(worst[key], Math.abs(value)); };
  for (let n = 0; n < (land.pulse || c ? 7 : 1); n += 1) for (let x = -FIELD.halfW; x <= FIELD.halfW; x += .5) for (let y = -FIELD.halfH; y <= FIELD.halfH; y += .5) {
    const g = sample(land, x, y, n * .41);
    see("energy", g.vt); see("px", g.vx); see("py", g.vy);
    see("angular", (x - land.pivot.x) * g.vy - (y - land.pivot.y) * g.vx);
    if (c) see("combo", g.vt + c.x * g.vx + c.y * g.vy);
  }
  const keys: Quantity[] = ["energy", "px", "py", "angular", ...(c ? ["combo" as const] : [])];
  return Object.fromEntries(keys.map((key) => [key, worst[key] < 1e-9]));
}

/** Records a run and decides, from the numbers alone, which quantities held still. */
export class Recorder {
  readonly start: Measured;
  readonly range: Partial<Record<Quantity, [low: number, high: number]>> = {};
  latest: Measured;
  private speed = 0; private reach = 0; private kinetic = 0;
  constructor(ball: Ball, land: Land) {
    this.start = this.latest = measure(ball, land);
    for (const key of Object.keys(this.start) as Quantity[]) this.range[key] = [this.start[key]!, this.start[key]!];
    this.add(ball, land);
  }
  add(ball: Ball, land: Land): void {
    this.latest = measure(ball, land);
    for (const key of Object.keys(this.latest) as Quantity[]) {
      const range = this.range[key]!, value = this.latest[key]!;
      if (value < range[0]) range[0] = value;
      if (value > range[1]) range[1] = value;
    }
    const speed = Math.hypot(ball.vx, ball.vy);
    this.speed = Math.max(this.speed, speed);
    this.kinetic = Math.max(this.kinetic, (speed * speed) / 2);
    this.reach = Math.max(this.reach, Math.hypot(ball.x - land.pivot.x, ball.y - land.pivot.y));
  }
  /** The natural size of each quantity in this run, so "changed" means changed noticeably. */
  scale(key: Quantity): number {
    if (key === "px" || key === "py") return Math.max(this.speed, .2);
    if (key === "angular") return Math.max(this.speed * this.reach, .2);
    return Math.max(this.kinetic, .05);
  }
  steady(key: Quantity): boolean { const [low, high] = this.range[key]!; return (high - low) / this.scale(key) < .004; }
}
