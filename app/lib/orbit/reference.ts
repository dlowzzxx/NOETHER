import {
  assertFiniteOrbitState,
  type OrbitSample,
  type OrbitScenarioPack,
  type OrbitShape,
  type OrbitState,
  type OrbitTrace,
  type PhysicalDomainStatus,
  type ReferenceBundle,
} from "./contracts.ts";
import { earthRadiusNormalized } from "./scenarios.ts";

export const DEFAULT_TRACE_SAMPLES = 721;
export const CONVERGED_STEPS = 36_000;
export const COARSE_STEPS = 4_320;

export function specificEnergy(state: OrbitState, mu = 1): number {
  assertFiniteOrbitState(state);
  return 0.5 * (state.vx ** 2 + state.vy ** 2) - mu / Math.hypot(state.x, state.y);
}

export function angularMomentum(state: OrbitState): number {
  assertFiniteOrbitState(state);
  return state.x * state.vy - state.y * state.vx;
}

function sample(time: number, state: OrbitState): OrbitSample {
  return {
    time,
    state,
    radius: Math.hypot(state.x, state.y),
    specificEnergy: specificEnergy(state),
    angularMomentum: angularMomentum(state),
  };
}

function classifyDomain(samples: readonly OrbitSample[], earthRadius: number): PhysicalDomainStatus {
  return samples.some((point) => point.radius < earthRadius) ? "intersects_earth" : "exterior";
}

function orbitShapeForState(state: OrbitState): OrbitShape {
  return specificEnergy(state) < 0 ? "elliptic" : "parabolic_or_unbound";
}

function acceleration(state: OrbitState, mu = 1): readonly [number, number] {
  const radius = Math.hypot(state.x, state.y);
  if (radius <= 1e-8) throw new Error("REFERENCE_SINGULARITY");
  const scale = -mu / radius ** 3;
  return [state.x * scale, state.y * scale];
}

export function integrateVelocityVerlet(
  initialState: OrbitState,
  duration: number,
  steps: number,
  sampleCount = DEFAULT_TRACE_SAMPLES,
  earthRadius = 0,
  quality: OrbitTrace["quality"] = "converged_cross_check",
): OrbitTrace {
  assertFiniteOrbitState(initialState, "REFERENCE_INITIAL_STATE");
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("REFERENCE_DURATION_INVALID");
  if (!Number.isInteger(steps) || steps < 1) throw new Error("REFERENCE_STEPS_INVALID");
  if (!Number.isInteger(sampleCount) || sampleCount < 2 || sampleCount > steps + 1) {
    throw new Error("REFERENCE_SAMPLE_COUNT_INVALID");
  }

  const targets = Array.from({ length: sampleCount }, (_, index) => (
    Math.round(index * steps / (sampleCount - 1))
  ));
  const state = { ...initialState };
  const samples: OrbitSample[] = [];
  const dt = duration / steps;
  let [ax, ay] = acceleration(state);
  let targetIndex = 0;

  for (let step = 0; step <= steps; step += 1) {
    while (targetIndex < targets.length && targets[targetIndex] === step) {
      samples.push(sample(step * dt, { ...state }));
      targetIndex += 1;
    }
    if (step === steps) break;
    const x = state.x + state.vx * dt + 0.5 * ax * dt ** 2;
    const y = state.y + state.vy * dt + 0.5 * ay * dt ** 2;
    const [nextAx, nextAy] = acceleration({ ...state, x, y });
    state.vx += 0.5 * (ax + nextAx) * dt;
    state.vy += 0.5 * (ay + nextAy) * dt;
    state.x = x;
    state.y = y;
    ax = nextAx;
    ay = nextAy;
  }

  if (samples.length !== sampleCount) throw new Error("REFERENCE_SAMPLE_GENERATION_FAILED");
  return {
    samples,
    duration,
    source: "velocity_verlet",
    quality,
    physicalDomain: classifyDomain(samples, earthRadius),
    orbitShape: orbitShapeForState(initialState),
  };
}

