import {
  MISSION_CONSTANTS,
  adaptiveTimestep,
  applyProgradeImpulse,
  createMissionState,
  distanceBetween,
  earthRelativeSpecificEnergy,
  radiusFromEarth,
  stepVelocityVerlet,
} from "./physics.ts";
import type {
  CollisionStatus,
  KinematicState,
  MissionState,
} from "./physics.ts";
import { PRIOR_GOLDEN_PROFILE } from "./profile.ts";

export type GuidedBranchId = "minus" | "nominal" | "plus";

export type GuidedMissionPhase =
  | "PARKING_ORBIT"
  | "PRM_COUNTDOWN"
  | "PRM_BURN"
  | "HIGH_EARTH_COAST"
  | "TLI_COUNTDOWN"
  | "TLI_BURN"
  | "OUTBOUND"
  | "LUNAR_SPHERE_ENTRY"
  | "FLYBY"
  | "TRANS_EARTH"
  | "REENTRY_APPROACH";

export type GuidedMissionStatus =
  | "RUNNING"
  | "REENTRY_APPROACH_REACHED"
  | "IMPACT_EARTH"
  | "IMPACT_MOON"
  | "ESCAPE"
  | "TIMEOUT";

export type MissionRuntimeEventId =
  | "PARKING_ORBIT"
  | "PRM_COUNTDOWN"
  | "PRM_IGNITION"
  | "PRM_COMPLETE"
  | "TLI_COUNTDOWN"
  | "TLI_IGNITION"
  | "TLI_COMPLETE"
  | "LUNAR_SPHERE_ENTRY"
  | "LUNAR_FLYBY"
  | "TRANS_EARTH"
  | "REENTRY_APPROACH"
  | "SCOPED_COMPLETE"
  | "IMPACT_EARTH"
  | "IMPACT_MOON"
  | "ESCAPE"
  | "TIMEOUT";

export interface MissionTrailPoint {
  readonly elapsedSeconds: number;
  readonly xM: number;
  readonly yM: number;
}

export interface MissionRuntimeEvent {
  readonly id: MissionRuntimeEventId;
  readonly elapsedSeconds: number;
  readonly phase: GuidedMissionPhase;
  readonly title: string;
  readonly summary: string;
  readonly xM: number;
  readonly yM: number;
}

export interface GuidedMissionRuntime {
  readonly state: MissionState;
  readonly previousState: MissionState;
  readonly pendingModelSeconds: number;
  readonly phase: GuidedMissionPhase;
  readonly status: GuidedMissionStatus;
  readonly branchId: GuidedBranchId;
  readonly selectedTliDeltaVMps: number;
  readonly deliveredTliDeltaVMps: number;
  readonly events: readonly MissionRuntimeEvent[];
  readonly trail: readonly MissionTrailPoint[];
  readonly nextTrailSampleSeconds: number;
  readonly closestMoonCenterDistanceM: number;
  readonly maximumEarthRangeM: number;
  readonly enteredLunarSphere: boolean;
  readonly passedLunarFlyby: boolean;
  readonly exitedLunarSphere: boolean;
  readonly previousMoonRelativeRadialDot: number;
  readonly steps: number;
}

export interface AdvanceMissionResult {
  readonly runtime: GuidedMissionRuntime;
  readonly consumedSteps: number;
  readonly caughtUp: boolean;
}

export const GUIDED_BRANCHES = Object.freeze({
  minus: Object.freeze({ id: "minus" as const, label: "−5 m/s", tliDeltaVMps: 445 }),
  nominal: Object.freeze({ id: "nominal" as const, label: "Nominal", tliDeltaVMps: 450 }),
  plus: Object.freeze({ id: "plus" as const, label: "+5 m/s", tliDeltaVMps: 455 }),
});

