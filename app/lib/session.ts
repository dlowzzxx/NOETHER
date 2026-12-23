/**
 * Client-only lifecycle for the NOETHER Education loop.
 *
 * This module deliberately knows nothing about React, GPT transport, or the
 * deterministic orbit engine. Those layers can only append validated
 * snapshots through commands; they cannot skip a learner-owned gate.
 */

export const CIRCULAR_EXPERIMENT_ID = "kepler-circular-r1-v1" as const;
export const ECCENTRIC_EXPERIMENT_ID =
  "kepler-eccentric-a1-e04-v1" as const;

export type ExperimentId =
  | typeof CIRCULAR_EXPERIMENT_ID
  | typeof ECCENTRIC_EXPERIMENT_ID;

export type SessionAct = "CAPTURE" | "FORK" | "COMMIT" | "BREAK" | "REBUILD";

export type SessionPhase =
  | "idle"
  | "capturing"
  | "interpreting"
  | "reviewing"
  | "choosing"
  | "contrasting"
  | "predicting"
  | "compiling"
  | "running_experiment"
  | "reported_experiment"
  | "reported_both"
  | "evidence_reflecting"
  | "belief_diff_committed"
  | "revising"
  | "revision_proposed"
  | "revision_deciding"
  | "accepted"
  | "revision_running"
  | "revision_reported"
  | "declined"
  | "transfer"
  | "complete";

export type BeliefReplayEventType =
  | "request_frozen"
  | "interpretation_received"
  | "thought_review_committed"
  | "meaning_committed"
  | "learner_prediction_committed"
  | "compilation_received"
  | "experiment_reported"
  | "evidence_reflection_committed"
  | "belief_diff_committed"
  | "revision_received"
  | "revision_decided"
  | "revision_run_reported"
  | "transfer_submitted"
  | "complete";

export type SessionActor = "learner" | "gpt" | "engine";

export interface BeliefReplayEvent {
  readonly sequence: number;
  readonly type: BeliefReplayEventType;
  readonly actor: SessionActor;
  readonly snapshotId: string;
}

export interface BeliefReplay {
  readonly schemaVersion: "noether.belief-replay.v1";
  readonly events: readonly BeliefReplayEvent[];
}

export type SnapshotKind =
  | "request"
  | "interpretation"
  | "thought_review"
  | "selected_meaning"
  | "meaning"
  | "learner_prediction"
  | "compilation"
  | "experiment_report"
  | "evidence_reflection"
  | "belief_diff"
  | "revision"
  | "revision_decision"
  | "revision_run"
  | "transfer"
  | "completion";

export interface SessionSnapshot<T = unknown> {
  readonly id: string;
  readonly kind: SnapshotKind;
  readonly data: Readonly<T>;
}

export interface LearnerPredictionCommit {
  readonly interpretationId: string;
  readonly expectedSignature: "closes" | "precesses" | "escapes" | "unsure";
  readonly chosenExperiment: "circular" | "eccentric";
  readonly reason: string;
  readonly confidence: number;
}

export interface EvidenceReflectionCommit {
  readonly nondiscriminationExplanation: string;
  readonly coherenceVsReferenceExplanation: string;
}

export interface BeliefDiffCommit {
  readonly beforeMeaning: string;
  readonly afterMeaning: string;
  readonly changeDriver: "evidence" | "clarification" | "both" | "no_change";
  readonly remainsUntested: string;
}

export interface RevisionProposalRef {
  readonly revisionId: string;
  readonly [key: string]: unknown;
}

export type RevisionDecisionCommit =
  | {
      readonly revisionId: string;
      readonly decision: "accept";
      readonly resultingRunId: string;
    }
  | {
      readonly revisionId: string;
      readonly decision: "decline";
      readonly resultingRunId: null;
    };

export interface ExperimentReportRef {
  readonly experimentId: ExperimentId;
  readonly runId: string;
  readonly [key: string]: unknown;
}

export interface RevisionRunReportRef {
  readonly runId: string;
  readonly [key: string]: unknown;
}

