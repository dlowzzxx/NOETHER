export const CUSTOM_MISSION_LIMITS = Object.freeze({
  ignitionDelayMinutes: Object.freeze({ minimum: 0, maximum: 180 }),
  burnDeltaVMps: Object.freeze({ minimum: 0, maximum: 3_200 }),
});

export const DEFAULT_CUSTOM_MISSION_PLAN = Object.freeze({
  ignitionDelayMinutes: 0,
  burnDeltaVMps: 0,
});

export const CUSTOM_MISSION_PREDICTION_CHOICES = Object.freeze([
  "returns_after_lunar_pass",
  "reaches_moon_no_return",
  "stays_outside_lunar_marker",
  "crosses_body_boundary",
  "unsure",
] as const);

export type CustomMissionPredictionChoice =
  (typeof CUSTOM_MISSION_PREDICTION_CHOICES)[number];

export interface CustomMissionPlan {
  readonly ignitionDelayMinutes: number;
  readonly burnDeltaVMps: number;
}

export interface CustomMissionPrediction {
  readonly choice: CustomMissionPredictionChoice;
  readonly reason: string;
}

export interface CustomMissionCommitmentReceipt {
  readonly receiptId: string;
  readonly attempt: number;
  readonly sealedAtSequence: number;
  readonly plan: CustomMissionPlan;
  readonly prediction: CustomMissionPrediction;
}

export interface CustomMissionPreviewAuthorization {
  readonly previewId: string;
  readonly receiptId: string;
  readonly attempt: number;
  readonly authorizedAtSequence: number;
  readonly plan: CustomMissionPlan;
}

export interface CustomMissionFlightAuthorization {
  readonly flightId: string;
  readonly receiptId: string;
  readonly attempt: number;
  readonly authorizedAtSequence: number;
  readonly plan: CustomMissionPlan;
}

interface SessionCreatedEvent {
  readonly sequence: number;
  readonly type: "SESSION_CREATED";
  readonly attempt: number;
  readonly plan: CustomMissionPlan;
}

interface PlanEditedEvent {
  readonly sequence: number;
  readonly type: "PLAN_EDITED";
  readonly attempt: number;
  readonly plan: CustomMissionPlan;
  readonly invalidatedReceiptId: string | null;
  readonly invalidatedPreviewId: string | null;
}

interface PredictionEditedEvent {
  readonly sequence: number;
  readonly type: "PREDICTION_EDITED";
  readonly attempt: number;
  readonly prediction: CustomMissionPrediction;
  readonly invalidatedReceiptId: string | null;
  readonly invalidatedPreviewId: string | null;
}

interface CommitmentSealedEvent {
  readonly sequence: number;
  readonly type: "COMMITMENT_SEALED";
  readonly attempt: number;
  readonly receipt: CustomMissionCommitmentReceipt;
}

interface PreviewAuthorizedEvent {
  readonly sequence: number;
  readonly type: "PREVIEW_AUTHORIZED";
  readonly attempt: number;
  readonly preview: CustomMissionPreviewAuthorization;
}

interface FlightAuthorizedEvent {
  readonly sequence: number;
  readonly type: "FLIGHT_AUTHORIZED";
  readonly attempt: number;
  readonly flight: CustomMissionFlightAuthorization;
}

interface RetryStartedEvent {
  readonly sequence: number;
  readonly type: "RETRY_STARTED";
  readonly attempt: number;
  readonly previousReceiptId: string;
  readonly changedField: keyof CustomMissionPlan;
  readonly fromValue: number;
  readonly toValue: number;
  readonly plan: CustomMissionPlan;
}

export type CustomMissionSessionEvent =
  | SessionCreatedEvent
  | PlanEditedEvent
  | PredictionEditedEvent
  | CommitmentSealedEvent
  | PreviewAuthorizedEvent
  | FlightAuthorizedEvent
  | RetryStartedEvent;

export interface CustomMissionSession {
  readonly attempt: number;
  readonly draftPlan: CustomMissionPlan;
  readonly draftPrediction: CustomMissionPrediction | null;
  readonly activeReceipt: CustomMissionCommitmentReceipt | null;
  readonly activePreview: CustomMissionPreviewAuthorization | null;
  readonly activeFlight: CustomMissionFlightAuthorization | null;
  readonly events: readonly CustomMissionSessionEvent[];
}

export type CustomMissionSessionCommand =
  | Readonly<{ type: "EDIT_PLAN"; plan: CustomMissionPlan }>
  | Readonly<{ type: "EDIT_PREDICTION"; prediction: CustomMissionPrediction }>
  | Readonly<{ type: "SEAL_COMMITMENT" }>
  | Readonly<{ type: "AUTHORIZE_PREVIEW"; receiptId: string }>
  | Readonly<{ type: "AUTHORIZE_FLIGHT"; receiptId: string }>
  | Readonly<{ type: "RETRY_CHANGE_ONE_THING"; plan: CustomMissionPlan }>;

export interface CustomMissionSessionCapabilities {
  readonly canEdit: boolean;
  readonly canSeal: boolean;
  readonly canPreview: boolean;
  readonly canFly: boolean;
  readonly canRetry: boolean;
}