export const GUIDED_MISSION_TIMES = Object.freeze({
  prmCountdownSeconds: PRIOR_GOLDEN_PROFILE.expectedPrmTimeSeconds - 30,
  prmIgnitionSeconds: PRIOR_GOLDEN_PROFILE.expectedPrmTimeSeconds,
  prmCompleteSeconds: PRIOR_GOLDEN_PROFILE.expectedPrmTimeSeconds + 10,
  tliCountdownSeconds: PRIOR_GOLDEN_PROFILE.expectedTliTimeSeconds - 30,
  tliIgnitionSeconds: PRIOR_GOLDEN_PROFILE.expectedTliTimeSeconds,
  tliDurationSeconds: PRIOR_GOLDEN_PROFILE.tliBurnDurationSeconds,
  tliCompleteSeconds:
    PRIOR_GOLDEN_PROFILE.expectedTliTimeSeconds
    + PRIOR_GOLDEN_PROFILE.tliBurnDurationSeconds,
  modelHorizonSeconds:
    PRIOR_GOLDEN_PROFILE.expectedTliTimeSeconds
    + PRIOR_GOLDEN_PROFILE.tliBurnDurationSeconds
    + (12 * 86_400),
});

export const GUIDED_PHASE_ORDER: readonly GuidedMissionPhase[] = Object.freeze([
  "PARKING_ORBIT",
  "PRM_COUNTDOWN",
  "PRM_BURN",
  "HIGH_EARTH_COAST",
  "TLI_COUNTDOWN",
  "TLI_BURN",
  "OUTBOUND",
  "LUNAR_SPHERE_ENTRY",
  "FLYBY",
  "TRANS_EARTH",
  "REENTRY_APPROACH",
]);

export function guidedPhaseOrdinal(phase: GuidedMissionPhase): number {
  return GUIDED_PHASE_ORDER.indexOf(phase) + 1;
}

export const GUIDED_PHASE_COPY: Readonly<Record<GuidedMissionPhase, Readonly<{
  title: string;
  prompt: string;
  why: string;
}>>> = Object.freeze({
  PARKING_ORBIT: Object.freeze({
    title: "Parking orbit",
    prompt: "Follow Orion, move the camera, or speed up model time.",
    why: "Orion begins in the checked-in 185 × 2,222 km educational parking orbit.",
  }),
  PRM_COUNTDOWN: Object.freeze({
    title: "Perigee raise countdown",
    prompt: "Watch the velocity vector at perigee.",
    why: "A forward push at the orbit's low point raises the far side of the orbit in this simplified model.",
  }),
  PRM_BURN: Object.freeze({
    title: "Perigee raise maneuver",
    prompt: "The first modeled impulse is firing now.",
    why: "The perigee raise maneuver (PRM) is represented as a scoped 2,200 m/s forward impulse, not an engine or attitude model.",
  }),
  HIGH_EARTH_COAST: Object.freeze({
    title: "High-Earth coast",
    prompt: "Fit the mission to see the raised orbit.",
    why: "After the impulse, gravity continuously bends the new state through the same equations.",
  }),
  TLI_COUNTDOWN: Object.freeze({
    title: "Moon-transfer burn countdown",
    prompt: "The selected lunar branch is about to diverge.",
    why: "The three branches differ by only five metres per second in the modeled trans-lunar injection (TLI) burn.",
  }),
  TLI_BURN: Object.freeze({
    title: "Trans-lunar injection",
    prompt: "Thrust is being delivered over 350 model seconds.",
    why: "The finite burn is applied on the same deterministic physics schedule at every UI warp.",
  }),
  OUTBOUND: Object.freeze({
    title: "Outbound coast",
    prompt: "Follow Orion or fit Earth and Moon together.",
    why: "The engines are off. The Earth–Moon point-mass model now owns the path.",
  }),
  LUNAR_SPHERE_ENTRY: Object.freeze({
    title: "Lunar encounter",
    prompt: "Compare the Earth and Moon acceleration arrows.",
    why: "The sphere of influence is a useful patched-conic marker, not a hard gravity boundary.",
  }),
  FLYBY: Object.freeze({
    title: "Closest lunar approach",
    prompt: "Orion has stopped approaching the Moon.",
    why: "Closest approach is detected from the sign change of Moon-relative radial motion.",
  }),
  TRANS_EARTH: Object.freeze({
    title: "Trans-Earth coast",
    prompt: "Follow Orion as Earth range begins to fall.",
    why: "No return correction is fabricated; this branch continues under the same scoped model.",
  }),
  REENTRY_APPROACH: Object.freeze({
    title: "Reentry approach reached",
    prompt: "The modeled mission stops at 300 km altitude.",
    why: "Atmosphere, attitude, heating, parachutes, ocean landing, and recovery are outside this model.",
  }),
});

