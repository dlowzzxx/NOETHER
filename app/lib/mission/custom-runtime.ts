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
  MissionState,
} from "./physics.ts";
import { CUSTOM_MISSION_LIMITS } from "./custom-session.ts";
import type { CustomMissionPlan } from "./custom-session.ts";

export type CustomPreviewBranchId = "minus" | "nominal" | "plus";

export type CustomMissionStatus =
  | "RUNNING"
  | "EARTH_RADIUS_CROSSING"
  | "MOON_RADIUS_CROSSING"
  | "RETURN_300_KM_AFTER_FLYBY"
  | "OUTBOUND_BOUNDARY_REACHED"
  | "HORIZON_REACHED";

export type CustomMissionEventId =
  | "INITIAL_STATE"
  | "PROGRADE_BURN"
  | "LUNAR_MARKER_ENTRY"
  | "LUNAR_FLYBY"
  | "EARTH_RADIUS_CROSSING"
  | "MOON_RADIUS_CROSSING"
  | "RETURN_300_KM_AFTER_FLYBY"
  | "OUTBOUND_BOUNDARY_REACHED"
  | "HORIZON_REACHED";

export type CustomMissionTrailPointKind =
  | "INITIAL"
  | "SAMPLE"
  | "BURN"
  | "EVENT"
  | "TERMINAL";

export interface CustomMissionEvent {
  readonly id: CustomMissionEventId;
  readonly elapsedSeconds: number;
  readonly xM: number;
  readonly yM: number;
}

export interface CustomMissionTrailPoint {
  readonly kind: CustomMissionTrailPointKind;
  readonly elapsedSeconds: number;
  readonly xM: number;
  readonly yM: number;
  readonly eventId?: CustomMissionEventId;
}

export interface CustomMissionRuntime {
  readonly plan: CustomMissionPlan;
  readonly previewBranchId: CustomPreviewBranchId;
  readonly previewOffsetMps: -5 | 0 | 5;
  readonly commandedDeltaVMps: number;
  readonly deliveredDeltaVMps: number;
  readonly state: MissionState;
  readonly previousState: MissionState;
  readonly pendingModelSeconds: number;
  readonly status: CustomMissionStatus;
  readonly burnApplied: boolean;
  readonly events: readonly CustomMissionEvent[];
  readonly trail: readonly CustomMissionTrailPoint[];
  readonly nextTrailSampleSeconds: number;
  readonly closestMoonCenterDistanceM: number;
  readonly maximumEarthRangeM: number;
  readonly enteredLunarMarker: boolean;
  readonly passedLunarFlyby: boolean;
  readonly previousMoonRelativeRadialDot: number;
  readonly steps: number;
}

export interface AdvanceCustomMissionResult {
  readonly runtime: CustomMissionRuntime;
  readonly consumedSteps: number;
  readonly caughtUp: boolean;
}

export interface CustomMissionPreviewBranch {
  readonly id: CustomPreviewBranchId;
  readonly offsetMps: -5 | 0 | 5;
  readonly runtime: CustomMissionRuntime;
}

export interface CustomMissionPreview {
  readonly plan: CustomMissionPlan;
  readonly branches: Readonly<{
    minus: CustomMissionPreviewBranch;
    nominal: CustomMissionPreviewBranch;
    plus: CustomMissionPreviewBranch;
  }>;
}

export const CUSTOM_MISSION_RUNTIME_LIMITS = Object.freeze({
  horizonSeconds: 12 * 86_400,
  returnMarkerAltitudeM: 300_000,
  outboundBoundaryM: MISSION_CONSTANTS.earthMoonDistanceM * 2.5,
});

export const CUSTOM_PREVIEW_OFFSETS = Object.freeze({
  minus: -5 as const,
  nominal: 0 as const,
  plus: 5 as const,
});

