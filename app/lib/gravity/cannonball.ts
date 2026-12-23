export const CANNONBALL_SCHEMA = "noether.cannonball.v1" as const;

export const CANNONBALL_LIMITS = Object.freeze({
  centralMass: Object.freeze({ min: 0.4, max: 2.5 }),
  centralRadius: Object.freeze({ min: 0.72, max: 1.35 }),
  speedRatio: Object.freeze({ min: 0.3, max: 1.65 }),
  aimDegrees: Object.freeze({ min: -18, max: 28 }),
} as const);

export interface CannonballConfig {
  readonly schemaVersion: typeof CANNONBALL_SCHEMA;
  readonly centralMass: number;
  readonly centralRadius: number;
  readonly speedRatio: number;
  readonly aimDegrees: number;
}

export interface CannonballState {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
}

export interface CannonballSample extends CannonballState {
  readonly time: number;
  readonly radius: number;
  readonly ax: number;
  readonly ay: number;
  readonly specificEnergy: number;
  readonly specificAngularMomentum: number;
}

export type CannonballOutcome = "crash" | "orbit" | "escape" | "bound_arc";

export interface CannonballTrace {
  readonly schemaVersion: typeof CANNONBALL_SCHEMA;
  readonly config: CannonballConfig;
  readonly muzzleRadius: number;
  readonly circularSpeed: number;
  readonly escapeSpeed: number;
  readonly initialSpeed: number;
  readonly outcome: CannonballOutcome;
  readonly samples: readonly CannonballSample[];
  readonly simulatedDuration: number;
  readonly maxRelativeEnergyDrift: number;
  readonly maxRelativeAngularMomentumDrift: number;
}

const CONFIG_KEYS = ["aimDegrees", "centralMass", "centralRadius", "schemaVersion", "speedRatio"] as const;

function boundedNumber(value: unknown, label: string, minimum: number, maximum: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`${label}_NON_FINITE`);
  if (value < minimum || value > maximum) throw new Error(`${label}_OUT_OF_RANGE`);
  return value;
}

export function validateCannonballConfig(input: unknown): CannonballConfig {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("CANNONBALL_CONFIG_OBJECT_REQUIRED");
  const record = input as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  if (keys.length !== CONFIG_KEYS.length || keys.some((key, index) => key !== CONFIG_KEYS[index])) {
    throw new Error("CANNONBALL_CONFIG_FIELDS_INVALID");
  }
  if (record.schemaVersion !== CANNONBALL_SCHEMA) throw new Error("CANNONBALL_SCHEMA_UNSUPPORTED");
  return Object.freeze({
    schemaVersion: CANNONBALL_SCHEMA,
    centralMass: boundedNumber(record.centralMass, "CANNONBALL_MASS", CANNONBALL_LIMITS.centralMass.min, CANNONBALL_LIMITS.centralMass.max),
    centralRadius: boundedNumber(record.centralRadius, "CANNONBALL_RADIUS", CANNONBALL_LIMITS.centralRadius.min, CANNONBALL_LIMITS.centralRadius.max),
    speedRatio: boundedNumber(record.speedRatio, "CANNONBALL_SPEED", CANNONBALL_LIMITS.speedRatio.min, CANNONBALL_LIMITS.speedRatio.max),
    aimDegrees: boundedNumber(record.aimDegrees, "CANNONBALL_AIM", CANNONBALL_LIMITS.aimDegrees.min, CANNONBALL_LIMITS.aimDegrees.max),
  });
}

export function cannonballAcceleration(
  x: number,
  y: number,
  centralMass: number,
): readonly [number, number] {
  if (![x, y, centralMass].every(Number.isFinite) || centralMass <= 0) throw new Error("CANNONBALL_ACCELERATION_INPUT_INVALID");
  const radius = Math.hypot(x, y);
  if (radius <= 1e-8) throw new Error("CANNONBALL_SINGULARITY");
  const scale = -centralMass / radius ** 3;
  return [x * scale, y * scale];
}

export function cannonballSpecificEnergy(state: CannonballState, centralMass: number): number {
  return 0.5 * (state.vx ** 2 + state.vy ** 2) - centralMass / Math.hypot(state.x, state.y);
}

export function cannonballAngularMomentum(state: CannonballState): number {
  return state.x * state.vy - state.y * state.vx;
}

function makeSample(time: number, state: CannonballState, centralMass: number): CannonballSample {
  const [ax, ay] = cannonballAcceleration(state.x, state.y, centralMass);
  return Object.freeze({
    time,
    ...state,
    radius: Math.hypot(state.x, state.y),
    ax,
    ay,
    specificEnergy: cannonballSpecificEnergy(state, centralMass),
    specificAngularMomentum: cannonballAngularMomentum(state),
  });
}