const PRM_DELTA_VELOCITY_MPS = PRIOR_GOLDEN_PROFILE.prmDeltaVelocityMps;
const REENTRY_APPROACH_ALTITUDE_M = 300_000;
const TRAIL_LIMIT = 1_200;
const EPSILON_SECONDS = 1e-9;

function withSpacecraft(
  state: MissionState,
  spacecraft: KinematicState,
): MissionState {
  return { ...state, spacecraft };
}

function moonRelativeRadialDot(state: MissionState): number {
  const rx = state.spacecraft.x - state.moon.x;
  const ry = state.spacecraft.y - state.moon.y;
  const vx = state.spacecraft.vx - state.moon.vx;
  const vy = state.spacecraft.vy - state.moon.vy;
  return (rx * vx) + (ry * vy);
}

function hasEvent(runtime: GuidedMissionRuntime, id: MissionRuntimeEventId): boolean {
  return runtime.events.some((event) => event.id === id);
}

function eventCopy(id: MissionRuntimeEventId): Readonly<{ title: string; summary: string }> {
  switch (id) {
    case "PARKING_ORBIT":
      return { title: "Parking orbit", summary: "The guided educational state is live." };
    case "PRM_COUNTDOWN":
      return { title: "Perigee raise countdown", summary: "Thirty model seconds to the first forward push." };
    case "PRM_IGNITION":
      return { title: "Perigee raise begins", summary: "A 2,200 m/s forward impulse is applied once." };
    case "PRM_COMPLETE":
      return { title: "High-Earth coast", summary: "The raised orbit now evolves without thrust." };
    case "TLI_COUNTDOWN":
      return { title: "Moon-transfer countdown", summary: "Thirty model seconds to the trans-lunar injection burn." };
    case "TLI_IGNITION":
      return { title: "Moon-transfer burn begins", summary: "The selected finite-burn branch begins." };
    case "TLI_COMPLETE":
      return { title: "Engine cutoff", summary: "The spacecraft begins its outbound coast." };
    case "LUNAR_SPHERE_ENTRY":
      return { title: "Lunar encounter", summary: "Orion crossed the model's lunar sphere-of-influence marker." };
    case "LUNAR_FLYBY":
      return { title: "Closest lunar approach", summary: "Moon-relative radial motion changed from approaching to receding." };
    case "TRANS_EARTH":
      return { title: "Trans-Earth coast", summary: "Orion exited the lunar encounter after closest approach." };
    case "REENTRY_APPROACH":
      return { title: "Reentry approach", summary: "Earth altitude reached the scoped 300 km stop boundary." };
    case "SCOPED_COMPLETE":
      return { title: "Model complete", summary: "Atmosphere, reentry, splashdown, and recovery are not simulated." };
    case "IMPACT_EARTH":
      return { title: "Earth radius crossing", summary: "The path crossed the Earth radius before the scoped completion boundary." };
    case "IMPACT_MOON":
      return { title: "Moon radius crossing", summary: "The path crossed the modeled Moon radius." };
    case "ESCAPE":
      return { title: "Outbound escape", summary: "The path crossed the scoped escape boundary with positive Earth-relative energy." };
    case "TIMEOUT":
      return { title: "Model horizon", summary: "No scoped completion occurred within twelve coast days." };
  }
}

function appendEvent(
  runtime: GuidedMissionRuntime,
  id: MissionRuntimeEventId,
  phase = runtime.phase,
): GuidedMissionRuntime {
  if (hasEvent(runtime, id)) return runtime;
  const copy = eventCopy(id);
  return {
    ...runtime,
    events: Object.freeze([
      ...runtime.events,
      Object.freeze({
        id,
        elapsedSeconds: runtime.state.elapsedSeconds,
        phase,
        title: copy.title,
        summary: copy.summary,
        xM: runtime.state.spacecraft.x,
        yM: runtime.state.spacecraft.y,
      }),
    ]),
  };
}