export class CustomMissionSessionError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.name = "CustomMissionSessionError";
    this.code = code;
  }
}

function fail(code: string): never {
  throw new CustomMissionSessionError(code);
}

function deepFreeze<T>(value: T, seen = new WeakSet<object>()): T {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return value;
  seen.add(value);
  for (const child of Object.values(value)) deepFreeze(child, seen);
  return Object.freeze(value);
}

function detachedFrozen<T>(value: T): T {
  return deepFreeze(structuredClone(value));
}

function validateIntegerControl(
  value: number,
  field: "ignitionDelayMinutes" | "burnDeltaVMps",
): void {
  const label = field === "ignitionDelayMinutes"
    ? "IGNITION_DELAY_MINUTES"
    : "BURN_DELTA_V_MPS";
  if (!Number.isInteger(value)) fail(`${label}_MUST_BE_AN_INTEGER`);
  const limits = CUSTOM_MISSION_LIMITS[field];
  if (value < limits.minimum || value > limits.maximum) {
    fail(`${label}_OUT_OF_RANGE`);
  }
}

function validatedPlan(plan: CustomMissionPlan): CustomMissionPlan {
  if (plan === null || typeof plan !== "object") fail("PLAN_REQUIRED");
  validateIntegerControl(plan.ignitionDelayMinutes, "ignitionDelayMinutes");
  validateIntegerControl(plan.burnDeltaVMps, "burnDeltaVMps");
  return detachedFrozen({
    ignitionDelayMinutes: plan.ignitionDelayMinutes,
    burnDeltaVMps: plan.burnDeltaVMps,
  });
}

function validatedPrediction(
  prediction: CustomMissionPrediction,
): CustomMissionPrediction {
  if (prediction === null || typeof prediction !== "object") {
    fail("PREDICTION_REQUIRED");
  }
  if (!CUSTOM_MISSION_PREDICTION_CHOICES.includes(prediction.choice)) {
    fail("PREDICTION_CHOICE_UNSUPPORTED");
  }
  if (typeof prediction.reason !== "string" || prediction.reason.trim().length === 0) {
    fail("PREDICTION_REASON_REQUIRED");
  }
  if (prediction.reason.length > 500) fail("PREDICTION_REASON_TOO_LONG");
  return detachedFrozen({ choice: prediction.choice, reason: prediction.reason });
}

function nextSequence(session: CustomMissionSession): number {
  return session.events.length + 1;
}

function appendEvent(
  session: Omit<CustomMissionSession, "events"> & {
    readonly events: readonly CustomMissionSessionEvent[];
  },
  event: CustomMissionSessionEvent,
): CustomMissionSession {
  if (event.sequence !== nextSequence(session)) fail("EVENT_SEQUENCE_NOT_CONTIGUOUS");
  return detachedFrozen({
    ...session,
    events: [...session.events, event],
  });
}

function requireOpenAttempt(session: CustomMissionSession): void {
  if (session.activeFlight !== null) {
    fail("FLIGHT_ALREADY_AUTHORIZED_USE_RETRY");
  }
}

function requireMatchingReceipt(
  session: CustomMissionSession,
  receiptId: string,
): CustomMissionCommitmentReceipt {
  if (session.activeReceipt === null) fail("SEALED_COMMITMENT_REQUIRED");
  if (receiptId !== session.activeReceipt.receiptId) {
    fail("RECEIPT_DOES_NOT_MATCH_ACTIVE_COMMITMENT");
  }
  return session.activeReceipt;
}

function invalidatedEvidence(session: CustomMissionSession): Readonly<{
  invalidatedReceiptId: string | null;
  invalidatedPreviewId: string | null;
}> {
  return {
    invalidatedReceiptId: session.activeReceipt?.receiptId ?? null,
    invalidatedPreviewId: session.activePreview?.previewId ?? null,
  };
}

export function createCustomMissionSession(
  initialPlan: CustomMissionPlan = DEFAULT_CUSTOM_MISSION_PLAN,
): CustomMissionSession {
  const plan = validatedPlan(initialPlan);
  const event = detachedFrozen<SessionCreatedEvent>({
    sequence: 1,
    type: "SESSION_CREATED",
    attempt: 1,
    plan,
  });
  return detachedFrozen({
    attempt: 1,
    draftPlan: plan,
    draftPrediction: null,
    activeReceipt: null,
    activePreview: null,
    activeFlight: null,
    events: [event],
  });
}