const EPSILON_SECONDS = 1e-9;
const TRAIL_SAMPLE_INTERVAL_SECONDS = 300;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseCustomMissionPlan(value: unknown): CustomMissionPlan {
  if (!isRecord(value)) {
    throw new TypeError("CUSTOM_PLAN_MUST_BE_AN_OBJECT");
  }
  const keys = Object.keys(value).sort();
  if (
    keys.length !== 2
    || keys[0] !== "burnDeltaVMps"
    || keys[1] !== "ignitionDelayMinutes"
  ) {
    throw new TypeError("CUSTOM_PLAN_FIELDS_INVALID");
  }

  const ignitionDelayMinutes = value.ignitionDelayMinutes;
  if (
    typeof ignitionDelayMinutes !== "number"
    || !Number.isFinite(ignitionDelayMinutes)
    || !Number.isInteger(ignitionDelayMinutes)
  ) {
    throw new RangeError("IGNITION_DELAY_MINUTES_MUST_BE_A_FINITE_INTEGER");
  }
  if (
    ignitionDelayMinutes < CUSTOM_MISSION_LIMITS.ignitionDelayMinutes.minimum
    || ignitionDelayMinutes > CUSTOM_MISSION_LIMITS.ignitionDelayMinutes.maximum
  ) {
    throw new RangeError("IGNITION_DELAY_MINUTES_OUT_OF_RANGE");
  }

  const burnDeltaVMps = value.burnDeltaVMps;
  if (
    typeof burnDeltaVMps !== "number"
    || !Number.isFinite(burnDeltaVMps)
    || !Number.isInteger(burnDeltaVMps)
  ) {
    throw new RangeError("BURN_DELTA_V_MPS_MUST_BE_A_FINITE_INTEGER");
  }
  if (
    burnDeltaVMps < CUSTOM_MISSION_LIMITS.burnDeltaVMps.minimum
    || burnDeltaVMps > CUSTOM_MISSION_LIMITS.burnDeltaVMps.maximum
  ) {
    throw new RangeError("BURN_DELTA_V_MPS_OUT_OF_RANGE");
  }

  return Object.freeze({ ignitionDelayMinutes, burnDeltaVMps });
}

function ignitionSeconds(runtime: CustomMissionRuntime): number {
  return runtime.plan.ignitionDelayMinutes * 60;
}

function moonRelativeRadialDot(state: MissionState): number {
  const rx = state.spacecraft.x - state.moon.x;
  const ry = state.spacecraft.y - state.moon.y;
  const vx = state.spacecraft.vx - state.moon.vx;
  const vy = state.spacecraft.vy - state.moon.vy;
  return (rx * vx) + (ry * vy);
}

function hasEvent(runtime: CustomMissionRuntime, id: CustomMissionEventId): boolean {
  return runtime.events.some((event) => event.id === id);
}

function trailKindForEvent(id: CustomMissionEventId): CustomMissionTrailPointKind {
  if (id === "INITIAL_STATE") return "INITIAL";
  if (id === "PROGRADE_BURN") return "BURN";
  if (
    id === "LUNAR_MARKER_ENTRY"
    || id === "LUNAR_FLYBY"
  ) {
    return "EVENT";
  }
  return "TERMINAL";
}

function appendEvent(
  runtime: CustomMissionRuntime,
  id: CustomMissionEventId,
): CustomMissionRuntime {
  if (hasEvent(runtime, id)) return runtime;
  const event = Object.freeze({
    id,
    elapsedSeconds: runtime.state.elapsedSeconds,
    xM: runtime.state.spacecraft.x,
    yM: runtime.state.spacecraft.y,
  });
  const trailPoint = Object.freeze({
    kind: trailKindForEvent(id),
    elapsedSeconds: event.elapsedSeconds,
    xM: event.xM,
    yM: event.yM,
    eventId: id,
  });
  return {
    ...runtime,
    events: Object.freeze([...runtime.events, event]),
    trail: Object.freeze([...runtime.trail, trailPoint]),
  };
}

function settleBurn(runtime: CustomMissionRuntime): CustomMissionRuntime {
  if (
    runtime.status !== "RUNNING"
    || runtime.burnApplied
    || runtime.state.elapsedSeconds + EPSILON_SECONDS < ignitionSeconds(runtime)
  ) {
    return runtime;
  }
  const state: MissionState = {
    ...runtime.state,
    spacecraft: applyProgradeImpulse(
      runtime.state.spacecraft,
      runtime.commandedDeltaVMps,
    ),
  };
  return appendEvent({
    ...runtime,
    state,
    previousState: state,
    burnApplied: true,
    deliveredDeltaVMps: runtime.commandedDeltaVMps,
  }, "PROGRADE_BURN");
}

function appendRegularTrailSample(runtime: CustomMissionRuntime): CustomMissionRuntime {
  if (runtime.state.elapsedSeconds + EPSILON_SECONDS < runtime.nextTrailSampleSeconds) {
    return runtime;
  }
  let nextTrailSampleSeconds = runtime.nextTrailSampleSeconds;
  while (nextTrailSampleSeconds <= runtime.state.elapsedSeconds + EPSILON_SECONDS) {
    nextTrailSampleSeconds += TRAIL_SAMPLE_INTERVAL_SECONDS;
  }
  const last = runtime.trail.at(-1);
  if (last?.elapsedSeconds === runtime.state.elapsedSeconds) {
    return { ...runtime, nextTrailSampleSeconds };
  }
  return {
    ...runtime,
    nextTrailSampleSeconds,
    trail: Object.freeze([...runtime.trail, Object.freeze({
      kind: "SAMPLE" as const,
      elapsedSeconds: runtime.state.elapsedSeconds,
      xM: runtime.state.spacecraft.x,
      yM: runtime.state.spacecraft.y,
    })]),
  };
}

