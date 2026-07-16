import type { GuidedMissionRuntime } from "./live-runtime.ts";
import {
  MISSION_CONSTANTS,
  distanceBetween,
  earthRelativeSpecificEnergy,
  radiusFromEarth,
} from "./physics.ts";
import type { MissionState, Vector2 } from "./physics.ts";

export interface MissionAccelerationTelemetry {
  readonly earth: Vector2;
  readonly moon: Vector2;
  readonly total: Vector2;
  readonly earthMagnitudeMps2: number;
  readonly moonMagnitudeMps2: number;
  readonly totalMagnitudeMps2: number;
}

export interface MissionTelemetry {
  readonly elapsedSeconds: number;
  readonly speedMps: number;
  readonly earthRangeM: number;
  readonly earthAltitudeM: number;
  readonly moonRangeM: number;
  readonly moonAltitudeM: number;
  readonly closestMoonAltitudeM: number;
  readonly maximumEarthRangeM: number;
  readonly earthSpecificEnergyJkg: number;
  readonly acceleration: MissionAccelerationTelemetry;
  readonly selectedTliDeltaVMps: number;
  readonly deliveredTliDeltaVMps: number;
}

export interface MissionSemanticSnapshot {
  readonly phase: string;
  readonly runStatus: string;
  readonly modelTime: string;
  readonly spacecraftSpeed: string;
  readonly earthAltitude: string;
  readonly lunarAltitude: string;
  readonly closestLunarAltitude: string;
  readonly burn: string;
  readonly scope: string;
}

function attractionVector(
  point: Vector2,
  attractor: Vector2,
  massKg: number,
): Vector2 {
  const dx = attractor.x - point.x;
  const dy = attractor.y - point.y;
  const radiusSquared = (dx * dx) + (dy * dy);
  if (radiusSquared <= 0) return { x: 0, y: 0 };
  const radius = Math.sqrt(radiusSquared);
  const magnitude = (
    MISSION_CONSTANTS.gravitationalConstant * massKg
  ) / radiusSquared;
  return {
    x: (dx / radius) * magnitude,
    y: (dy / radius) * magnitude,
  };
}

export function missionAccelerationTelemetry(
  state: MissionState,
): MissionAccelerationTelemetry {
  const earth = attractionVector(
    state.spacecraft,
    { x: 0, y: 0 },
    MISSION_CONSTANTS.earthMassKg,
  );
  const moon = attractionVector(
    state.spacecraft,
    state.moon,
    MISSION_CONSTANTS.moonMassKg,
  );
  const total = { x: earth.x + moon.x, y: earth.y + moon.y };
  return {
    earth,
    moon,
    total,
    earthMagnitudeMps2: Math.hypot(earth.x, earth.y),
    moonMagnitudeMps2: Math.hypot(moon.x, moon.y),
    totalMagnitudeMps2: Math.hypot(total.x, total.y),
  };
}

export function deriveMissionTelemetry(
  runtime: GuidedMissionRuntime,
  displayState: MissionState = runtime.state,
): MissionTelemetry {
  const earthRangeM = radiusFromEarth(displayState.spacecraft);
  const moonRangeM = distanceBetween(displayState.spacecraft, displayState.moon);
  return {
    elapsedSeconds: displayState.elapsedSeconds,
    speedMps: Math.hypot(displayState.spacecraft.vx, displayState.spacecraft.vy),
    earthRangeM,
    earthAltitudeM: earthRangeM - MISSION_CONSTANTS.earthRadiusM,
    moonRangeM,
    moonAltitudeM: moonRangeM - MISSION_CONSTANTS.moonRadiusM,
    closestMoonAltitudeM:
      runtime.closestMoonCenterDistanceM - MISSION_CONSTANTS.moonRadiusM,
    maximumEarthRangeM: runtime.maximumEarthRangeM,
    earthSpecificEnergyJkg: earthRelativeSpecificEnergy(displayState.spacecraft),
    acceleration: missionAccelerationTelemetry(displayState),
    selectedTliDeltaVMps: runtime.selectedTliDeltaVMps,
    deliveredTliDeltaVMps: runtime.deliveredTliDeltaVMps,
  };
}

export function formatMissionClock(elapsedSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(elapsedSeconds));
  const days = Math.floor(safeSeconds / 86_400);
  const hours = Math.floor((safeSeconds % 86_400) / 3_600);
  const minutes = Math.floor((safeSeconds % 3_600) / 60);
  const seconds = safeSeconds % 60;
  const clock = [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
  return days > 0 ? `T+${days}d ${clock}` : `T+${clock}`;
}

export function formatMissionDistance(distanceM: number): string {
  if (!Number.isFinite(distanceM)) return "Not reached";
  const kilometers = distanceM / 1_000;
  if (Math.abs(kilometers) >= 10_000) {
    return `${Math.round(kilometers).toLocaleString("en-US")} km`;
  }
  return `${kilometers.toLocaleString("en-US", {
    maximumFractionDigits: Math.abs(kilometers) < 100 ? 1 : 0,
  })} km`;
}

export function missionSemanticSnapshot(
  runtime: GuidedMissionRuntime,
  phaseTitle: string,
  displayState: MissionState = runtime.state,
): MissionSemanticSnapshot {
  const telemetry = deriveMissionTelemetry(runtime, displayState);
  return {
    phase: phaseTitle,
    runStatus: runtime.status.replaceAll("_", " ").toLowerCase(),
    modelTime: formatMissionClock(telemetry.elapsedSeconds),
    spacecraftSpeed: `${(telemetry.speedMps / 1_000).toFixed(2)} km/s`,
    earthAltitude: formatMissionDistance(telemetry.earthAltitudeM),
    lunarAltitude: formatMissionDistance(telemetry.moonAltitudeM),
    closestLunarAltitude: formatMissionDistance(telemetry.closestMoonAltitudeM),
    burn: `${runtime.branchId} branch, ${runtime.selectedTliDeltaVMps} m/s moon-transfer burn (TLI)`,
    scope:
      "Planar educational Earth–Moon point-mass model. Atmosphere, attitude, reentry, and splashdown are not simulated.",
  };
}
