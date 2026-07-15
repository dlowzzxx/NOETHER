import {
  EARTH_RADIUS_M,
  type NormalizedState,
  type OrbitScenario,
  type TrainingRelation,
} from "./contracts.ts";

export const TWO_PI = 2 * Math.PI;
export const KEPLER_SOLVER_TOLERANCE = 1e-14;
export const PRIOR_GRAVITATIONAL_PARAMETER = 6.67430e-11 * 5.972e24;

function assertEccentricity(eccentricity: number): void {
  if (!Number.isFinite(eccentricity) || eccentricity < 0 || eccentricity >= 1) {
    throw new Error("ECCENTRICITY_OUT_OF_ELLIPTIC_DOMAIN");
  }
}

export function solveEccentricAnomaly(
  meanAnomaly: number,
  eccentricity: number,
  tolerance = KEPLER_SOLVER_TOLERANCE,
): number {
  assertEccentricity(eccentricity);
  if (!Number.isFinite(meanAnomaly)) throw new Error("MEAN_ANOMALY_NON_FINITE");
  let eccentricAnomaly = eccentricity < 0.8 ? meanAnomaly : meanAnomaly + Math.sign(Math.sin(meanAnomaly) || 1) * 0.85 * eccentricity;
  for (let iteration = 0; iteration < 30; iteration += 1) {
    const residual = eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly;
    const slope = 1 - eccentricity * Math.cos(eccentricAnomaly);
    const correction = residual / slope;
    eccentricAnomaly -= correction;
    if (Math.abs(correction) <= tolerance) return eccentricAnomaly;
  }
  throw new Error("KEPLER_SOLVER_DID_NOT_CONVERGE");
}

export function analyticKeplerState(meanAnomaly: number, eccentricity: number): NormalizedState {
  const eccentricAnomaly = solveEccentricAnomaly(meanAnomaly, eccentricity);
  const beta = Math.sqrt(1 - eccentricity ** 2);
  const sinE = Math.sin(eccentricAnomaly);
  const cosE = Math.cos(eccentricAnomaly);
  const denominator = 1 - eccentricity * cosE;
  return {
    x: cosE - eccentricity,
    y: beta * sinE,
    vx: -sinE / denominator,
    vy: beta * cosE / denominator,
  };
}

export function normalizedEnergy(state: NormalizedState): number {
  return 0.5 * (state.vx ** 2 + state.vy ** 2) - 1 / Math.hypot(state.x, state.y);
}

export function normalizedAngularMomentum(state: NormalizedState): number {
  return state.x * state.vy - state.y * state.vx;
}

export function positionDistanceNormalized(a: NormalizedState, b: NormalizedState): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function makeOrbitScenario(
  id: string,
  eccentricity: number,
  semiMajorAxisM: number,
  trainingRelation: TrainingRelation,
  trainingBounds: OrbitScenario["trainingBounds"],
): OrbitScenario {
  assertEccentricity(eccentricity);
  if (!Number.isFinite(semiMajorAxisM) || semiMajorAxisM <= 0) throw new Error("SEMI_MAJOR_AXIS_INVALID");
  const periapsisRadiusM = semiMajorAxisM * (1 - eccentricity);
  const apoapsisRadiusM = semiMajorAxisM * (1 + eccentricity);
  return {
    id,
    eccentricity,
    semiMajorAxisM,
    periapsisRadiusM,
    apoapsisRadiusM,
    periapsisAltitudeKm: (periapsisRadiusM - EARTH_RADIUS_M) / 1000,
    apoapsisAltitudeKm: (apoapsisRadiusM - EARTH_RADIUS_M) / 1000,
    physicalDomain: periapsisRadiusM < EARTH_RADIUS_M ? "crosses_earth" : "exterior_orbit",
    trainingRelation,
    trainingBounds,
  };
}

function acceleration(state: NormalizedState): readonly [number, number] {
  const radius = Math.hypot(state.x, state.y);
  const scale = -1 / radius ** 3;
  return [scale * state.x, scale * state.y];
}

export function velocityVerletEndpoint(eccentricity: number, stepsPerOrbit: number): NormalizedState {
  assertEccentricity(eccentricity);
  if (!Number.isInteger(stepsPerOrbit) || stepsPerOrbit < 1) throw new Error("STEPS_PER_ORBIT_INVALID");
  const state: { x: number; y: number; vx: number; vy: number } = {
    x: 1 - eccentricity,
    y: 0,
    vx: 0,
    vy: Math.sqrt((1 + eccentricity) / (1 - eccentricity)),
  };
  const dt = TWO_PI / stepsPerOrbit;
  let [ax, ay] = acceleration(state);
  for (let step = 0; step < stepsPerOrbit; step += 1) {
    const xNew = state.x + state.vx * dt + 0.5 * ax * dt ** 2;
    const yNew = state.y + state.vy * dt + 0.5 * ay * dt ** 2;
    const probe = { ...state, x: xNew, y: yNew };
    const [axNew, ayNew] = acceleration(probe);
    state.vx += 0.5 * (ax + axNew) * dt;
    state.vy += 0.5 * (ay + ayNew) * dt;
    state.x = xNew;
    state.y = yNew;
    ax = axNew;
    ay = ayNew;
  }
  return state;
}

export function velocityVerletSamples(
  eccentricity: number,
  stepsPerOrbit: number,
  sampleCount: number,
): readonly NormalizedState[] {
  assertEccentricity(eccentricity);
  if (!Number.isInteger(sampleCount) || sampleCount < 2 || sampleCount > stepsPerOrbit + 1) {
    throw new Error("VERLET_SAMPLE_COUNT_INVALID");
  }
  const targets = Array.from({ length: sampleCount }, (_, index) => Math.round(index * stepsPerOrbit / (sampleCount - 1)));
  const states: NormalizedState[] = [];
  const state: { x: number; y: number; vx: number; vy: number } = {
    x: 1 - eccentricity,
    y: 0,
    vx: 0,
    vy: Math.sqrt((1 + eccentricity) / (1 - eccentricity)),
  };
  const dt = TWO_PI / stepsPerOrbit;
  let [ax, ay] = acceleration(state);
  let targetIndex = 0;
  for (let step = 0; step <= stepsPerOrbit; step += 1) {
    while (targets[targetIndex] === step) {
      states.push({ ...state });
      targetIndex += 1;
    }
    if (step === stepsPerOrbit) break;
    const xNew = state.x + state.vx * dt + 0.5 * ax * dt ** 2;
    const yNew = state.y + state.vy * dt + 0.5 * ay * dt ** 2;
    const probe = { ...state, x: xNew, y: yNew };
    const [axNew, ayNew] = acceleration(probe);
    state.vx += 0.5 * (ax + axNew) * dt;
    state.vy += 0.5 * (ay + ayNew) * dt;
    state.x = xNew;
    state.y = yNew;
    ax = axNew;
    ay = ayNew;
  }
  if (states.length !== sampleCount) throw new Error("VERLET_SAMPLE_GENERATION_FAILED");
  return states;
}