function withTerminalStatus(
  runtime: CustomMissionRuntime,
  status: Exclude<CustomMissionStatus, "RUNNING">,
  eventId: Exclude<
    CustomMissionEventId,
    "INITIAL_STATE" | "PROGRADE_BURN" | "LUNAR_MARKER_ENTRY" | "LUNAR_FLYBY"
  >,
): CustomMissionRuntime {
  return appendEvent({ ...runtime, status, pendingModelSeconds: 0 }, eventId);
}

function classifyPostStep(
  runtime: CustomMissionRuntime,
  collision: CollisionStatus,
): CustomMissionRuntime {
  const moonDistanceM = distanceBetween(runtime.state.spacecraft, runtime.state.moon);
  const earthRangeM = radiusFromEarth(runtime.state.spacecraft);
  const earthAltitudeM = earthRangeM - MISSION_CONSTANTS.earthRadiusM;
  const relativeRadialDot = moonRelativeRadialDot(runtime.state);
  const enteredLunarMarker = (
    runtime.enteredLunarMarker
    || moonDistanceM <= MISSION_CONSTANTS.moonSphereOfInfluenceM
  );
  let next: CustomMissionRuntime = {
    ...runtime,
    closestMoonCenterDistanceM: Math.min(
      runtime.closestMoonCenterDistanceM,
      moonDistanceM,
    ),
    maximumEarthRangeM: Math.max(runtime.maximumEarthRangeM, earthRangeM),
    enteredLunarMarker,
    previousMoonRelativeRadialDot: relativeRadialDot,
  };

  if (collision === "CRASH_EARTH") {
    return withTerminalStatus(
      next,
      "EARTH_RADIUS_CROSSING",
      "EARTH_RADIUS_CROSSING",
    );
  }
  if (collision === "CRASH_MOON") {
    return withTerminalStatus(
      next,
      "MOON_RADIUS_CROSSING",
      "MOON_RADIUS_CROSSING",
    );
  }

  if (enteredLunarMarker && !hasEvent(next, "LUNAR_MARKER_ENTRY")) {
    next = appendEvent(next, "LUNAR_MARKER_ENTRY");
  }
  if (
    enteredLunarMarker
    && !next.passedLunarFlyby
    && runtime.previousMoonRelativeRadialDot < 0
    && relativeRadialDot >= 0
  ) {
    next = appendEvent({ ...next, passedLunarFlyby: true }, "LUNAR_FLYBY");
  }
  if (
    next.passedLunarFlyby
    && earthAltitudeM <= CUSTOM_MISSION_RUNTIME_LIMITS.returnMarkerAltitudeM
  ) {
    return withTerminalStatus(
      next,
      "RETURN_300_KM_AFTER_FLYBY",
      "RETURN_300_KM_AFTER_FLYBY",
    );
  }

  const radialVelocityDot = (
    (next.state.spacecraft.x * next.state.spacecraft.vx)
    + (next.state.spacecraft.y * next.state.spacecraft.vy)
  );
  if (
    earthRangeM >= CUSTOM_MISSION_RUNTIME_LIMITS.outboundBoundaryM
    && earthRelativeSpecificEnergy(next.state.spacecraft) > 0
    && radialVelocityDot > 0
  ) {
    return withTerminalStatus(
      next,
      "OUTBOUND_BOUNDARY_REACHED",
      "OUTBOUND_BOUNDARY_REACHED",
    );
  }
  if (
    next.state.elapsedSeconds + EPSILON_SECONDS
      >= CUSTOM_MISSION_RUNTIME_LIMITS.horizonSeconds
  ) {
    return withTerminalStatus(next, "HORIZON_REACHED", "HORIZON_REACHED");
  }
  return next;
}

function propagateOneStep(
  runtime: CustomMissionRuntime,
  dtSeconds: number,
): CustomMissionRuntime {
  const previousState = runtime.state;
  const propagated = stepVelocityVerlet(runtime.state, dtSeconds);
  let next: CustomMissionRuntime = {
    ...runtime,
    previousState,
    state: propagated.state,
    steps: runtime.steps + 1,
  };
  next = appendRegularTrailSample(next);
  return classifyPostStep(next, propagated.status);
}