export interface TransferProbeCommit {
  readonly promptId: "orbit-radius-transfer-v1";
  readonly selectedOrbit: "A" | "B" | "unsure";
  readonly response: string;
  readonly submittedBeforeFeedback: true;
}

export interface SessionRecords {
  readonly request?: string;
  readonly interpretation?: string;
  readonly thoughtReview?: string;
  /** The inspect-only selection made before the contrast is authored. */
  readonly selectedMeaning?: string;
  /** The replay snapshot containing both selected meaning and fork contrast. */
  readonly meaning?: string;
  readonly learnerPrediction?: string;
  readonly compilation?: string;
  readonly experimentReports: readonly string[];
  readonly evidenceReflection?: string;
  readonly beliefDiff?: string;
  readonly revision?: string;
  readonly revisionDecision?: string;
  readonly revisionRun?: string;
  readonly transfer?: string;
  readonly completion?: string;
}

export interface NoetherSession {
  readonly schemaVersion: "noether.session.v1";
  readonly sessionId: string;
  readonly phase: SessionPhase;
  readonly nextSnapshotSequence: number;
  readonly snapshots: Readonly<Record<string, SessionSnapshot>>;
  readonly replay: BeliefReplay;
  readonly records: SessionRecords;
  readonly experimentOrder: readonly ExperimentId[];
  readonly activeExperimentId: ExperimentId | null;
}

export type SessionCommand =
  | { readonly type: "start_capture" }
  | { readonly type: "freeze_request"; readonly utterance: string }
  | {
      readonly type: "receive_interpretation";
      readonly interpretation: Readonly<Record<string, unknown>>;
    }
  | {
      readonly type: "commit_thought_review";
      readonly review: readonly Readonly<Record<string, unknown>>[];
    }
  | {
      readonly type: "select_meaning";
      readonly selectedMeaning: Readonly<Record<string, unknown>>;
    }
  | {
      readonly type: "commit_contrast";
      readonly contrast: Readonly<Record<string, unknown>>;
    }
  | {
      readonly type: "commit_prediction";
      readonly prediction: LearnerPredictionCommit;
    }
  | {
      readonly type: "receive_compilation";
      readonly compilation: Readonly<Record<string, unknown>>;
    }
  | { readonly type: "report_experiment"; readonly report: ExperimentReportRef }
  | { readonly type: "start_next_experiment" }
  | { readonly type: "begin_evidence_reflection" }
  | {
      readonly type: "commit_evidence_reflection";
      readonly reflection: EvidenceReflectionCommit;
    }
  | { readonly type: "commit_belief_diff"; readonly beliefDiff: BeliefDiffCommit }
  | { readonly type: "begin_revision" }
  | { readonly type: "receive_revision"; readonly revision: RevisionProposalRef }
  | { readonly type: "begin_revision_decision" }
  | { readonly type: "decide_revision"; readonly decision: RevisionDecisionCommit }
  | { readonly type: "start_revision_run" }
  | { readonly type: "report_revision_run"; readonly report: RevisionRunReportRef }
  | { readonly type: "begin_transfer" }
  | { readonly type: "submit_transfer"; readonly transfer: TransferProbeCommit };

export type SessionErrorCode =
  | "INVALID_TRANSITION"
  | "SESSION_COMPLETE"
  | "INVALID_PAYLOAD"
  | "REQUEST_REQUIRED"
  | "PREDICTION_REQUIRED"
  | "COMPILATION_REQUIRED"
  | "EXPERIMENT_ORDER_VIOLATION"
  | "DUPLICATE_EXPERIMENT"
  | "BOTH_EXPERIMENTS_REQUIRED"
  | "EVIDENCE_REFLECTION_REQUIRED"
  | "BELIEF_DIFF_REQUIRED"
  | "REVISION_REQUIRED"
  | "REVISION_DECISION_INVALID"
  | "REVISION_RUN_REQUIRED"
  | "REVISION_RUN_MISMATCH"
  | "TRANSFER_LOCKED";

