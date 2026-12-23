import {
  MISSION_CONSTANTS,
  adaptiveTimestep,
  applyProgradeImpulse,
  createMissionState,
  distanceBetween,
  radiusFromEarth,
  stepVelocityVerlet,
} from "../../lib/mission/physics.ts";
import type { CollisionStatus, MissionState } from "../../lib/mission/physics.ts";

export type MissionBranchId = "minus" | "nominal" | "plus";
export type MissionOutcome = "ARRIVE" | "MISS" | "IMPACT" | "RETURN";

export interface MissionPathPoint {
  readonly elapsedSeconds: number;
  readonly xM: number;
  readonly yM: number;
}

export interface MissionBranch {
  readonly id: MissionBranchId;
  readonly label: string;
  readonly deltaFromNominalMps: -5 | 0 | 5;
  readonly transLunarDvMps: number;
  readonly outcome: MissionOutcome;
  readonly consequence: string;
  readonly minMoonAltitudeKm: number;
  readonly maxEarthRangeKm: number;
  readonly durationDays: number;
  readonly endReason: "MODEL_HORIZON" | "EARTH_RADIUS_CROSSING" | "MOON_RADIUS_CROSSING";
  readonly path: readonly MissionPathPoint[];
  readonly closestMoonPosition: Readonly<{ xM: number; yM: number }>;
}

const BRANCH_DEFINITIONS = Object.freeze([
  Object.freeze({ id: "minus", label: "−5 m/s", deltaFromNominalMps: -5, transLunarDvMps: 445 }),
  Object.freeze({ id: "nominal", label: "NOMINAL", deltaFromNominalMps: 0, transLunarDvMps: 450 }),
  Object.freeze({ id: "plus", label: "+5 m/s", deltaFromNominalMps: 5, transLunarDvMps: 455 }),
] as const);

const MOON_ANGLE_RAD = 29 * Math.PI / 180;
const PRM_DELTA_VELOCITY_MPS = 2_200;
const TLI_BURN_DURATION_SECONDS = 350;
const MODEL_HORIZON_SECONDS = 12 * 86_400;
const PATH_SAMPLE_SECONDS = 3_600;

function radialVelocityDot(state: MissionState): number {
  return (state.spacecraft.x * state.spacecraft.vx) + (state.spacecraft.y * state.spacecraft.vy);
}

function withSpacecraft(state: MissionState, spacecraft: MissionState["spacecraft"]): MissionState {
  return { ...state, spacecraft };
}

function coastPoint(state: MissionState, coastElapsedSeconds: number): MissionPathPoint {
  return Object.freeze({
    elapsedSeconds: coastElapsedSeconds,
    xM: state.spacecraft.x,
    yM: state.spacecraft.y,
  });
}

function prepareTransLunarState(transLunarDvMps: number): MissionState {
  let state = createMissionState({
    perigeeAltitudeM: 185_000,
    apogeeAltitudeM: 2_222_000,
    moonAngleRad: MOON_ANGLE_RAD,
  });
  let elapsedSeconds = 0;
  let previousRadialDot = radialVelocityDot(state);
  while (elapsedSeconds < 20_000) {
    const dtSeconds = adaptiveTimestep(state);
    state = stepVelocityVerlet(state, dtSeconds).state;
    elapsedSeconds += dtSeconds;
    const radialDot = radialVelocityDot(state);
    if (previousRadialDot < 0 && radialDot >= 0 && elapsedSeconds > 3_000) break;
    previousRadialDot = radialDot;
  }

  state = withSpacecraft(
    state,
    applyProgradeImpulse(state.spacecraft, PRM_DELTA_VELOCITY_MPS),
  );
  previousRadialDot = radialVelocityDot(state);
  while (true) {
    const dtSeconds = adaptiveTimestep(state);
    state = stepVelocityVerlet(state, dtSeconds).state;
    elapsedSeconds += dtSeconds;
    const radialDot = radialVelocityDot(state);
    if (previousRadialDot < 0 && radialDot >= 0) break;
    previousRadialDot = radialDot;
    if (elapsedSeconds > 126_570) break;
  }

  const burnRateMps2 = transLunarDvMps / TLI_BURN_DURATION_SECONDS;
  let burnElapsedSeconds = 0;
  while (burnElapsedSeconds < TLI_BURN_DURATION_SECONDS) {
    const dtSeconds = adaptiveTimestep(state);
    state = withSpacecraft(
      state,
      applyProgradeImpulse(state.spacecraft, burnRateMps2 * dtSeconds),
    );
    state = stepVelocityVerlet(state, dtSeconds).state;
    burnElapsedSeconds += dtSeconds;
  }
  return state;
}