function nextScheduledBoundarySeconds(runtime: CustomMissionRuntime): number {
  const candidates = [CUSTOM_MISSION_RUNTIME_LIMITS.horizonSeconds];
  if (!runtime.burnApplied) candidates.push(ignitionSeconds(runtime));
  return Math.min(...candidates.filter((candidate) => (
    candidate > runtime.state.elapsedSeconds + EPSILON_SECONDS
  )));
}

export function nextCustomPhysicsStepSeconds(runtime: CustomMissionRuntime): number {
  if (runtime.status !== "RUNNING") return 0;
  const scheduledBoundary = nextScheduledBoundarySeconds(runtime);
  return Math.min(
    adaptiveTimestep(runtime.state),
    scheduledBoundary - runtime.state.elapsedSeconds,
  );
}

function createRuntimeForPreviewOffset(
  planValue: unknown,
  previewBranchId: CustomPreviewBranchId,
  previewOffsetMps: -5 | 0 | 5,
): CustomMissionRuntime {
  const plan = parseCustomMissionPlan(planValue);
  const state = createMissionState({
    perigeeAltitudeM: 400_000,
    apogeeAltitudeM: 400_000,
    moonAngleRad: 0,
  });
  let runtime: CustomMissionRuntime = {
    plan,
    previewBranchId,
    previewOffsetMps,
    commandedDeltaVMps: plan.burnDeltaVMps + previewOffsetMps,
    deliveredDeltaVMps: 0,
    state,
    previousState: state,
    pendingModelSeconds: 0,
    status: "RUNNING",
    burnApplied: false,
    events: Object.freeze([]),
    trail: Object.freeze([]),
    nextTrailSampleSeconds: TRAIL_SAMPLE_INTERVAL_SECONDS,
    closestMoonCenterDistanceM: distanceBetween(state.spacecraft, state.moon),
    maximumEarthRangeM: radiusFromEarth(state.spacecraft),
    enteredLunarMarker: false,
    passedLunarFlyby: false,
    previousMoonRelativeRadialDot: moonRelativeRadialDot(state),
    steps: 0,
  };
  runtime = appendEvent(runtime, "INITIAL_STATE");
  return settleBurn(runtime);
}

export function createCustomMissionRuntime(
  planValue: CustomMissionPlan,
): CustomMissionRuntime {
  return createRuntimeForPreviewOffset(planValue, "nominal", 0);
}

export function advanceCustomMission(
  runtime: CustomMissionRuntime,
  addedModelSeconds: number,
  maxSteps = Number.POSITIVE_INFINITY,
): AdvanceCustomMissionResult {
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

  let next = settleBurn({
    ...runtime,
    pendingModelSeconds: runtime.pendingModelSeconds + addedModelSeconds,
  });
  let consumedSteps = 0;
  while (next.status === "RUNNING" && consumedSteps < maxSteps) {
    next = settleBurn(next);
    const stepSeconds = nextCustomPhysicsStepSeconds(next);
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
  next = settleBurn(next);
  const caughtUp = next.status !== "RUNNING" || (
    next.pendingModelSeconds + EPSILON_SECONDS
      < nextCustomPhysicsStepSeconds(next)
  );
  return { runtime: next, consumedSteps, caughtUp };
}

export function stepCustomMission(runtime: CustomMissionRuntime): CustomMissionRuntime {
  if (runtime.status !== "RUNNING") return runtime;
  const settled = settleBurn({ ...runtime, pendingModelSeconds: 0 });
  const stepSeconds = nextCustomPhysicsStepSeconds(settled);
  if (stepSeconds <= 0) return settled;
  return settleBurn(propagateOneStep(settled, stepSeconds));
}

function simulatePreviewBranch(
  plan: CustomMissionPlan,
  id: CustomPreviewBranchId,
  offsetMps: -5 | 0 | 5,
): CustomMissionPreviewBranch {
  const initial = createRuntimeForPreviewOffset(plan, id, offsetMps);
  const runtime = advanceCustomMission(
    initial,
    CUSTOM_MISSION_RUNTIME_LIMITS.horizonSeconds,
  ).runtime;
  return Object.freeze({ id, offsetMps, runtime });
}

export function simulateCustomMissionPreview(
  planValue: CustomMissionPlan,
): CustomMissionPreview {
  const plan = parseCustomMissionPlan(planValue);
  const branches = Object.freeze({
    minus: simulatePreviewBranch(plan, "minus", CUSTOM_PREVIEW_OFFSETS.minus),
    nominal: simulatePreviewBranch(plan, "nominal", CUSTOM_PREVIEW_OFFSETS.nominal),
    plus: simulatePreviewBranch(plan, "plus", CUSTOM_PREVIEW_OFFSETS.plus),
  });
  return Object.freeze({ plan, branches });
}