export class SessionTransitionError extends Error {
  readonly code: SessionErrorCode;
  readonly phase: SessionPhase;
  readonly command: SessionCommand["type"];

  constructor(
    code: SessionErrorCode,
    phase: SessionPhase,
    command: SessionCommand["type"],
    message: string,
  ) {
    super(message);
    this.name = "SessionTransitionError";
    this.code = code;
    this.phase = phase;
    this.command = command;
  }
}

export interface SessionCapabilities {
  readonly act: SessionAct;
  readonly canCompile: boolean;
  readonly canRevealGptPrediction: boolean;
  readonly canRenderTrajectory: boolean;
  readonly canBeginEvidenceReflection: boolean;
  readonly canRevealRevision: boolean;
  readonly canBeginTransfer: boolean;
  readonly isComplete: boolean;
}

interface SnapshotAppend {
  readonly session: NoetherSession;
  readonly snapshotId: string;
}

const MAX_REQUEST_LENGTH = 500;
const MAX_LEARNER_TEXT_LENGTH = 280;

function transitionError(
  session: NoetherSession,
  command: SessionCommand,
  code: SessionErrorCode,
  message: string,
): never {
  throw new SessionTransitionError(code, session.phase, command.type, message);
}

function cloneAndFreeze<T>(value: T): Readonly<T> {
  let clone: T;
  try {
    clone = structuredClone(value);
  } catch {
    throw new TypeError("Session snapshot payloads must be structured-cloneable data.");
  }
  return deepFreeze(clone);
}

function deepFreeze<T>(value: T, seen = new WeakSet<object>()): Readonly<T> {
  if (value === null || typeof value !== "object") {
    return value;
  }

  const objectValue = value as object;
  if (seen.has(objectValue)) {
    return value;
  }
  seen.add(objectValue);

  for (const child of Object.values(value as Record<string, unknown>)) {
    deepFreeze(child, seen);
  }

  return Object.freeze(value);
}

function assertPhase(
  session: NoetherSession,
  command: SessionCommand,
  expected: SessionPhase | readonly SessionPhase[],
): void {
  if (session.phase === "complete") {
    transitionError(
      session,
      command,
      "SESSION_COMPLETE",
      "A completed belief replay is inspect-only.",
    );
  }

  const allowed = Array.isArray(expected) ? expected : [expected];
  if (!allowed.includes(session.phase)) {
    transitionError(
      session,
      command,
      "INVALID_TRANSITION",
      `Cannot ${command.type} while the session is ${session.phase}.`,
    );
  }
}

function requireText(
  session: NoetherSession,
  command: SessionCommand,
  value: unknown,
  label: string,
  maxLength = MAX_LEARNER_TEXT_LENGTH,
): string {
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.length > maxLength
  ) {
    transitionError(
      session,
      command,
      "INVALID_PAYLOAD",
      `${label} must contain 1..${maxLength} characters.`,
    );
  }
  return value;
}

function requireRecord(
  session: NoetherSession,
  command: SessionCommand,
  value: unknown,
  label: string,
): asserts value is Readonly<Record<string, unknown>> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    transitionError(
      session,
      command,
      "INVALID_PAYLOAD",
      `${label} must be a structured record.`,
    );
  }
}

function nextSnapshotId(session: NoetherSession): string {
  return `${session.sessionId}:snapshot:${String(session.nextSnapshotSequence).padStart(4, "0")}`;
}

