export const MISSION_CONSTANTS = Object.freeze({
  gravitationalConstant: 6.67430e-11,
  earthMassKg: 5.972e24,
  earthRadiusM: 6_371_000,
  moonMassKg: 7.342e22,
  moonRadiusM: 1_737_400,
  earthMoonDistanceM: 384_400_000,
  moonSphereOfInfluenceM: 66_183_000,
});

export type CollisionStatus = "OK" | "CRASH_EARTH" | "CRASH_MOON";

export interface Vector2 {
  readonly x: number;
  readonly y: number;
}

export interface KinematicState extends Vector2 {
  readonly vx: number;
  readonly vy: number;
}

export interface MissionState {
  readonly elapsedSeconds: number;
  readonly moon: KinematicState;
  readonly spacecraft: KinematicState;
}

export interface MissionInitialConditions {
  readonly perigeeAltitudeM?: number;
  readonly apogeeAltitudeM?: number;
  readonly moonAngleRad?: number;
}

export interface PropagationResult {
  readonly state: MissionState;
  readonly status: CollisionStatus;
  readonly steps: number;
}

interface Attractor extends Vector2 {
  readonly massKg: number;
}

const {
  gravitationalConstant: G,
  earthMassKg: EARTH_MASS,
  earthRadiusM: EARTH_RADIUS,
  moonMassKg: MOON_MASS,
  moonRadiusM: MOON_RADIUS,
  earthMoonDistanceM: EARTH_MOON_DISTANCE,
  moonSphereOfInfluenceM: MOON_SOI,
} = MISSION_CONSTANTS;

const EARTH_ATTRACTOR: Attractor = Object.freeze({ x: 0, y: 0, massKg: EARTH_MASS });