function setPhase(
  runtime: GuidedMissionRuntime,
  phase: GuidedMissionPhase,
  eventId: MissionRuntimeEventId,
): GuidedMissionRuntime {
  return appendEvent({ ...runtime, phase }, eventId, phase);
}

function settleScheduledEvents(runtime: GuidedMissionRuntime): GuidedMissionRuntime {
  if (runtime.status !== "RUNNING") return runtime;
  const elapsed = runtime.state.elapsedSeconds;
  let next = runtime;

  if (
    elapsed + EPSILON_SECONDS >= GUIDED_MISSION_TIMES.prmCountdownSeconds
    && !hasEvent(next, "PRM_COUNTDOWN")
  ) {
    next = setPhase(next, "PRM_COUNTDOWN", "PRM_COUNTDOWN");
  }
  if (
    elapsed + EPSILON_SECONDS >= GUIDED_MISSION_TIMES.prmIgnitionSeconds
    && !hasEvent(next, "PRM_IGNITION")
  ) {
    const state = withSpacecraft(
      next.state,
      applyProgradeImpulse(next.state.spacecraft, PRM_DELTA_VELOCITY_MPS),
    );
    next = setPhase(
      { ...next, state, previousState: state },
      "PRM_BURN",
      "PRM_IGNITION",
    );
  }
  if (
    elapsed + EPSILON_SECONDS >= GUIDED_MISSION_TIMES.prmCompleteSeconds
    && !hasEvent(next, "PRM_COMPLETE")
  ) {
    next = setPhase(next, "HIGH_EARTH_COAST", "PRM_COMPLETE");
  }
  if (
    elapsed + EPSILON_SECONDS >= GUIDED_MISSION_TIMES.tliCountdownSeconds
    && !hasEvent(next, "TLI_COUNTDOWN")
  ) {
    next = setPhase(next, "TLI_COUNTDOWN", "TLI_COUNTDOWN");
  }
  if (
    elapsed + EPSILON_SECONDS >= GUIDED_MISSION_TIMES.tliIgnitionSeconds
    && !hasEvent(next, "TLI_IGNITION")
  ) {
    next = setPhase(next, "TLI_BURN", "TLI_IGNITION");
  }
  if (
    elapsed + EPSILON_SECONDS >= GUIDED_MISSION_TIMES.tliCompleteSeconds
    && !hasEvent(next, "TLI_COMPLETE")
  ) {
    next = setPhase(next, "OUTBOUND", "TLI_COMPLETE");
  }
  return next;
}

function nextScheduledBoundarySeconds(runtime: GuidedMissionRuntime): number {
  const candidates: number[] = [];
  if (!hasEvent(runtime, "PRM_COUNTDOWN")) {
    candidates.push(GUIDED_MISSION_TIMES.prmCountdownSeconds);
  }
  if (!hasEvent(runtime, "PRM_IGNITION")) {
    candidates.push(GUIDED_MISSION_TIMES.prmIgnitionSeconds);
  }
  if (!hasEvent(runtime, "PRM_COMPLETE")) {
    candidates.push(GUIDED_MISSION_TIMES.prmCompleteSeconds);
  }
  if (!hasEvent(runtime, "TLI_COUNTDOWN")) {
    candidates.push(GUIDED_MISSION_TIMES.tliCountdownSeconds);
  }
  if (!hasEvent(runtime, "TLI_IGNITION")) {
    candidates.push(GUIDED_MISSION_TIMES.tliIgnitionSeconds);
  }
  if (!hasEvent(runtime, "TLI_COMPLETE")) {
    candidates.push(GUIDED_MISSION_TIMES.tliCompleteSeconds);
  }
  candidates.push(GUIDED_MISSION_TIMES.modelHorizonSeconds);
  return Math.min(...candidates.filter((candidate) => (
    candidate > runtime.state.elapsedSeconds + EPSILON_SECONDS
  )));
}

