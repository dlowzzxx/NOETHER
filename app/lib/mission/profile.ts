import {
  MISSION_CONSTANTS,
  adaptiveTimestep,
  applyProgradeImpulse,
  createMissionState,
  distanceBetween,
  radiusFromEarth,
  stepVelocityVerlet,
} from "./physics.ts";
import type { MissionState } from "./physics.ts";

export type PriorProfileNodeLabel = "PRM_BURN" | "TLI_BURN" | "LUNAR_FLYBY" | "SPLASHDOWN";

export interface PriorProfileNode {
  readonly label: PriorProfileNodeLabel;
  readonly xM: number;
  readonly yM: number;
}

export interface PriorProfileResult {
  readonly moonAngleDegrees: number;
  readonly transLunarDvMps: number;
  readonly score: number;
  readonly prmTimeSeconds: number;
  readonly tliTimeSeconds: number;
  readonly minMoonCenterDistanceM: number;
  readonly minMoonAltitudeM: number;
  readonly maxEarthCenterDistanceM: number;
  readonly coastDurationSeconds: number;
  readonly nodes: readonly PriorProfileNode[];
}

export const PRIOR_GOLDEN_PROFILE = Object.freeze({
  moonAngleDegrees: 29,
  transLunarDvMps: 450,
  prmDeltaVelocityMps: 2_200,
  tliBurnDurationSeconds: 350,
  expectedScore: 0.1528602323368285,
  expectedPrmTimeSeconds: 6_570,
  expectedTliTimeSeconds: 73_030,
  expectedMinMoonAltitudeM: 7_552_860.232,
  expectedNodes: Object.freeze([
    Object.freeze({ label: "PRM_BURN", xM: 74_504.9249449965, yM: -6_555_329.928410434 }),
    Object.freeze({ label: "TLI_BURN", xM: 160_002.33142725145, yM: -6_533_308.415361645 }),
    Object.freeze({ label: "SPLASHDOWN", xM: -1_719_379.4992331963, yM: 6_081_277.084300164 }),
    Object.freeze({ label: "LUNAR_FLYBY", xM: 40_198_866.01995258, yM: 391_367_651.20633274 }),
  ] satisfies readonly PriorProfileNode[]),
});

function radialVelocityDot(state: MissionState): number {
  const { spacecraft } = state;
  return (spacecraft.x * spacecraft.vx) + (spacecraft.y * spacecraft.vy);
}

function node(label: PriorProfileNodeLabel, state: MissionState): PriorProfileNode {
  return { label, xM: state.spacecraft.x, yM: state.spacecraft.y };
}

function withSpacecraft(state: MissionState, spacecraft: MissionState["spacecraft"]): MissionState {
  return { ...state, spacecraft };
}