export function reduceCustomMissionSession(
  session: CustomMissionSession,
  command: CustomMissionSessionCommand,
): CustomMissionSession {
  const sequence = nextSequence(session);

  switch (command.type) {
    case "EDIT_PLAN": {
      requireOpenAttempt(session);
      const plan = validatedPlan(command.plan);
      if (
        plan.ignitionDelayMinutes === session.draftPlan.ignitionDelayMinutes
        && plan.burnDeltaVMps === session.draftPlan.burnDeltaVMps
      ) {
        fail("PLAN_UNCHANGED");
      }
      const invalidated = invalidatedEvidence(session);
      return appendEvent(
        {
          ...session,
          draftPlan: plan,
          draftPrediction: null,
          activeReceipt: null,
          activePreview: null,
          activeFlight: null,
        },
        detachedFrozen<PlanEditedEvent>({
          sequence,
          type: "PLAN_EDITED",
          attempt: session.attempt,
          plan,
          ...invalidated,
        }),
      );
    }

    case "EDIT_PREDICTION": {
      requireOpenAttempt(session);
      const prediction = validatedPrediction(command.prediction);
      const invalidated = invalidatedEvidence(session);
      return appendEvent(
        {
          ...session,
          draftPrediction: prediction,
          activeReceipt: null,
          activePreview: null,
          activeFlight: null,
        },
        detachedFrozen<PredictionEditedEvent>({
          sequence,
          type: "PREDICTION_EDITED",
          attempt: session.attempt,
          prediction,
          ...invalidated,
        }),
      );
    }

    case "SEAL_COMMITMENT": {
      requireOpenAttempt(session);
      if (session.draftPrediction === null) fail("PREDICTION_REQUIRED_BEFORE_SEAL");
      if (session.activeReceipt !== null) fail("COMMITMENT_ALREADY_SEALED");
      const receipt = detachedFrozen<CustomMissionCommitmentReceipt>({
        receiptId: `artemis-commitment-${session.attempt}-${sequence}`,
        attempt: session.attempt,
        sealedAtSequence: sequence,
        plan: session.draftPlan,
        prediction: session.draftPrediction,
      });
      return appendEvent(
        { ...session, activeReceipt: receipt },
        detachedFrozen<CommitmentSealedEvent>({
          sequence,
          type: "COMMITMENT_SEALED",
          attempt: session.attempt,
          receipt,
        }),
      );
    }

    case "AUTHORIZE_PREVIEW": {
      requireOpenAttempt(session);
      const receipt = requireMatchingReceipt(session, command.receiptId);
      if (session.activePreview !== null) fail("PREVIEW_ALREADY_AUTHORIZED");
      const preview = detachedFrozen<CustomMissionPreviewAuthorization>({
        previewId: `artemis-preview-${session.attempt}-${sequence}`,
        receiptId: receipt.receiptId,
        attempt: session.attempt,
        authorizedAtSequence: sequence,
        plan: receipt.plan,
      });
      return appendEvent(
        { ...session, activePreview: preview },
        detachedFrozen<PreviewAuthorizedEvent>({
          sequence,
          type: "PREVIEW_AUTHORIZED",
          attempt: session.attempt,
          preview,
        }),
      );
    }

    case "AUTHORIZE_FLIGHT": {
      requireOpenAttempt(session);
      const receipt = requireMatchingReceipt(session, command.receiptId);
      const flight = detachedFrozen<CustomMissionFlightAuthorization>({
        flightId: `artemis-flight-${session.attempt}-${sequence}`,
        receiptId: receipt.receiptId,
        attempt: session.attempt,
        authorizedAtSequence: sequence,
        plan: receipt.plan,
      });
      return appendEvent(
        { ...session, activeFlight: flight },
        detachedFrozen<FlightAuthorizedEvent>({
          sequence,
          type: "FLIGHT_AUTHORIZED",
          attempt: session.attempt,
          flight,
        }),
      );
    }

    case "RETRY_CHANGE_ONE_THING": {
      if (session.activeFlight === null || session.activeReceipt === null) {
        fail("COMPLETED_FLIGHT_REQUIRED_BEFORE_RETRY");
      }
      const plan = validatedPlan(command.plan);
      const priorPlan = session.activeFlight.plan;
      const changedFields = (Object.keys(priorPlan) as (keyof CustomMissionPlan)[])
        .filter((field) => priorPlan[field] !== plan[field]);
      if (changedFields.length !== 1) fail("RETRY_MUST_CHANGE_EXACTLY_ONE_CONTROL");
      const changedField = changedFields[0];
      const attempt = session.attempt + 1;
      return appendEvent(
        {
          ...session,
          attempt,
          draftPlan: plan,
          draftPrediction: null,
          activeReceipt: null,
          activePreview: null,
          activeFlight: null,
        },
        detachedFrozen<RetryStartedEvent>({
          sequence,
          type: "RETRY_STARTED",
          attempt,
          previousReceiptId: session.activeReceipt.receiptId,
          changedField,
          fromValue: priorPlan[changedField],
          toValue: plan[changedField],
          plan,
        }),
      );
    }
  }
}

export function getCustomMissionSessionCapabilities(
  session: CustomMissionSession,
): CustomMissionSessionCapabilities {
  const attemptOpen = session.activeFlight === null;
  return detachedFrozen({
    canEdit: attemptOpen,
    canSeal: attemptOpen
      && session.draftPrediction !== null
      && session.activeReceipt === null,
    canPreview: attemptOpen
      && session.activeReceipt !== null
      && session.activePreview === null,
    canFly: attemptOpen && session.activeReceipt !== null,
    canRetry: session.activeFlight !== null,
  });
}