interface EllipticElements {
  readonly semiMajorAxis: number;
  readonly eccentricity: number;
  readonly meanAnomalyAtEpoch: number;
  readonly meanMotion: number;
  readonly eHat: readonly [number, number];
  readonly qHat: readonly [number, number];
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function deriveEllipticElements(initialState: OrbitState, mu = 1): EllipticElements {
  assertFiniteOrbitState(initialState, "ANALYTIC_INITIAL_STATE");
  const { x, y, vx, vy } = initialState;
  const radius = Math.hypot(x, y);
  const speedSquared = vx ** 2 + vy ** 2;
  const radialDot = x * vx + y * vy;
  const energy = 0.5 * speedSquared - mu / radius;
  if (!(energy < 0)) throw new Error("ANALYTIC_REFERENCE_REQUIRES_BOUND_ELLIPSE");
  const semiMajorAxis = -mu / (2 * energy);
  const eccentricityVector: readonly [number, number] = [
    ((speedSquared - mu / radius) * x - radialDot * vx) / mu,
    ((speedSquared - mu / radius) * y - radialDot * vy) / mu,
  ];
  const eccentricity = Math.hypot(...eccentricityVector);
  if (eccentricity >= 1 - 1e-10) throw new Error("ANALYTIC_REFERENCE_REQUIRES_BOUND_ELLIPSE");
  const direction = angularMomentum(initialState) < 0 ? -1 : 1;

  let eHat: readonly [number, number];
  let eccentricAnomalyAtEpoch: number;
  if (eccentricity < 1e-9) {
    eHat = [x / radius, y / radius];
    eccentricAnomalyAtEpoch = 0;
  } else {
    eHat = [eccentricityVector[0] / eccentricity, eccentricityVector[1] / eccentricity];
    const cosE = clamp((1 - radius / semiMajorAxis) / eccentricity, -1, 1);
    const sinE = clamp(radialDot / (eccentricity * Math.sqrt(mu * semiMajorAxis)), -1, 1);
    eccentricAnomalyAtEpoch = Math.atan2(sinE, cosE);
  }
  const qHat: readonly [number, number] = [-direction * eHat[1], direction * eHat[0]];
  const meanAnomalyAtEpoch = eccentricAnomalyAtEpoch
    - eccentricity * Math.sin(eccentricAnomalyAtEpoch);
  return {
    semiMajorAxis,
    eccentricity,
    meanAnomalyAtEpoch,
    meanMotion: Math.sqrt(mu / semiMajorAxis ** 3),
    eHat,
    qHat,
  };
}

function solveKepler(meanAnomaly: number, eccentricity: number): number {
  const turns = Math.floor((meanAnomaly + Math.PI) / (Math.PI * 2));
  const reducedMeanAnomaly = meanAnomaly - turns * Math.PI * 2;
  let eccentricAnomaly = eccentricity < 0.8
    ? reducedMeanAnomaly
    : reducedMeanAnomaly + Math.sign(Math.sin(reducedMeanAnomaly) || 1) * 0.85 * eccentricity;
  for (let iteration = 0; iteration < 30; iteration += 1) {
    const residual = eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - reducedMeanAnomaly;
    const correction = residual / (1 - eccentricity * Math.cos(eccentricAnomaly));
    eccentricAnomaly -= correction;
    if (Math.abs(correction) <= 1e-14) return eccentricAnomaly + turns * Math.PI * 2;
  }
  throw new Error("ANALYTIC_KEPLER_DID_NOT_CONVERGE");
}

export function analyticEllipticState(
  initialState: OrbitState,
  time: number,
  mu = 1,
): OrbitState {
  if (!Number.isFinite(time)) throw new Error("ANALYTIC_TIME_INVALID");
  const elements = deriveEllipticElements(initialState, mu);
  const eccentricAnomaly = solveKepler(
    elements.meanAnomalyAtEpoch + elements.meanMotion * time,
    elements.eccentricity,
  );
  const cosE = Math.cos(eccentricAnomaly);
  const sinE = Math.sin(eccentricAnomaly);
  const beta = Math.sqrt(1 - elements.eccentricity ** 2);
  const denominator = 1 - elements.eccentricity * cosE;
  const orbitalX = elements.semiMajorAxis * (cosE - elements.eccentricity);
  const orbitalY = elements.semiMajorAxis * beta * sinE;
  const orbitalVx = -elements.semiMajorAxis * elements.meanMotion * sinE / denominator;
  const orbitalVy = elements.semiMajorAxis * elements.meanMotion * beta * cosE / denominator;
  return {
    x: elements.eHat[0] * orbitalX + elements.qHat[0] * orbitalY,
    y: elements.eHat[1] * orbitalX + elements.qHat[1] * orbitalY,
    vx: elements.eHat[0] * orbitalVx + elements.qHat[0] * orbitalVy,
    vy: elements.eHat[1] * orbitalVx + elements.qHat[1] * orbitalVy,
  };
}

export function buildAnalyticTrace(
  initialState: OrbitState,
  duration: number,
  sampleCount = DEFAULT_TRACE_SAMPLES,
  earthRadius = 0,
): OrbitTrace {
  if (!Number.isInteger(sampleCount) || sampleCount < 2) throw new Error("ANALYTIC_SAMPLE_COUNT_INVALID");
  const samples = Array.from({ length: sampleCount }, (_, index) => {
    const time = index * duration / (sampleCount - 1);
    return sample(time, analyticEllipticState(initialState, time));
  });
  return {
    samples,
    duration,
    source: "analytic_kepler",
    quality: "authoritative",
    physicalDomain: classifyDomain(samples, earthRadius),
    orbitShape: "elliptic",
  };
}

export function maxTracePositionDifference(left: OrbitTrace, right: OrbitTrace): number {
  if (left.samples.length !== right.samples.length) throw new Error("TRACE_LENGTH_MISMATCH");
  return left.samples.reduce((maximum, point, index) => {
    const other = right.samples[index].state;
    return Math.max(maximum, Math.hypot(point.state.x - other.x, point.state.y - other.y));
  }, 0);
}

export function buildReferenceBundle(
  initialState: OrbitState,
  scenario: OrbitScenarioPack,
  mode: ReferenceBundle["mode"] = "trusted",
): ReferenceBundle {
  const earthRadius = earthRadiusNormalized(scenario);
  let analytic: OrbitTrace | null = null;
  try {
    analytic = buildAnalyticTrace(initialState, scenario.durationNormalized, DEFAULT_TRACE_SAMPLES, earthRadius);
  } catch (error) {
    if (!(error instanceof Error) || !/BOUND_ELLIPSE/.test(error.message)) throw error;
  }
  const converged = integrateVelocityVerlet(
    initialState,
    scenario.durationNormalized,
    CONVERGED_STEPS,
    DEFAULT_TRACE_SAMPLES,
    earthRadius,
    "converged_cross_check",
  );
  if (mode === "coarse_sabotage") {
    const coarse = integrateVelocityVerlet(
      initialState,
      scenario.durationNormalized,
      COARSE_STEPS,
      DEFAULT_TRACE_SAMPLES,
      earthRadius,
      "deliberately_coarse",
    );
    return {
      primary: coarse,
      analytic,
      converged,
      mode,
      numericalSteps: COARSE_STEPS,
      maxNumericalVsAnalytic: analytic ? maxTracePositionDifference(coarse, analytic) : null,
      limitation: "Deliberately coarse Velocity Verlet is displayed as the attacked benchmark, never as analytic truth.",
    };
  }
  return {
    primary: analytic ?? converged,
    analytic,
    converged,
    mode,
    numericalSteps: CONVERGED_STEPS,
    maxNumericalVsAnalytic: analytic ? maxTracePositionDifference(converged, analytic) : null,
    limitation: analytic
      ? "Analytic Kepler is authoritative; high-resolution Velocity Verlet is an independent cross-check."
      : "This launch is unbound, so a fixed-step numerical reference is used and labeled accordingly.",
  };
}