export function nextGuidedPhysicsStepSeconds(runtime: GuidedMissionRuntime): number {
  if (runtime.status !== "RUNNING") return 0;
  const scheduledBoundary = nextScheduledBoundarySeconds(runtime);
  const boundaryDelta = scheduledBoundary - runtime.state.elapsedSeconds;
  return Math.min(adaptiveTimestep(runtime.state), boundaryDelta);
}

function propagateState(
  runtime: GuidedMissionRuntime,
  dtSeconds: number,
): Readonly<{ state: MissionState; collision: CollisionStatus; deliveredDeltaVMps: number }> {
  let state = runtime.state;
  let deliveredDeltaVMps = runtime.deliveredTliDeltaVMps;
  if (runtime.phase === "TLI_BURN") {
    const remainingDeltaVMps = Math.max(
      0,
      runtime.selectedTliDeltaVMps - deliveredDeltaVMps,
    );
    const scheduledDeltaVMps = (
      runtime.selectedTliDeltaVMps
      / GUIDED_MISSION_TIMES.tliDurationSeconds
    ) * dtSeconds;
    const stepDeltaVMps = Math.min(remainingDeltaVMps, scheduledDeltaVMps);
    if (stepDeltaVMps > 0) {
      state = withSpacecraft(
        state,
        applyProgradeImpulse(state.spacecraft, stepDeltaVMps),
      );
      deliveredDeltaVMps += stepDeltaVMps;
    }
  }
  const propagated = stepVelocityVerlet(state, dtSeconds);
  return {
    state: propagated.state,
    collision: propagated.status,
    deliveredDeltaVMps,
  };
}

function trailSampleIntervalSeconds(state: MissionState): number {
  const earthRangeM = radiusFromEarth(state.spacecraft);
  const moonRangeM = distanceBetween(state.spacecraft, state.moon);
  return Math.min(earthRangeM, moonRangeM) < MISSION_CONSTANTS.earthRadiusM * 3
    ? 60
    : 900;
}

function appendTrailSamples(runtime: GuidedMissionRuntime): GuidedMissionRuntime {
  if (runtime.state.elapsedSeconds + EPSILON_SECONDS < runtime.nextTrailSampleSeconds) {
    return runtime;
  }
  let nextTrailSampleSeconds = runtime.nextTrailSampleSeconds;
  while (nextTrailSampleSeconds <= runtime.state.elapsedSeconds + EPSILON_SECONDS) {
    nextTrailSampleSeconds += trailSampleIntervalSeconds(runtime.state);
  }
  const point = Object.freeze({
    elapsedSeconds: runtime.state.elapsedSeconds,
    xM: runtime.state.spacecraft.x,
    yM: runtime.state.spacecraft.y,
  });
  const trail = [...runtime.trail, point].slice(-TRAIL_LIMIT);
  return { ...runtime, trail: Object.freeze(trail), nextTrailSampleSeconds };
}

function withTerminalStatus(
  runtime: GuidedMissionRuntime,
  status: Exclude<GuidedMissionStatus, "RUNNING">,
  eventId: Extract<
    MissionRuntimeEventId,
    "IMPACT_EARTH" | "IMPACT_MOON" | "ESCAPE" | "TIMEOUT"
  >,
): GuidedMissionRuntime {
  return appendEvent({ ...runtime, status }, eventId);
}