function wrappedAngleDelta(current: number, previous: number): number {
  let delta = current - previous;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

export function simulateCannonball(rawConfig: CannonballConfig): CannonballTrace {
  const config = validateCannonballConfig(rawConfig);
  const muzzleRadius = config.centralRadius * 1.06;
  const circularSpeed = Math.sqrt(config.centralMass / muzzleRadius);
  const escapeSpeed = Math.SQRT2 * circularSpeed;
  const initialSpeed = config.speedRatio * circularSpeed;
  const aimRadians = config.aimDegrees * Math.PI / 180;
  const state: { x: number; y: number; vx: number; vy: number } = {
    x: 0,
    y: -muzzleRadius,
    vx: initialSpeed * Math.cos(aimRadians),
    vy: -initialSpeed * Math.sin(aimRadians),
  };
  const dynamicTime = Math.sqrt(muzzleRadius ** 3 / config.centralMass);
  const dt = 0.002 * dynamicTime;
  const maxSteps = 24_000;
  const sampleStride = 4;
  const initialEnergy = cannonballSpecificEnergy(state, config.centralMass);
  const initialMomentum = cannonballAngularMomentum(state);
  const samples: CannonballSample[] = [makeSample(0, { ...state }, config.centralMass)];
  let [ax, ay] = cannonballAcceleration(state.x, state.y, config.centralMass);
  let previousAngle = Math.atan2(state.y, state.x);
  let sweptAngle = 0;
  let outcome: CannonballOutcome = "bound_arc";
  let finalStep = 0;

  for (let step = 1; step <= maxSteps; step += 1) {
    const nextX = state.x + state.vx * dt + 0.5 * ax * dt ** 2;
    const nextY = state.y + state.vy * dt + 0.5 * ay * dt ** 2;
    const [nextAx, nextAy] = cannonballAcceleration(nextX, nextY, config.centralMass);
    state.vx += 0.5 * (ax + nextAx) * dt;
    state.vy += 0.5 * (ay + nextAy) * dt;
    state.x = nextX;
    state.y = nextY;
    ax = nextAx;
    ay = nextAy;
    finalStep = step;
    const radius = Math.hypot(state.x, state.y);
    const angle = Math.atan2(state.y, state.x);
    sweptAngle += Math.abs(wrappedAngleDelta(angle, previousAngle));
    previousAngle = angle;
    if (step % sampleStride === 0) samples.push(makeSample(step * dt, { ...state }, config.centralMass));

    if (radius <= config.centralRadius) {
      outcome = "crash";
      break;
    }
    if (sweptAngle >= Math.PI * 2 * 0.995) {
      outcome = "orbit";
      break;
    }
    if (initialEnergy >= 0 && radius >= muzzleRadius * 7) {
      outcome = "escape";
      break;
    }
  }

  const finalTime = finalStep * dt;
  const last = samples.at(-1);
  if (!last || Math.abs(last.time - finalTime) > dt * 0.1) {
    samples.push(makeSample(finalTime, { ...state }, config.centralMass));
  }
  let maxEnergyDelta = 0;
  let maxMomentumDelta = 0;
  for (const point of samples) {
    maxEnergyDelta = Math.max(maxEnergyDelta, Math.abs(point.specificEnergy - initialEnergy));
    maxMomentumDelta = Math.max(maxMomentumDelta, Math.abs(point.specificAngularMomentum - initialMomentum));
  }
  return Object.freeze({
    schemaVersion: CANNONBALL_SCHEMA,
    config,
    muzzleRadius,
    circularSpeed,
    escapeSpeed,
    initialSpeed,
    outcome,
    samples: Object.freeze(samples),
    simulatedDuration: finalTime,
    maxRelativeEnergyDrift: maxEnergyDelta / Math.max(Math.abs(initialEnergy), 1e-12),
    maxRelativeAngularMomentumDrift: maxMomentumDelta / Math.max(Math.abs(initialMomentum), 1e-12),
  });
}

export function cannonballOutcomeCopy(outcome: CannonballOutcome): Readonly<{ title: string; explanation: string }> {
  if (outcome === "crash") return Object.freeze({
    title: "It fell.",
    explanation: "Everything in orbit falls. Go faster sideways and see whether the ground can curve away beneath it.",
  });
  if (outcome === "orbit") return Object.freeze({
    title: "Still falling. Always missing.",
    explanation: "That is an orbit: gravity bends the path inward while sideways motion keeps carrying the cannonball past the surface.",
  });
  if (outcome === "escape") return Object.freeze({
    title: "It will not come back.",
    explanation: "The launch began above local escape speed. Gravity keeps pulling, but the trajectory remains unbound.",
  });
  return Object.freeze({
    title: "A long bound arc.",
    explanation: "The launch remains gravitationally bound, but this bounded run ended before it completed a full revolution.",
  });
}
