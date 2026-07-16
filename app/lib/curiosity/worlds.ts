import type { AdapterId, ConstellationState } from "./contracts.ts";
import { validateWorldProposal } from "./contracts.ts";

export interface PressureWorldConfig {
  readonly adapterId: "pressure.v1";
  readonly basePackId: "bottle-mountain-drive.v1";
  readonly sealAltitudeM: number;
  readonly sealPressurePa: number;
  readonly altitudeM: number;
  readonly ambientPressurePa: number;
  readonly gasTemperatureK: number;
  readonly sealingTemperatureK: number;
  readonly startingVolumeL: number;
  readonly sealed: boolean;
  readonly bounds: {
    readonly altitudeM: readonly [-500, 9_000];
    readonly ambientPressurePa: readonly [30_000, 110_000];
  };
}

export interface MissionWorldConfig {
  readonly adapterId: "mission.v1";
  readonly basePackId: "artemis-free-return.v1";
  readonly ignitionOffsetMinutes: number;
  readonly deltaVBranchMps: number;
  readonly nominalDeltaVMps: number;
  readonly bounds: {
    readonly ignitionOffsetMinutes: readonly [0, 180];
    readonly deltaVBranchMps: readonly [-5, 5];
  };
}

export interface OrbitWorldConfig {
  readonly adapterId: "orbit.v1";
  readonly basePackId: "kepler-launch.v1";
  readonly mu: number;
  readonly centralMassKg: number;
  readonly initialPosition: readonly [number, number];
  readonly initialVelocity: readonly [number, number];
  readonly validDomain: "exterior_orbit";
  readonly minRadius: number;
  readonly maxRadius: number;
}

export type WorldConfig = PressureWorldConfig | MissionWorldConfig | OrbitWorldConfig;

export interface CompiledWorldLaunch {
  readonly adapterId: AdapterId;
  readonly basePackId: string;
  readonly sourceNodeIds: readonly string[];
  readonly rationale: string;
  readonly config: WorldConfig;
}

const pressureBasePack: PressureWorldConfig = {
  adapterId: "pressure.v1",
  basePackId: "bottle-mountain-drive.v1",
  sealAltitudeM: 2_500,
  sealPressurePa: standardAtmospherePressure(2_500),
  altitudeM: 2_500,
  ambientPressurePa: standardAtmospherePressure(2_500),
  gasTemperatureK: 293.15,
  sealingTemperatureK: 293.15,
  startingVolumeL: 1.5,
  sealed: true,
  bounds: { altitudeM: [-500, 9_000], ambientPressurePa: [30_000, 110_000] },
};
export const PRESSURE_BASE_PACK: PressureWorldConfig = Object.freeze(pressureBasePack);

const missionBasePack: MissionWorldConfig = {
  adapterId: "mission.v1",
  basePackId: "artemis-free-return.v1",
  ignitionOffsetMinutes: 90,
  deltaVBranchMps: 0,
  nominalDeltaVMps: 3_150,
  bounds: { ignitionOffsetMinutes: [0, 180], deltaVBranchMps: [-5, 5] },
};
export const MISSION_BASE_PACK: MissionWorldConfig = Object.freeze(missionBasePack);

const orbitBasePack: OrbitWorldConfig = {
  adapterId: "orbit.v1",
  basePackId: "kepler-launch.v1",
  mu: 1,
  centralMassKg: 5.9722e24,
  initialPosition: [1, 0],
  initialVelocity: [0, 1],
  validDomain: "exterior_orbit",
  minRadius: 0.25,
  maxRadius: 8,
};
export const ORBIT_BASE_PACK: OrbitWorldConfig = Object.freeze(orbitBasePack);

export function standardAtmospherePressure(altitudeM: number): number {
  return 101_325 * Math.exp(-altitudeM / 8_400);
}

function assertNodeLineage(state: ConstellationState, sourceNodeIds: readonly string[]): void {
  for (const nodeId of sourceNodeIds) {
    const node = state.nodes[nodeId];
    if (!node || node.rejected) throw new Error("WORLD_SOURCE_NODE_INVALID");
  }
}

function freezeLaunch(launch: CompiledWorldLaunch): CompiledWorldLaunch {
  Object.freeze(launch.sourceNodeIds);
  Object.freeze(launch.config);
  return Object.freeze(launch);
}