function classifyPostStep(
  runtime: GuidedMissionRuntime,
  collision: CollisionStatus,
): GuidedMissionRuntime {
  let next = runtime;
  const moonDistanceM = distanceBetween(next.state.spacecraft, next.state.moon);
  const earthRangeM = radiusFromEarth(next.state.spacecraft);
  const earthAltitudeM = earthRangeM - MISSION_CONSTANTS.earthRadiusM;
  const relativeRadialDot = moonRelativeRadialDot(next.state);
  const enteredLunarSphere = (
    next.enteredLunarSphere
    || moonDistanceM <= MISSION_CONSTANTS.moonSphereOfInfluenceM
  );

  next = {
    ...next,
    closestMoonCenterDistanceM: Math.min(
      next.closestMoonCenterDistanceM,
      moonDistanceM,
    ),
    maximumEarthRangeM: Math.max(next.maximumEarthRangeM, earthRangeM),
    enteredLunarSphere,
    previousMoonRelativeRadialDot: relativeRadialDot,
  };

  if (collision === "CRASH_MOON") {
    return withTerminalStatus(next, "IMPACT_MOON", "IMPACT_MOON");
  }
  if (collision === "CRASH_EARTH") {
    return withTerminalStatus(next, "IMPACT_EARTH", "IMPACT_EARTH");
  }

  if (enteredLunarSphere && !hasEvent(next, "LUNAR_SPHERE_ENTRY")) {
    next = setPhase(next, "LUNAR_SPHERE_ENTRY", "LUNAR_SPHERE_ENTRY");
  }
  if (
    enteredLunarSphere
    && !next.passedLunarFlyby
    && runtime.previousMoonRelativeRadialDot < 0
    && relativeRadialDot >= 0
  ) {
    next = setPhase(
      { ...next, passedLunarFlyby: true },
      "FLYBY",
      "LUNAR_FLYBY",
    );
  }
  if (
    next.passedLunarFlyby
    && !next.exitedLunarSphere
    && moonDistanceM > MISSION_CONSTANTS.moonSphereOfInfluenceM
  ) {
    next = setPhase(
      { ...next, exitedLunarSphere: true },
      "TRANS_EARTH",
      "TRANS_EARTH",
    );
  }
  if (
    next.passedLunarFlyby
    && earthAltitudeM <= REENTRY_APPROACH_ALTITUDE_M
  ) {
    next = setPhase(
      { ...next, status: "REENTRY_APPROACH_REACHED" },
      "REENTRY_APPROACH",
      "REENTRY_APPROACH",
    );
    return appendEvent(next, "SCOPED_COMPLETE", "REENTRY_APPROACH");
  }

  const radialVelocityDot = (
    (next.state.spacecraft.x * next.state.spacecraft.vx)
    + (next.state.spacecraft.y * next.state.spacecraft.vy)
  );
  if (
    earthRangeM > MISSION_CONSTANTS.earthMoonDistanceM * 2.5
    && earthRelativeSpecificEnergy(next.state.spacecraft) > 0
    && radialVelocityDot > 0
  ) {
    return withTerminalStatus(next, "ESCAPE", "ESCAPE");
  }
  if (
    next.state.elapsedSeconds + EPSILON_SECONDS
      >= GUIDED_MISSION_TIMES.modelHorizonSeconds
  ) {
    return withTerminalStatus(next, "TIMEOUT", "TIMEOUT");
  }
  return next;
}

function propagateOneStep(
  runtime: GuidedMissionRuntime,
  dtSeconds: number,
): GuidedMissionRuntime {
  const previousState = runtime.state;
  const propagated = propagateState(runtime, dtSeconds);
  let next: GuidedMissionRuntime = {
    ...runtime,
    previousState,
    state: propagated.state,
    deliveredTliDeltaVMps: propagated.deliveredDeltaVMps,
    steps: runtime.steps + 1,
  };
  next = appendTrailSamples(next);
  return classifyPostStep(next, propagated.collision);
}

export function createGuidedMissionRuntime(
  branchId: GuidedBranchId = "nominal",
): GuidedMissionRuntime {
  const state = createMissionState({
    perigeeAltitudeM: 185_000,
    apogeeAltitudeM: 2_222_000,
    moonAngleRad: PRIOR_GOLDEN_PROFILE.moonAngleDegrees * Math.PI / 180,
  });
  const runtime: GuidedMissionRuntime = {
    state,
    previousState: state,
    pendingModelSeconds: 0,
    phase: "PARKING_ORBIT",
    status: "RUNNING",
    branchId,
    selectedTliDeltaVMps: GUIDED_BRANCHES[branchId].tliDeltaVMps,
    deliveredTliDeltaVMps: 0,
    events: Object.freeze([]),
    trail: Object.freeze([Object.freeze({
      elapsedSeconds: 0,
      xM: state.spacecraft.x,
      yM: state.spacecraft.y,
    })]),
    nextTrailSampleSeconds: 60,
    closestMoonCenterDistanceM: distanceBetween(state.spacecraft, state.moon),
    maximumEarthRangeM: radiusFromEarth(state.spacecraft),
    enteredLunarSphere: false,
    passedLunarFlyby: false,
    exitedLunarSphere: false,
    previousMoonRelativeRadialDot: moonRelativeRadialDot(state),
    steps: 0,
  };
  return appendEvent(runtime, "PARKING_ORBIT", "PARKING_ORBIT");
}