function classifyDeterministicOutcome(
  status: CollisionStatus,
  enteredMoonSphere: boolean,
): MissionOutcome {
  if (status === "CRASH_MOON") return "IMPACT";
  if (status === "CRASH_EARTH") return enteredMoonSphere ? "RETURN" : "IMPACT";
  if (enteredMoonSphere) return "ARRIVE";
  return "MISS";
}

function consequenceFor(
  outcome: MissionOutcome,
  minMoonAltitudeKm: number,
  durationDays: number,
): string {
  if (outcome === "RETURN") {
    return `The path crosses Earth's radius after the lunar pass at ${durationDays.toFixed(2)} model days.`;
  }
  if (outcome === "ARRIVE") {
    return `The path enters lunar influence at ${minMoonAltitudeKm.toLocaleString(undefined, { maximumFractionDigits: 0 })} km altitude but does not return inside 12 model days.`;
  }
  if (outcome === "IMPACT") {
    return "The path crosses an Earth or Moon radius boundary inside the simplified model.";
  }
  return "The path stays outside the Moon's modeled sphere of influence for the full 12-day window.";
}

export function buildMissionBranch(
  definition: (typeof BRANCH_DEFINITIONS)[number],
): MissionBranch {
  let state = prepareTransLunarState(definition.transLunarDvMps);
  let coastElapsedSeconds = 0;
  let nextSampleSeconds = PATH_SAMPLE_SECONDS;
  let status: CollisionStatus = "OK";
  let enteredMoonSphere = false;
  let minMoonCenterDistanceM = Number.POSITIVE_INFINITY;
  let maxEarthRangeM = radiusFromEarth(state.spacecraft);
  let closestMoonPosition = { xM: state.moon.x, yM: state.moon.y };
  const path: MissionPathPoint[] = [coastPoint(state, 0)];

  while (coastElapsedSeconds < MODEL_HORIZON_SECONDS && status === "OK") {
    const dtSeconds = Math.min(
      adaptiveTimestep(state),
      MODEL_HORIZON_SECONDS - coastElapsedSeconds,
    );
    const step = stepVelocityVerlet(state, dtSeconds);
    state = step.state;
    status = step.status;
    coastElapsedSeconds += dtSeconds;

    const earthRangeM = radiusFromEarth(state.spacecraft);
    const moonDistanceM = distanceBetween(state.spacecraft, state.moon);
    maxEarthRangeM = Math.max(maxEarthRangeM, earthRangeM);
    if (moonDistanceM < minMoonCenterDistanceM) {
      minMoonCenterDistanceM = moonDistanceM;
      closestMoonPosition = { xM: state.moon.x, yM: state.moon.y };
    }
    if (moonDistanceM < MISSION_CONSTANTS.moonSphereOfInfluenceM) {
      enteredMoonSphere = true;
    }
    if (coastElapsedSeconds >= nextSampleSeconds || status !== "OK") {
      path.push(coastPoint(state, coastElapsedSeconds));
      while (nextSampleSeconds <= coastElapsedSeconds) nextSampleSeconds += PATH_SAMPLE_SECONDS;
    }
  }
  if (path.at(-1)?.elapsedSeconds !== coastElapsedSeconds) {
    path.push(coastPoint(state, coastElapsedSeconds));
  }

  const outcome = classifyDeterministicOutcome(status, enteredMoonSphere);
  const minMoonAltitudeKm = (
    minMoonCenterDistanceM - MISSION_CONSTANTS.moonRadiusM
  ) / 1_000;
  const durationDays = coastElapsedSeconds / 86_400;
  const endReason = status === "CRASH_MOON"
    ? "MOON_RADIUS_CROSSING"
    : status === "CRASH_EARTH"
      ? "EARTH_RADIUS_CROSSING"
      : "MODEL_HORIZON";

  return Object.freeze({
    ...definition,
    outcome,
    consequence: consequenceFor(outcome, minMoonAltitudeKm, durationDays),
    minMoonAltitudeKm,
    maxEarthRangeKm: maxEarthRangeM / 1_000,
    durationDays,
    endReason,
    path: Object.freeze(path),
    closestMoonPosition: Object.freeze(closestMoonPosition),
  });
}

export function buildMissionBranches(): readonly MissionBranch[] {
  return Object.freeze(BRANCH_DEFINITIONS.map(buildMissionBranch));
}

export const MISSION_BRANCHES = buildMissionBranches();