function assertFinite(label: string, value: number): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label}_MUST_BE_FINITE`);
  }
}

function assertPositive(label: string, value: number): void {
  assertFinite(label, value);
  if (value <= 0) {
    throw new RangeError(`${label}_MUST_BE_POSITIVE`);
  }
}

function assertKinematicState(label: string, state: KinematicState): void {
  assertFinite(`${label}_X`, state.x);
  assertFinite(`${label}_Y`, state.y);
  assertFinite(`${label}_VX`, state.vx);
  assertFinite(`${label}_VY`, state.vy);
}

export function earthGravitationalParameter(): number {
  return G * EARTH_MASS;
}

export function circularOrbitSpeed(radiusM: number): number {
  assertPositive("ORBIT_RADIUS", radiusM);
  return Math.sqrt(earthGravitationalParameter() / radiusM);
}

export function keplerianPeriod(radiusM: number): number {
  assertPositive("ORBIT_RADIUS", radiusM);
  return 2 * Math.PI * Math.sqrt((radiusM ** 3) / earthGravitationalParameter());
}

export function createMoonState(angleRad = 0): KinematicState {
  assertFinite("MOON_ANGLE", angleRad);
  const orbitalSpeed = circularOrbitSpeed(EARTH_MOON_DISTANCE);
  return {
    x: EARTH_MOON_DISTANCE * Math.cos(angleRad),
    y: EARTH_MOON_DISTANCE * Math.sin(angleRad),
    vx: -orbitalSpeed * Math.sin(angleRad),
    vy: orbitalSpeed * Math.cos(angleRad),
  };
}

export function createSpacecraftState(
  perigeeAltitudeM = 400_000,
  apogeeAltitudeM = perigeeAltitudeM,
): KinematicState {
  assertFinite("PERIGEE_ALTITUDE", perigeeAltitudeM);
  assertFinite("APOGEE_ALTITUDE", apogeeAltitudeM);
  const perigeeRadiusM = EARTH_RADIUS + perigeeAltitudeM;
  const apogeeRadiusM = EARTH_RADIUS + apogeeAltitudeM;
  assertPositive("PERIGEE_RADIUS", perigeeRadiusM);
  assertPositive("APOGEE_RADIUS", apogeeRadiusM);
  if (apogeeRadiusM < perigeeRadiusM) {
    throw new RangeError("APOGEE_BELOW_PERIGEE");
  }
  const semiMajorAxisM = (perigeeRadiusM + apogeeRadiusM) / 2;
  const speedMps = Math.sqrt(
    earthGravitationalParameter() * ((2 / perigeeRadiusM) - (1 / semiMajorAxisM)),
  );
  return { x: 0, y: -perigeeRadiusM, vx: speedMps, vy: 0 };
}

export function createMissionState(
  conditions: MissionInitialConditions = {},
): MissionState {
  const perigeeAltitudeM = conditions.perigeeAltitudeM ?? 400_000;
  return {
    elapsedSeconds: 0,
    moon: createMoonState(conditions.moonAngleRad ?? 0),
    spacecraft: createSpacecraftState(
      perigeeAltitudeM,
      conditions.apogeeAltitudeM ?? perigeeAltitudeM,
    ),
  };
}

export function radiusFromEarth(state: KinematicState): number {
  return Math.hypot(state.x, state.y);
}

export function distanceBetween(a: Vector2, b: Vector2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function earthRelativeSpecificEnergy(spacecraft: KinematicState): number {
  assertKinematicState("SPACECRAFT", spacecraft);
  const radiusM = radiusFromEarth(spacecraft);
  assertPositive("SPACECRAFT_EARTH_DISTANCE", radiusM);
  return 0.5 * ((spacecraft.vx ** 2) + (spacecraft.vy ** 2))
    - (earthGravitationalParameter() / radiusM);
}

export function accelerationAt(point: Vector2, attractors: readonly Attractor[]): Vector2 {
  assertFinite("POINT_X", point.x);
  assertFinite("POINT_Y", point.y);
  let ax = 0;
  let ay = 0;
  for (const attractor of attractors) {
    const dx = attractor.x - point.x;
    const dy = attractor.y - point.y;
    const radiusSquared = (dx * dx) + (dy * dy);
    if (radiusSquared === 0) {
      throw new RangeError("GRAVITY_SINGULARITY");
    }
    const radius = Math.sqrt(radiusSquared);
    const magnitude = (G * attractor.massKg) / radiusSquared;
    ax += (dx / radius) * magnitude;
    ay += (dy / radius) * magnitude;
  }
  return { x: ax, y: ay };
}

export function classifyCollision(state: MissionState): CollisionStatus {
  if (radiusFromEarth(state.spacecraft) <= EARTH_RADIUS) {
    return "CRASH_EARTH";
  }
  if (distanceBetween(state.spacecraft, state.moon) <= MOON_RADIUS) {
    return "CRASH_MOON";
  }
  return "OK";
}

export function adaptiveTimestep(state: MissionState): 10 | 60 | 300 {
  const earthDistanceM = radiusFromEarth(state.spacecraft);
  const moonDistanceM = distanceBetween(state.spacecraft, state.moon);
  const nearestCenterDistanceM = Math.min(earthDistanceM, moonDistanceM);
  if (nearestCenterDistanceM < EARTH_RADIUS * 2) {
    return 10;
  }
  if (nearestCenterDistanceM < MOON_SOI * 0.5) {
    return 60;
  }
  return 300;
}

export function applyProgradeImpulse(
  spacecraft: KinematicState,
  deltaVelocityMps: number,
): KinematicState {
  assertKinematicState("SPACECRAFT", spacecraft);
  assertFinite("DELTA_VELOCITY", deltaVelocityMps);
  const speedMps = Math.hypot(spacecraft.vx, spacecraft.vy);
  assertPositive("SPACECRAFT_SPEED", speedMps);
  return {
    ...spacecraft,
    vx: spacecraft.vx + ((spacecraft.vx / speedMps) * deltaVelocityMps),
    vy: spacecraft.vy + ((spacecraft.vy / speedMps) * deltaVelocityMps),
  };
}

export function stepVelocityVerlet(
  state: MissionState,
  dtSeconds: number,
  thrustAcceleration: Vector2 = { x: 0, y: 0 },
): PropagationResult {
  assertPositive("TIMESTEP", dtSeconds);
  assertFinite("ELAPSED_SECONDS", state.elapsedSeconds);
  assertKinematicState("MOON", state.moon);
  assertKinematicState("SPACECRAFT", state.spacecraft);
  assertFinite("THRUST_X", thrustAcceleration.x);
  assertFinite("THRUST_Y", thrustAcceleration.y);

  const initialStatus = classifyCollision(state);
  if (initialStatus !== "OK") {
    return { state, status: initialStatus, steps: 0 };
  }

  const moonAttractor: Attractor = {
    x: state.moon.x,
    y: state.moon.y,
    massKg: MOON_MASS,
  };
  const moonAcceleration0 = accelerationAt(state.moon, [EARTH_ATTRACTOR]);
  const spacecraftGravity0 = accelerationAt(state.spacecraft, [EARTH_ATTRACTOR, moonAttractor]);
  const spacecraftAcceleration0 = {
    x: spacecraftGravity0.x + thrustAcceleration.x,
    y: spacecraftGravity0.y + thrustAcceleration.y,
  };
  const halfDtSquared = 0.5 * dtSeconds * dtSeconds;

  const moonPosition1 = {
    x: state.moon.x + (state.moon.vx * dtSeconds) + (moonAcceleration0.x * halfDtSquared),
    y: state.moon.y + (state.moon.vy * dtSeconds) + (moonAcceleration0.y * halfDtSquared),
  };
  const spacecraftPosition1 = {
    x: state.spacecraft.x + (state.spacecraft.vx * dtSeconds)
      + (spacecraftAcceleration0.x * halfDtSquared),
    y: state.spacecraft.y + (state.spacecraft.vy * dtSeconds)
      + (spacecraftAcceleration0.y * halfDtSquared),
  };

  const moonAcceleration1 = accelerationAt(moonPosition1, [EARTH_ATTRACTOR]);
  const moonAttractor1: Attractor = { ...moonPosition1, massKg: MOON_MASS };
  const spacecraftGravity1 = accelerationAt(
    spacecraftPosition1,
    [EARTH_ATTRACTOR, moonAttractor1],
  );
  const spacecraftAcceleration1 = {
    x: spacecraftGravity1.x + thrustAcceleration.x,
    y: spacecraftGravity1.y + thrustAcceleration.y,
  };
  const halfDt = 0.5 * dtSeconds;

  const nextState: MissionState = {
    elapsedSeconds: state.elapsedSeconds + dtSeconds,
    moon: {
      ...moonPosition1,
      vx: state.moon.vx + ((moonAcceleration0.x + moonAcceleration1.x) * halfDt),
      vy: state.moon.vy + ((moonAcceleration0.y + moonAcceleration1.y) * halfDt),
    },
    spacecraft: {
      ...spacecraftPosition1,
      vx: state.spacecraft.vx
        + ((spacecraftAcceleration0.x + spacecraftAcceleration1.x) * halfDt),
      vy: state.spacecraft.vy
        + ((spacecraftAcceleration0.y + spacecraftAcceleration1.y) * halfDt),
    },
  };

  return { state: nextState, status: classifyCollision(nextState), steps: 1 };
}

export function propagateForDuration(
  initialState: MissionState,
  durationSeconds: number,
  fixedTimestepSeconds?: number,
): PropagationResult {
  assertFinite("DURATION", durationSeconds);
  if (durationSeconds < 0) {
    throw new RangeError("DURATION_MUST_NOT_BE_NEGATIVE");
  }
  if (fixedTimestepSeconds !== undefined) {
    assertPositive("FIXED_TIMESTEP", fixedTimestepSeconds);
  }
  let state = initialState;
  let status = classifyCollision(state);
  let propagatedSeconds = 0;
  let steps = 0;
  while (propagatedSeconds < durationSeconds && status === "OK") {
    const candidateStep = fixedTimestepSeconds ?? adaptiveTimestep(state);
    const dtSeconds = Math.min(candidateStep, durationSeconds - propagatedSeconds);
    const result = stepVelocityVerlet(state, dtSeconds);
    state = result.state;
    status = result.status;
    propagatedSeconds += dtSeconds;
    steps += result.steps;
  }
  return { state, status, steps };
}