export function advanceGuidedMission(
  runtime: GuidedMissionRuntime,
  addedModelSeconds: number,
  maxSteps = Number.POSITIVE_INFINITY,
): AdvanceMissionResult {
  if (!Number.isFinite(addedModelSeconds) || addedModelSeconds < 0) {
    throw new RangeError("MODEL_BUDGET_MUST_BE_FINITE_AND_NONNEGATIVE");
  }
  if (!(maxSteps === Number.POSITIVE_INFINITY || (
    Number.isInteger(maxSteps) && maxSteps > 0
  ))) {
    throw new RangeError("MAX_STEPS_MUST_BE_A_POSITIVE_INTEGER_OR_INFINITY");
  }
  if (runtime.status !== "RUNNING") {
    return { runtime, consumedSteps: 0, caughtUp: true };
  }

  let next = settleScheduledEvents({
    ...runtime,
    pendingModelSeconds: runtime.pendingModelSeconds + addedModelSeconds,
  });
  let consumedSteps = 0;

  while (next.status === "RUNNING" && consumedSteps < maxSteps) {
    next = settleScheduledEvents(next);
    const stepSeconds = nextGuidedPhysicsStepSeconds(next);
    if (
      stepSeconds <= 0
      || next.pendingModelSeconds + EPSILON_SECONDS < stepSeconds
    ) {
      break;
    }
    next = propagateOneStep({
      ...next,
      pendingModelSeconds: Math.max(0, next.pendingModelSeconds - stepSeconds),
    }, stepSeconds);
    consumedSteps += 1;
  }
  next = settleScheduledEvents(next);
  const caughtUp = next.status !== "RUNNING" || (
    next.pendingModelSeconds + EPSILON_SECONDS
      < nextGuidedPhysicsStepSeconds(next)
  );
  return { runtime: next, consumedSteps, caughtUp };
}

export function stepGuidedMission(runtime: GuidedMissionRuntime): GuidedMissionRuntime {
  if (runtime.status !== "RUNNING") return runtime;
  const settled = settleScheduledEvents({ ...runtime, pendingModelSeconds: 0 });
  const stepSeconds = nextGuidedPhysicsStepSeconds(settled);
  if (stepSeconds <= 0) return settled;
  return settleScheduledEvents(propagateOneStep(settled, stepSeconds));
}

function interpolateKinematicState(
  from: KinematicState,
  to: KinematicState,
  amount: number,
): KinematicState {
  return {
    x: from.x + ((to.x - from.x) * amount),
    y: from.y + ((to.y - from.y) * amount),
    vx: from.vx + ((to.vx - from.vx) * amount),
    vy: from.vy + ((to.vy - from.vy) * amount),
  };
}

export function interpolateGuidedMissionState(
  runtime: GuidedMissionRuntime,
): MissionState {
  if (runtime.status !== "RUNNING" || runtime.pendingModelSeconds <= 0) {
    return runtime.state;
  }
  const settled = settleScheduledEvents(runtime);
  const stepSeconds = nextGuidedPhysicsStepSeconds(settled);
  if (stepSeconds <= 0) return settled.state;
  const preview = propagateState(settled, stepSeconds).state;
  const amount = Math.max(0, Math.min(1, settled.pendingModelSeconds / stepSeconds));
  return {
    elapsedSeconds:
      settled.state.elapsedSeconds
      + ((preview.elapsedSeconds - settled.state.elapsedSeconds) * amount),
    moon: interpolateKinematicState(settled.state.moon, preview.moon, amount),
    spacecraft: interpolateKinematicState(
      settled.state.spacecraft,
      preview.spacecraft,
      amount,
    ),
  };
}