function appendSnapshot(
  session: NoetherSession,
  phase: SessionPhase,
  kind: SnapshotKind,
  data: unknown,
  event?: { readonly type: BeliefReplayEventType; readonly actor: SessionActor },
  recordsPatch: Partial<SessionRecords> = {},
  statePatch: Partial<
    Pick<NoetherSession, "experimentOrder" | "activeExperimentId">
  > = {},
): SnapshotAppend {
  const snapshotId = nextSnapshotId(session);
  const snapshot = deepFreeze<SessionSnapshot>({
    id: snapshotId,
    kind,
    data: cloneAndFreeze(data),
  });

  const events = event
    ? [
        ...session.replay.events,
        deepFreeze<BeliefReplayEvent>({
          sequence: session.replay.events.length + 1,
          type: event.type,
          actor: event.actor,
          snapshotId,
        }),
      ]
    : session.replay.events;

  const next = deepFreeze<NoetherSession>({
    ...session,
    ...statePatch,
    phase,
    nextSnapshotSequence: session.nextSnapshotSequence + 1,
    snapshots: {
      ...session.snapshots,
      [snapshotId]: snapshot,
    },
    replay: {
      schemaVersion: "noether.belief-replay.v1",
      events,
    },
    records: {
      ...session.records,
      ...recordsPatch,
    },
  });

  return { session: next, snapshotId };
}

function updateWithoutSnapshot(
  session: NoetherSession,
  phase: SessionPhase,
  statePatch: Partial<
    Pick<NoetherSession, "experimentOrder" | "activeExperimentId">
  > = {},
): NoetherSession {
  return deepFreeze<NoetherSession>({
    ...session,
    ...statePatch,
    phase,
  });
}

function snapshotData<T>(session: NoetherSession, id: string | undefined): T {
  if (!id || !session.snapshots[id]) {
    throw new Error(`Missing internal session snapshot: ${id ?? "undefined"}`);
  }
  return session.snapshots[id].data as T;
}

function predictionExperimentOrder(
  prediction: LearnerPredictionCommit,
): readonly [ExperimentId, ExperimentId] {
  if (prediction.chosenExperiment === "circular") {
    return [CIRCULAR_EXPERIMENT_ID, ECCENTRIC_EXPERIMENT_ID];
  }
  return [ECCENTRIC_EXPERIMENT_ID, CIRCULAR_EXPERIMENT_ID];
}

function validatePrediction(
  session: NoetherSession,
  command: Extract<SessionCommand, { readonly type: "commit_prediction" }>,
): void {
  const prediction = command.prediction;
  requireRecord(session, command, prediction, "Learner prediction");
  requireText(session, command, prediction.interpretationId, "Interpretation id");
  requireText(session, command, prediction.reason, "Prediction reason");
  if (
    !["closes", "precesses", "escapes", "unsure"].includes(
      prediction.expectedSignature,
    ) ||
    !["circular", "eccentric"].includes(prediction.chosenExperiment) ||
    !Number.isInteger(prediction.confidence) ||
    prediction.confidence < 1 ||
    prediction.confidence > 5
  ) {
    transitionError(
      session,
      command,
      "INVALID_PAYLOAD",
      "Prediction requires a supported signature, experiment, and confidence from 1 to 5.",
    );
  }
}

function validateEvidenceReflection(
  session: NoetherSession,
  command: Extract<
    SessionCommand,
    { readonly type: "commit_evidence_reflection" }
  >,
): void {
  requireRecord(session, command, command.reflection, "Evidence reflection");
  requireText(
    session,
    command,
    command.reflection.nondiscriminationExplanation,
    "Nondiscrimination explanation",
  );
  requireText(
    session,
    command,
    command.reflection.coherenceVsReferenceExplanation,
    "Coherence/reference explanation",
  );
}

function validateBeliefDiff(
  session: NoetherSession,
  command: Extract<SessionCommand, { readonly type: "commit_belief_diff" }>,
): void {
  const beliefDiff = command.beliefDiff;
  requireRecord(session, command, beliefDiff, "Belief diff");
  requireText(session, command, beliefDiff.beforeMeaning, "Before meaning");
  requireText(session, command, beliefDiff.afterMeaning, "After meaning");
  requireText(session, command, beliefDiff.remainsUntested, "Untested boundary");
  if (
    !["evidence", "clarification", "both", "no_change"].includes(
      beliefDiff.changeDriver,
    )
  ) {
    transitionError(
      session,
      command,
      "INVALID_PAYLOAD",
      "Belief diff requires a supported change driver.",
    );
  }
}