export function compileWorldProposal(
  untrustedProposal: unknown,
  state: ConstellationState,
): CompiledWorldLaunch {
  const proposal = validateWorldProposal(untrustedProposal);
  assertNodeLineage(state, proposal.sourceNodeIds);

  if (proposal.adapterId === "pressure.v1") {
    const patch = proposal.patch;
    const altitudeM = patch.altitudeM ?? PRESSURE_BASE_PACK.altitudeM;
    const ambientPressurePa = patch.ambientPressurePa
      ?? (patch.altitudeM === undefined
        ? PRESSURE_BASE_PACK.ambientPressurePa
        : standardAtmospherePressure(altitudeM));
    const config: PressureWorldConfig = {
      ...PRESSURE_BASE_PACK,
      ...patch,
      altitudeM,
      ambientPressurePa,
    };
    return freezeLaunch({
      adapterId: proposal.adapterId,
      basePackId: proposal.basePackId,
      sourceNodeIds: [...proposal.sourceNodeIds],
      rationale: proposal.rationale,
      config,
    });
  }

  if (proposal.adapterId === "mission.v1") {
    const config: MissionWorldConfig = { ...MISSION_BASE_PACK, ...proposal.patch };
    return freezeLaunch({
      adapterId: proposal.adapterId,
      basePackId: proposal.basePackId,
      sourceNodeIds: [...proposal.sourceNodeIds],
      rationale: proposal.rationale,
      config,
    });
  }

  const config: OrbitWorldConfig = { ...ORBIT_BASE_PACK, ...proposal.patch };
  const radius = Math.hypot(...config.initialPosition);
  const speed = Math.hypot(...config.initialVelocity);
  if (radius < config.minRadius || radius > config.maxRadius) throw new Error("ORBIT_RADIUS_OUT_OF_DOMAIN");
  if (speed <= 0.05 || speed > 4) throw new Error("ORBIT_SPEED_OUT_OF_DOMAIN");
  return freezeLaunch({
    adapterId: proposal.adapterId,
    basePackId: proposal.basePackId,
    sourceNodeIds: [...proposal.sourceNodeIds],
    rationale: proposal.rationale,
    config,
  });
}

export interface PressureMeasurement {
  readonly ambientPressurePa: number;
  readonly internalPressurePa: number;
  readonly fixedVolumeGasPressurePa: number;
  readonly drivingPressurePa: number;
  readonly equilibriumVolumeL: number;
  readonly volumeChangePct: number;
  readonly direction: "compressed" | "expanded" | "unchanged";
  readonly scope: string;
}

export function measurePressureWorld(config: PressureWorldConfig): PressureMeasurement {
  if (!config.sealed) {
    return Object.freeze({
      ambientPressurePa: config.ambientPressurePa,
      internalPressurePa: config.ambientPressurePa,
      fixedVolumeGasPressurePa: config.ambientPressurePa,
      drivingPressurePa: 0,
      equilibriumVolumeL: config.startingVolumeL,
      volumeChangePct: 0,
      direction: "unchanged",
      scope: "Idealized flexible open bottle; pressure equalizes with the surrounding air.",
    });
  }
  const equilibriumVolumeL = config.startingVolumeL
    * (config.sealPressurePa / config.ambientPressurePa)
    * (config.gasTemperatureK / config.sealingTemperatureK);
  const volumeChangePct = ((equilibriumVolumeL / config.startingVolumeL) - 1) * 100;
  const direction = Math.abs(volumeChangePct) < 0.05
    ? "unchanged"
    : volumeChangePct < 0 ? "compressed" : "expanded";
  return Object.freeze({
    ambientPressurePa: config.ambientPressurePa,
    internalPressurePa: config.ambientPressurePa,
    fixedVolumeGasPressurePa: config.sealPressurePa * (config.gasTemperatureK / config.sealingTemperatureK),
    drivingPressurePa: config.ambientPressurePa
      - config.sealPressurePa * (config.gasTemperatureK / config.sealingTemperatureK),
    equilibriumVolumeL,
    volumeChangePct,
    direction,
    scope: "Ideal gas, flexible bottle, fixed gas amount, equilibrium pressure, and uniform temperature.",
  });
}
