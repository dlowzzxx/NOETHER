import { simulateCustomMissionPreview } from "../mission/custom-runtime.ts";
import { MISSION_CONSTANTS } from "../mission/physics.ts";
import {
  compileWorldProposal,
  measurePressureWorld,
  type CompiledWorldLaunch,
  type MissionWorldConfig,
  type OrbitWorldConfig,
  type PressureWorldConfig,
} from "./worlds.ts";
import type { ConstellationState } from "./contracts.ts";

export type WorldRunOutcome =
  | "compressed"
  | "expanded"
  | "unchanged"
  | "impact"
  | "orbit"
  | "escape"
  | "mission_complete";

export interface DeterministicWorldRun {
  readonly adapterId: CompiledWorldLaunch["adapterId"];
  readonly basePackId: string;
  readonly outcome: WorldRunOutcome;
  readonly headline: string;
  readonly measurementLines: readonly string[];
  readonly scope: string;
  readonly interactiveUrl: string;
}

const SITE_ORIGIN = "https://noether-intuition-lab.aanisakrasniqi.chatgpt.site";

function fixed(value: number, digits = 3): string {
  return Number.isFinite(value) ? value.toFixed(digits) : "not finite";
}

function runPressure(config: PressureWorldConfig): DeterministicWorldRun {
  const measurement = measurePressureWorld(config);
  return Object.freeze({
    adapterId: config.adapterId,
    basePackId: config.basePackId,
    outcome: measurement.direction,
    headline: measurement.direction === "unchanged"
      ? "The bounded model predicts no measurable volume change."
      : `The bounded model predicts that the flexible bottle ${measurement.direction}.`,
    measurementLines: Object.freeze([
      `Ambient pressure: ${fixed(measurement.ambientPressurePa / 1_000, 1)} kPa`,
      `Pressure difference before wall motion: ${fixed(measurement.drivingPressurePa / 1_000, 1)} kPa`,
      `Equilibrium volume: ${fixed(measurement.equilibriumVolumeL, 3)} L`,
      `Volume change: ${fixed(measurement.volumeChangePct, 2)}%`,
    ]),
    scope: measurement.scope,
    interactiveUrl: `${SITE_ORIGIN}/?free=1`,
  });
}

function orbitElements(config: OrbitWorldConfig) {
  const [x, y] = config.initialPosition;
  const [vx, vy] = config.initialVelocity;
  const radius = Math.hypot(x, y);
  const speedSquared = vx ** 2 + vy ** 2;
  const energy = speedSquared / 2 - config.mu / radius;
  const angularMomentum = x * vy - y * vx;
  const eccentricity = Math.sqrt(Math.max(0, 1 + (2 * energy * angularMomentum ** 2) / config.mu ** 2));
  if (energy >= 0) {
    return { outcome: "escape" as const, energy, angularMomentum, eccentricity, periapsis: null, apoapsis: null, period: null };
  }
  const semiMajorAxis = -config.mu / (2 * energy);
  const periapsis = semiMajorAxis * (1 - eccentricity);
  const apoapsis = semiMajorAxis * (1 + eccentricity);
  const period = 2 * Math.PI * Math.sqrt(semiMajorAxis ** 3 / config.mu);
  return {
    outcome: periapsis <= config.minRadius ? "impact" as const : "orbit" as const,
    energy,
    angularMomentum,
    eccentricity,
    periapsis,
    apoapsis,
    period,
  };
}

function runOrbit(config: OrbitWorldConfig): DeterministicWorldRun {
  const result = orbitElements(config);
  const headline = result.outcome === "impact"
    ? "The computed conic crosses the model body's surface: impact."
    : result.outcome === "escape"
      ? "The specific orbital energy is non-negative: the path escapes."
      : "The path remains outside the model body and gravitationally bound: orbit.";
  const radialLines = result.periapsis === null
    ? [`Eccentricity: ${fixed(result.eccentricity, 4)}`]
    : [
      `Periapsis radius: ${fixed(result.periapsis, 4)}`,
      `Apoapsis radius: ${fixed(result.apoapsis ?? Number.NaN, 4)}`,
      `Orbital period: ${fixed(result.period ?? Number.NaN, 4)} model-time units`,
      `Eccentricity: ${fixed(result.eccentricity, 4)}`,
    ];
  return Object.freeze({
    adapterId: config.adapterId,
    basePackId: config.basePackId,
    outcome: result.outcome,
    headline,
    measurementLines: Object.freeze([
      ...radialLines,
      `Specific energy: ${fixed(result.energy, 5)}`,
      `Body-surface radius: ${fixed(config.minRadius, 3)}`,
    ]),
    scope: "Normalized two-body Newtonian point-mass model. The central body's collision surface is the declared minimum radius; atmosphere, other bodies, and relativistic effects are outside this run.",
    interactiveUrl: `${SITE_ORIGIN}/gravity`,
  });
}

function runMission(config: MissionWorldConfig): DeterministicWorldRun {
  const burnDeltaVMps = config.nominalDeltaVMps + config.deltaVBranchMps;
  const preview = simulateCustomMissionPreview({
    ignitionDelayMinutes: config.ignitionOffsetMinutes,
    burnDeltaVMps,
  });
  const runtime = preview.branches.nominal.runtime;
  const closestMoonAltitudeKm = (runtime.closestMoonCenterDistanceM - MISSION_CONSTANTS.moonRadiusM) / 1_000;
  return Object.freeze({
    adapterId: config.adapterId,
    basePackId: config.basePackId,
    outcome: "mission_complete",
    headline: `The bounded 12-day mission run ended with ${runtime.status.replaceAll("_", " ").toLowerCase()}.`,
    measurementLines: Object.freeze([
      `Delivered burn: ${fixed(runtime.deliveredDeltaVMps, 2)} m/s`,
      `Closest Moon altitude: ${fixed(closestMoonAltitudeKm, 1)} km`,
      `Maximum Earth range: ${fixed(runtime.maximumEarthRangeM / 1_000, 1)} km`,
      `Integrator steps: ${runtime.steps}`,
    ]),
    scope: "Planar educational Earth-Moon point-mass model. Atmosphere, attitude, reentry, landing, and operational mission constraints are not simulated.",
    interactiveUrl: `${SITE_ORIGIN}/mission/custom?ignition=${config.ignitionOffsetMinutes}&dv=${burnDeltaVMps}&source=mission-branch`,
  });
}

export function runCompiledWorld(launch: CompiledWorldLaunch): DeterministicWorldRun {
  if (launch.config.adapterId === "pressure.v1") return runPressure(launch.config);
  if (launch.config.adapterId === "mission.v1") return runMission(launch.config);
  return runOrbit(launch.config);
}

export function compileAndRunWorld(
  proposal: unknown,
  state: ConstellationState,
): DeterministicWorldRun {
  return runCompiledWorld(compileWorldProposal(proposal, state));
}