function validateTransfer(
  session: NoetherSession,
  command: Extract<SessionCommand, { readonly type: "submit_transfer" }>,
): void {
  const transfer = command.transfer;
  requireRecord(session, command, transfer, "Transfer response");
  if (
    transfer.promptId !== "orbit-radius-transfer-v1" ||
    !["A", "B", "unsure"].includes(transfer.selectedOrbit) ||
    transfer.submittedBeforeFeedback !== true
  ) {
    transitionError(
      session,
      command,
      "INVALID_PAYLOAD",
      "Transfer response must use the frozen prompt and precede feedback.",
    );
  }
  requireText(session, command, transfer.response, "Transfer explanation");
}

export function createSession(sessionId: string): NoetherSession {
  if (typeof sessionId !== "string" || sessionId.trim().length === 0) {
    throw new TypeError("sessionId must be a non-empty string.");
  }

  return deepFreeze<NoetherSession>({
    schemaVersion: "noether.session.v1",
    sessionId,
    phase: "idle",
    nextSnapshotSequence: 1,
    snapshots: {},
    replay: {
      schemaVersion: "noether.belief-replay.v1",
      events: [],
    },
    records: {
      experimentReports: [],
    },
    experimentOrder: [],
    activeExperimentId: null,
  });
}

export function transitionSession(
  session: NoetherSession,
  command: SessionCommand,
): NoetherSession {
  if (session.phase === "complete") {
    transitionError(
      session,
      command,
      "SESSION_COMPLETE",
      "A completed belief replay is inspect-only.",
    );
  }

  switch (command.type) {
    case "start_capture": {
      assertPhase(session, command, "idle");
      return updateWithoutSnapshot(session, "capturing");
    }

    case "freeze_request": {
      assertPhase(session, command, "capturing");
      if (
        typeof command.utterance !== "string" ||
        command.utterance.trim().length === 0 ||
        command.utterance.length > MAX_REQUEST_LENGTH
      ) {
        transitionError(
          session,
          command,
          "REQUEST_REQUIRED",
          `Request must contain 1..${MAX_REQUEST_LENGTH} characters.`,
        );
      }
      const appended = appendSnapshot(
        session,
        "interpreting",
        "request",
        { utterance: command.utterance },
        { type: "request_frozen", actor: "learner" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          request: appended.snapshotId,
        },
      });
    }

    case "receive_interpretation": {
      assertPhase(session, command, "interpreting");
      requireRecord(session, command, command.interpretation, "Interpretation");
      const appended = appendSnapshot(
        session,
        "reviewing",
        "interpretation",
        command.interpretation,
        { type: "interpretation_received", actor: "gpt" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          interpretation: appended.snapshotId,
        },
      });
    }

    case "commit_thought_review": {
      assertPhase(session, command, "reviewing");
      if (!Array.isArray(command.review) || command.review.length === 0) {
        transitionError(
          session,
          command,
          "INVALID_PAYLOAD",
          "A thought review must contain at least one reviewed load-bearing unit.",
        );
      }
      const appended = appendSnapshot(
        session,
        "choosing",
        "thought_review",
        command.review,
        { type: "thought_review_committed", actor: "learner" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          thoughtReview: appended.snapshotId,
        },
      });
    }

    case "select_meaning": {
      assertPhase(session, command, "choosing");
      requireRecord(session, command, command.selectedMeaning, "Selected meaning");
      const appended = appendSnapshot(
        session,
        "contrasting",
        "selected_meaning",
        command.selectedMeaning,
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          selectedMeaning: appended.snapshotId,
        },
      });
    }

    case "commit_contrast": {
      assertPhase(session, command, "contrasting");
      requireRecord(session, command, command.contrast, "Fork contrast");
      const selectedMeaning = snapshotData<Record<string, unknown>>(
        session,
        session.records.selectedMeaning,
      );
      const appended = appendSnapshot(
        session,
        "predicting",
        "meaning",
        {
          selectedMeaning,
          forkContrast: command.contrast,
        },
        { type: "meaning_committed", actor: "learner" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          meaning: appended.snapshotId,
        },
      });
    }

    case "commit_prediction": {
      assertPhase(session, command, "predicting");
      validatePrediction(session, command);
      const experimentOrder = predictionExperimentOrder(command.prediction);
      const appended = appendSnapshot(
        session,
        "compiling",
        "learner_prediction",
        command.prediction,
        { type: "learner_prediction_committed", actor: "learner" },
        {},
        { experimentOrder },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          learnerPrediction: appended.snapshotId,
        },
      });
    }

    case "receive_compilation": {
      if (!session.records.learnerPrediction) {
        transitionError(
          session,
          command,
          "PREDICTION_REQUIRED",
          "Compile and GPT-prediction reveal remain locked until learner commitment.",
        );
      }
      assertPhase(session, command, "compiling");
      requireRecord(session, command, command.compilation, "Compilation");
      const firstExperiment = session.experimentOrder[0];
      if (!firstExperiment) {
        transitionError(
          session,
          command,
          "PREDICTION_REQUIRED",
          "The committed prediction must choose the first experiment.",
        );
      }
      const appended = appendSnapshot(
        session,
        "running_experiment",
        "compilation",
        command.compilation,
        { type: "compilation_received", actor: "gpt" },
        {},
        { activeExperimentId: firstExperiment },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          compilation: appended.snapshotId,
        },
      });
    }

    case "report_experiment": {
      if (!session.records.compilation) {
        transitionError(
          session,
          command,
          "COMPILATION_REQUIRED",
          "No experiment can report before compilation.",
        );
      }
      assertPhase(session, command, "running_experiment");
      requireRecord(session, command, command.report, "Experiment report");
      requireText(session, command, command.report.runId, "Run id");

      const expectedExperiment = session.activeExperimentId;
      if (command.report.experimentId !== expectedExperiment) {
        transitionError(
          session,
          command,
          "EXPERIMENT_ORDER_VIOLATION",
          `Expected ${expectedExperiment ?? "no experiment"} before ${command.report.experimentId}.`,
        );
      }

      const priorIds = session.records.experimentReports.map(
        (snapshotId) =>
          snapshotData<ExperimentReportRef>(session, snapshotId).experimentId,
      );
      if (priorIds.includes(command.report.experimentId)) {
        transitionError(
          session,
          command,
          "DUPLICATE_EXPERIMENT",
          "Each frozen experiment may report exactly once.",
        );
      }

      const isSecondReport = session.records.experimentReports.length === 1;
      const appended = appendSnapshot(
        session,
        isSecondReport ? "reported_both" : "reported_experiment",
        "experiment_report",
        command.report,
        { type: "experiment_reported", actor: "engine" },
        {},
        { activeExperimentId: null },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          experimentReports: [
            ...appended.session.records.experimentReports,
            appended.snapshotId,
          ],
        },
      });
    }

    case "start_next_experiment": {
      assertPhase(session, command, "reported_experiment");
      if (session.records.experimentReports.length !== 1) {
        transitionError(
          session,
          command,
          "BOTH_EXPERIMENTS_REQUIRED",
          "Exactly one report must exist before the second experiment starts.",
        );
      }
      return updateWithoutSnapshot(session, "running_experiment", {
        activeExperimentId: session.experimentOrder[1] ?? null,
      });
    }

    case "begin_evidence_reflection": {
      if (session.records.experimentReports.length !== 2) {
        transitionError(
          session,
          command,
          "BOTH_EXPERIMENTS_REQUIRED",
          "Both experiment reports must precede evidence reflection.",
        );
      }
      assertPhase(session, command, "reported_both");
      return updateWithoutSnapshot(session, "evidence_reflecting");
    }

    case "commit_evidence_reflection": {
      if (session.records.experimentReports.length !== 2) {
        transitionError(
          session,
          command,
          "BOTH_EXPERIMENTS_REQUIRED",
          "Both experiment reports must precede evidence reflection.",
        );
      }
      assertPhase(session, command, "evidence_reflecting");
      if (session.records.evidenceReflection) {
        transitionError(
          session,
          command,
          "INVALID_TRANSITION",
          "The evidence reflection is already committed and inspect-only.",
        );
      }
      validateEvidenceReflection(session, command);
      const appended = appendSnapshot(
        session,
        "evidence_reflecting",
        "evidence_reflection",
        command.reflection,
        { type: "evidence_reflection_committed", actor: "learner" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          evidenceReflection: appended.snapshotId,
        },
      });
    }

    case "commit_belief_diff": {
      assertPhase(session, command, "evidence_reflecting");
      if (!session.records.evidenceReflection) {
        transitionError(
          session,
          command,
          "EVIDENCE_REFLECTION_REQUIRED",
          "Both learner evidence explanations must precede the belief diff.",
        );
      }
      validateBeliefDiff(session, command);
      const appended = appendSnapshot(
        session,
        "belief_diff_committed",
        "belief_diff",
        command.beliefDiff,
        { type: "belief_diff_committed", actor: "learner" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          beliefDiff: appended.snapshotId,
        },
      });
    }

    case "begin_revision": {
      if (!session.records.beliefDiff) {
        transitionError(
          session,
          command,
          "BELIEF_DIFF_REQUIRED",
          "A learner-authored belief diff must precede revision.",
        );
      }
      assertPhase(session, command, "belief_diff_committed");
      return updateWithoutSnapshot(session, "revising");
    }

    case "receive_revision": {
      if (!session.records.beliefDiff) {
        transitionError(
          session,
          command,
          "BELIEF_DIFF_REQUIRED",
          "A learner-authored belief diff must precede revision.",
        );
      }
      assertPhase(session, command, "revising");
      requireRecord(session, command, command.revision, "Revision proposal");
      requireText(session, command, command.revision.revisionId, "Revision id");
      const appended = appendSnapshot(
        session,
        "revision_proposed",
        "revision",
        command.revision,
        { type: "revision_received", actor: "gpt" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          revision: appended.snapshotId,
        },
      });
    }

    case "begin_revision_decision": {
      assertPhase(session, command, "revision_proposed");
      return updateWithoutSnapshot(session, "revision_deciding");
    }

    case "decide_revision": {
      assertPhase(session, command, "revision_deciding");
      requireRecord(session, command, command.decision, "Revision decision");
      const revision = snapshotData<RevisionProposalRef>(
        session,
        session.records.revision,
      );
      if (command.decision.revisionId !== revision.revisionId) {
        transitionError(
          session,
          command,
          "REVISION_DECISION_INVALID",
          "Revision decision must reference the visible proposal.",
        );
      }
      if (!(["accept", "decline"] as const).includes(command.decision.decision)) {
        transitionError(
          session,
          command,
          "REVISION_DECISION_INVALID",
          "Revision decision must be accept or decline.",
        );
      }
      if (
        (command.decision.decision === "accept" &&
          (typeof command.decision.resultingRunId !== "string" ||
            command.decision.resultingRunId.trim().length === 0)) ||
        (command.decision.decision === "decline" &&
          command.decision.resultingRunId !== null)
      ) {
        transitionError(
          session,
          command,
          "REVISION_DECISION_INVALID",
          "Accept requires a linked run id; decline requires a null run id.",
        );
      }

      const appended = appendSnapshot(
        session,
        command.decision.decision === "accept" ? "accepted" : "declined",
        "revision_decision",
        command.decision,
        { type: "revision_decided", actor: "learner" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          revisionDecision: appended.snapshotId,
        },
      });
    }

    case "start_revision_run": {
      assertPhase(session, command, "accepted");
      return updateWithoutSnapshot(session, "revision_running");
    }

    case "report_revision_run": {
      assertPhase(session, command, "revision_running");
      requireRecord(session, command, command.report, "Revision run report");
      requireText(session, command, command.report.runId, "Revision run id");
      const decision = snapshotData<RevisionDecisionCommit>(
        session,
        session.records.revisionDecision,
      );
      if (
        decision.decision !== "accept" ||
        decision.resultingRunId !== command.report.runId
      ) {
        transitionError(
          session,
          command,
          "REVISION_RUN_MISMATCH",
          "Reported revision run must match the accepted decision.",
        );
      }
      const appended = appendSnapshot(
        session,
        "revision_reported",
        "revision_run",
        command.report,
        { type: "revision_run_reported", actor: "engine" },
      );
      return deepFreeze<NoetherSession>({
        ...appended.session,
        records: {
          ...appended.session.records,
          revisionRun: appended.snapshotId,
        },
      });
    }

    case "begin_transfer": {
      if (session.phase === "accepted" || session.phase === "revision_running") {
        transitionError(
          session,
          command,
          "REVISION_RUN_REQUIRED",
          "An accepted revision must produce its linked reported run before transfer.",
        );
      }
      assertPhase(session, command, ["revision_reported", "declined"]);
      return updateWithoutSnapshot(session, "transfer");
    }

    case "submit_transfer": {
      if (
        !session.records.revisionDecision ||
        session.phase !== "transfer"
      ) {
        transitionError(
          session,
          command,
          "TRANSFER_LOCKED",
          "Transfer remains hidden until the revision decision is resolved.",
        );
      }
      assertPhase(session, command, "transfer");
      validateTransfer(session, command);
      const transferAppend = appendSnapshot(
        session,
        "transfer",
        "transfer",
        command.transfer,
        { type: "transfer_submitted", actor: "learner" },
      );
      const withTransferRecord = deepFreeze<NoetherSession>({
        ...transferAppend.session,
        records: {
          ...transferAppend.session.records,
          transfer: transferAppend.snapshotId,
        },
      });
      const completionAppend = appendSnapshot(
        withTransferRecord,
        "complete",
        "completion",
        {
          status: "complete",
          experimentReportCount:
            withTransferRecord.records.experimentReports.length,
          decision: snapshotData<RevisionDecisionCommit>(
            withTransferRecord,
            withTransferRecord.records.revisionDecision,
          ).decision,
        },
        { type: "complete", actor: "engine" },
      );
      return deepFreeze<NoetherSession>({
        ...completionAppend.session,
        records: {
          ...completionAppend.session.records,
          completion: completionAppend.snapshotId,
        },
      });
    }
  }
}