export function evaluatePriorProfile(
  moonAngleDegrees = PRIOR_GOLDEN_PROFILE.moonAngleDegrees,
  transLunarDvMps = PRIOR_GOLDEN_PROFILE.transLunarDvMps,
): PriorProfileResult {
  if (!Number.isFinite(moonAngleDegrees) || !Number.isFinite(transLunarDvMps)) {
    throw new RangeError("PROFILE_INPUT_MUST_BE_FINITE");
  }

  let state = createMissionState({
    perigeeAltitudeM: 185_000,
    apogeeAltitudeM: 2_222_000,
    moonAngleRad: moonAngleDegrees * Math.PI / 180,
  });
  let elapsedSeconds = 0;
  let previousRadialDot = radialVelocityDot(state);
  while (elapsedSeconds < 20_000) {
    const dtSeconds = adaptiveTimestep(state);
    state = stepVelocityVerlet(state, dtSeconds).state;
    elapsedSeconds += dtSeconds;
    const radialDot = radialVelocityDot(state);
    if (previousRadialDot < 0 && radialDot >= 0 && elapsedSeconds > 3_000) {
      break;
    }
    previousRadialDot = radialDot;
  }

  const prmTimeSeconds = elapsedSeconds;
  const nodes: PriorProfileNode[] = [node("PRM_BURN", state)];
  state = withSpacecraft(
    state,
    applyProgradeImpulse(state.spacecraft, PRIOR_GOLDEN_PROFILE.prmDeltaVelocityMps),
  );

  previousRadialDot = radialVelocityDot(state);
  while (true) {
    const dtSeconds = adaptiveTimestep(state);
    state = stepVelocityVerlet(state, dtSeconds).state;
    elapsedSeconds += dtSeconds;
    const radialDot = radialVelocityDot(state);
    if (previousRadialDot < 0 && radialDot >= 0) {
      break;
    }
    previousRadialDot = radialDot;
    if (elapsedSeconds > prmTimeSeconds + 120_000) {
      break;
    }
  }

  const tliTimeSeconds = elapsedSeconds;
  nodes.push(node("TLI_BURN", state));
  const burnRateMps2 = transLunarDvMps / PRIOR_GOLDEN_PROFILE.tliBurnDurationSeconds;
  let burnSeconds = 0;
  while (burnSeconds < PRIOR_GOLDEN_PROFILE.tliBurnDurationSeconds) {
    const dtSeconds = adaptiveTimestep(state);
    state = withSpacecraft(
      state,
      applyProgradeImpulse(state.spacecraft, burnRateMps2 * dtSeconds),
    );
    state = stepVelocityVerlet(state, dtSeconds).state;
    burnSeconds += dtSeconds;
  }

  let minMoonCenterDistanceM = Number.POSITIVE_INFINITY;
  let minEarthReturnDistanceM = Number.POSITIVE_INFINITY;
  let maxEarthCenterDistanceM = radiusFromEarth(state.spacecraft);
  let passedMoon = false;
  let closestState: MissionState | null = null;
  let coastDurationSeconds = 0;
  while (coastDurationSeconds < 12 * 86_400) {
    const dtSeconds = adaptiveTimestep(state);
    state = stepVelocityVerlet(state, dtSeconds).state;
    coastDurationSeconds += dtSeconds;
    const earthDistanceM = radiusFromEarth(state.spacecraft);
    const moonDistanceM = distanceBetween(state.spacecraft, state.moon);
    maxEarthCenterDistanceM = Math.max(maxEarthCenterDistanceM, earthDistanceM);
    if (moonDistanceM < minMoonCenterDistanceM) {
      minMoonCenterDistanceM = moonDistanceM;
      closestState = state;
    }
    if (minMoonCenterDistanceM < MISSION_CONSTANTS.moonSphereOfInfluenceM) {
      passedMoon = true;
    }
    if (passedMoon && earthDistanceM < minEarthReturnDistanceM) {
      minEarthReturnDistanceM = earthDistanceM;
    }
    if (
      earthDistanceM < MISSION_CONSTANTS.earthRadiusM
      || moonDistanceM < MISSION_CONSTANTS.moonRadiusM
    ) {
      if (earthDistanceM < MISSION_CONSTANTS.earthRadiusM && passedMoon) {
        nodes.push(node("SPLASHDOWN", state));
      }
      break;
    }
  }
  if (closestState && minMoonCenterDistanceM < MISSION_CONSTANTS.moonSphereOfInfluenceM) {
    nodes.push(node("LUNAR_FLYBY", closestState));
  }

  const targetMoonDistanceM = MISSION_CONSTANTS.moonRadiusM + 7_400_000;
  const approachError = Math.abs(minMoonCenterDistanceM - targetMoonDistanceM) / 1_000_000;
  const returnPenalty = passedMoon
    ? Math.max(
      0,
      (minEarthReturnDistanceM - MISSION_CONSTANTS.earthRadiusM - 500_000) / 10_000_000,
    )
    : 1_000;
  const crashPenalty = minMoonCenterDistanceM < MISSION_CONSTANTS.moonRadiusM * 1.1 ? 100 : 0;

  return {
    moonAngleDegrees,
    transLunarDvMps,
    score: approachError + (returnPenalty * 50) + crashPenalty,
    prmTimeSeconds,
    tliTimeSeconds,
    minMoonCenterDistanceM,
    minMoonAltitudeM: minMoonCenterDistanceM - MISSION_CONSTANTS.moonRadiusM,
    maxEarthCenterDistanceM,
    coastDurationSeconds,
    nodes,
  };
}
