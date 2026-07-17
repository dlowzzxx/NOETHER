import {
  ORBIT_LAB_SCHEMA,
  type InitialStateSource,
  type OrbitScenarioPack,
  type OrbitState,
} from "./contracts.ts";

export const EARTH_RADIUS_M = 6_371_000;
export const TWO_PI = Math.PI * 2;

function periapsisState(eccentricity: number): OrbitState {
  if (!Number.isFinite(eccentricity) || eccentricity < 0 || eccentricity >= 1) {
    throw new Error("SCENARIO_ECCENTRICITY_INVALID");
  }
  return {
    x: 1 - eccentricity,
    y: 0,
    vx: 0,
    vy: Math.sqrt((1 + eccentricity) / (1 - eccentricity)),
  };
}

function pack(
  id: string,
  label: string,
  shortLabel: string,
  semiMajorAxisM: number,
  eccentricity: number,
  initialStateSource: Exclude<InitialStateSource, "learner_modified">,
  relationToPriorModel: OrbitScenarioPack["relationToPriorModel"],
  expectedPhysicalDomain: OrbitScenarioPack["expectedPhysicalDomain"],
  teachingNote: string,
): OrbitScenarioPack {
  return {
    schemaVersion: ORBIT_LAB_SCHEMA,
    id,
    label,
    shortLabel,
    semiMajorAxisM,
    earthRadiusM: EARTH_RADIUS_M,
    muNormalized: 1,
    durationNormalized: TWO_PI,
    initialState: periapsisState(eccentricity),
    initialStateSource,
    relationToPriorModel,
    expectedPhysicalDomain,
    teachingNote,
  };
}

export const FITTED_HIGH_E_SCENARIO: OrbitScenarioPack = {
  ...pack(
    "fitted-high-e",
    "The movie it learned",
    "Fitted high-e",
    24_414_000,
    0.7267551404931597,
    "frozen_export",
    "fitted_movie",
    "exterior",
    "The old network accepts time only, so this is the one frozen launch it can replay.",
  ),
  // Preserve the exact values embedded in the hashed prior export.
  initialState: {
    x: 0.27324485950684035,
    y: 0,
    vx: 0,
    vy: 2.513850107397893,
  },
};

export const BROKEN_EARTH_CASE_SCENARIO = pack(
  "earth-crossing-sabotage",
  "CASE FILE №1 · the broken Earth benchmark",
  "Case file №1",
  24_414_000,
  0.87,
  "scenario_pack",
  "unsupported_initial_condition",
  "intersects_earth",
  "This is the June 2026 benchmark geometry. Its mathematical periapsis lies 3,197.18 km below Earth's surface, so it cannot support a model-failure verdict.",
);

export const ORBIT_SCENARIOS = [
  FITTED_HIGH_E_SCENARIO,
  pack(
    "circular-new-launch",
    "A circular launch",
    "Circular",
    6_771_000,
    0,
    "scenario_pack",
    "unsupported_initial_condition",
    "exterior",
    "A valid orbit, but not an input the old time-only network can receive.",
  ),
  pack(
    "elliptical-new-launch",
    "A gentler ellipse",
    "Elliptical",
    7_574_500,
    (8_593_000 - 6_556_000) / (8_593_000 + 6_556_000),
    "scenario_pack",
    "unsupported_initial_condition",
    "exterior",
    "The reference can launch it. The old network cannot be initialized here.",
  ),
  pack(
    "valid-ood-high-e",
    "A valid hard orbit",
    "Valid stress test",
    45_000_000,
    0.85,
    "scenario_pack",
    "unsupported_initial_condition",
    "exterior",
    "This orbit remains outside Earth even though its geometry is a harder stress test.",
  ),
  BROKEN_EARTH_CASE_SCENARIO,
] as const satisfies readonly OrbitScenarioPack[];

export type OrbitScenarioId = (typeof ORBIT_SCENARIOS)[number]["id"];

export function orbitScenarioById(id: string): OrbitScenarioPack {
  const scenario = ORBIT_SCENARIOS.find((candidate) => candidate.id === id);
  if (!scenario) throw new Error("ORBIT_SCENARIO_UNKNOWN");
  return scenario;
}

export function earthRadiusNormalized(scenario: OrbitScenarioPack): number {
  return scenario.earthRadiusM / scenario.semiMajorAxisM;
}