export function getSnapshot<T = unknown>(
  session: NoetherSession,
  snapshotId: string,
): SessionSnapshot<T> | null {
  return (session.snapshots[snapshotId] as SessionSnapshot<T> | undefined) ?? null;
}

export function getSessionAct(session: NoetherSession): SessionAct {
  switch (session.phase) {
    case "idle":
    case "capturing":
      return "CAPTURE";
    case "interpreting":
    case "reviewing":
    case "choosing":
    case "contrasting":
      return "FORK";
    case "predicting":
    case "compiling":
      return "COMMIT";
    case "running_experiment":
    case "reported_experiment":
    case "reported_both":
      return "BREAK";
    default:
      return "REBUILD";
  }
}

export function getSessionCapabilities(
  session: NoetherSession,
): SessionCapabilities {
  return deepFreeze<SessionCapabilities>({
    act: getSessionAct(session),
    canCompile:
      session.phase === "compiling" && Boolean(session.records.learnerPrediction),
    canRevealGptPrediction: Boolean(session.records.compilation),
    canRenderTrajectory: session.records.experimentReports.length > 0,
    canBeginEvidenceReflection:
      session.phase === "reported_both" &&
      session.records.experimentReports.length === 2,
    canRevealRevision: Boolean(session.records.revision),
    canBeginTransfer:
      session.phase === "revision_reported" || session.phase === "declined",
    isComplete: session.phase === "complete",
  });
}
