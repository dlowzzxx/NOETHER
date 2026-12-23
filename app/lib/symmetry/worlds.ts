import type { Bump, Feature, Land, Launch, Quantity, Ripples, Slope } from "./physics.ts";

const well = (x: number, y: number, a = 2.2, s = 1.6): Bump => ({ kind: "bump", x, y, a: -a, s });
const slope = (a = .25, dir = 90): Slope => ({ kind: "slope", a, dir });
const ripples = (a = .35, dir = 0, c = 0): Ripples => ({ kind: "ripples", a, dir, k: 2, c });
const land = (features: readonly Feature[], pulse = false): Land => ({ features, pulse, pivot: { x: 0, y: 0 } });

/** Each one comes with a launch that shows its behaviour well. */
export const PRESETS: readonly Readonly<{ id: string; label: string; land: Land; launch: Launch }>[] = [
  { id: "well", label: "Well", land: land([well(0, 0)]), launch: { x: 3, y: 0, vx: .15, vy: .75 } },
  { id: "flat", label: "Flat", land: land([]), launch: { x: -5, y: -2.5, vx: 1.1, vy: .55 } },
  { id: "slope", label: "Slope", land: land([slope()]), launch: { x: -4.8, y: -3.4, vx: 1.15, vy: 1.8 } },
  { id: "two", label: "Two wells", land: land([well(-2, 0, 2, 1.1), well(2, 0, 2, 1.1)]), launch: { x: -3, y: 1.25, vx: .8, vy: .35 } },
  { id: "ripples", label: "Ripples", land: land([ripples()]), launch: { x: -5.2, y: -2.8, vx: 1.35, vy: .6 } },
  { id: "pulse", label: "Pulsing well", land: land([well(0, 0)], true), launch: { x: 2.4, y: 0, vx: 0, vy: .95 } },
  { id: "wave", label: "Moving wave", land: land([ripples(.35, 0, .8)]), launch: { x: -5.2, y: -2.6, vx: 1.2, vy: .45 } },
];

export const EMPTY: Land = land([]);
export const NEW_FEATURE = {
  well: (): Feature => well(0, 0, 2, 1.2),
  hill: (): Feature => ({ kind: "bump", x: 0, y: 0, a: 1.4, s: 1.1 }),
  slope: (): Feature => slope(),
  ripples: (): Feature => ripples(),
} as const;

/** `keep` lists what has to stay constant. Everything else has to change. */
export const GOALS: readonly Readonly<{ id: string; text: string; keep: readonly Quantity[] }>[] = [
  { id: "centre", text: "Keep energy and angular momentum. Lose both momenta.", keep: ["energy", "angular"] },
  { id: "stripe", text: "Keep energy and up-down momentum. Lose the other two.", keep: ["energy", "py"] },
  { id: "energy", text: "Keep energy and nothing else.", keep: ["energy"] },
  { id: "spin", text: "Keep angular momentum and nothing else.", keep: ["angular"] },
  { id: "updown", text: "Keep up-down momentum and nothing else.", keep: ["py"] },
  { id: "none", text: "Lose all four.", keep: [] },
];

export const QUANTITIES: readonly Readonly<{ key: Quantity; name: string; move: string }>[] = [
  { key: "energy", name: "Energy", move: "Wait" },
  { key: "px", name: "Sideways momentum", move: "Slide sideways" },
  { key: "py", name: "Up-down momentum", move: "Slide up" },
  { key: "angular", name: "Angular momentum", move: "Turn" },
  { key: "combo", name: "Energy and momentum mix", move: "Slide and wait" },
];

// Shared links are untrusted input: keep only known fields, inside sane limits.
type Loose = Readonly<Record<string, unknown>>;
const number = (value: unknown, low: number, high: number, otherwise: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : otherwise);
function clean(value: unknown): Feature | null {
  const f = (value ?? {}) as Loose;
  if (f.kind === "bump") return { kind: "bump", x: number(f.x, -6, 6, 0), y: number(f.y, -4.5, 4.5, 0), a: number(f.a, -3, 3, -2), s: number(f.s, .5, 2.5, 1.2) };
  if (f.kind === "slope") return { kind: "slope", a: number(f.a, 0, .5, .25), dir: number(f.dir, 0, 345, 90) };
  if (f.kind === "ripples") return { kind: "ripples", a: number(f.a, 0, .8, .35), dir: number(f.dir, 0, 345, 0), k: 2, c: number(f.c, 0, 2, 0) };
  return null;
}

export function encode(world: Land, launch: Launch): string {
  return encodeURIComponent(JSON.stringify({ f: world.features, p: world.pulse ? 1 : 0, o: [world.pivot.x, world.pivot.y], l: launch }));
}

export function decode(text: string): { land: Land; launch: Launch } | null {
  try {
    const d = JSON.parse(decodeURIComponent(text)) as Loose;
    if (!Array.isArray(d.f)) return null;
    const l = (d.l ?? {}) as Loose, o = Array.isArray(d.o) ? d.o as readonly unknown[] : [];
    return {
      land: { features: d.f.slice(0, 8).map(clean).filter((f): f is Feature => f !== null), pulse: d.p === 1, pivot: { x: number(o[0], -6, 6, 0), y: number(o[1], -4.5, 4.5, 0) } },
      launch: { x: number(l.x, -6, 6, -4), y: number(l.y, -4.5, 4.5, -2), vx: number(l.vx, -4, 4, 1), vy: number(l.vy, -4, 4, .5) },
    };
  } catch { return null; }
}
