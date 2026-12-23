import assert from "node:assert/strict";
import test from "node:test";

import {
  CUSTOM_MISSION_PREDICTION_CHOICES,
  CustomMissionSessionError,
  createCustomMissionSession,
  getCustomMissionSessionCapabilities,
  reduceCustomMissionSession,
} from "../lib/mission/custom-session.ts";
import type {
  CustomMissionPlan,
  CustomMissionPrediction,
  CustomMissionSession,
} from "../lib/mission/custom-session.ts";

const PLAN: CustomMissionPlan = {
  ignitionDelayMinutes: 42,
  burnDeltaVMps: 2_760,
};

const PREDICTION: CustomMissionPrediction = {
  choice: "returns_after_lunar_pass",
  reason: "A delayed forward burn should still bend through the lunar encounter.",
};

function expectCode(action: () => unknown, code: string): void {
  assert.throws(action, (error: unknown) => (
    error instanceof CustomMissionSessionError && error.code === code
  ));
}

function withPrediction(
  session = createCustomMissionSession(PLAN),
): CustomMissionSession {
  return reduceCustomMissionSession(session, {
    type: "EDIT_PREDICTION",
    prediction: PREDICTION,
  });
}

function sealedSession(): CustomMissionSession {
  return reduceCustomMissionSession(withPrediction(), { type: "SEAL_COMMITMENT" });
}

function flightSession(includePreview = true): CustomMissionSession {
  let session = sealedSession();
  const receiptId = session.activeReceipt?.receiptId;
  assert.ok(receiptId);
  if (includePreview) {
    session = reduceCustomMissionSession(session, {
      type: "AUTHORIZE_PREVIEW",
      receiptId,
    });
  }
  return reduceCustomMissionSession(session, {
    type: "AUTHORIZE_FLIGHT",
    receiptId,
  });
}

test("custom plan accepts only integer controls inside the learner-editable ranges", () => {
  for (const plan of [
    { ignitionDelayMinutes: 0, burnDeltaVMps: 0 },
    { ignitionDelayMinutes: 180, burnDeltaVMps: 3_200 },
  ]) {
    const session = createCustomMissionSession(plan);
    assert.deepEqual(session.draftPlan, plan);
  }

  expectCode(
    () => createCustomMissionSession({ ignitionDelayMinutes: 0.5, burnDeltaVMps: 0 }),
    "IGNITION_DELAY_MINUTES_MUST_BE_AN_INTEGER",
  );
  expectCode(
    () => createCustomMissionSession({ ignitionDelayMinutes: -1, burnDeltaVMps: 0 }),
    "IGNITION_DELAY_MINUTES_OUT_OF_RANGE",
  );
  expectCode(
    () => createCustomMissionSession({ ignitionDelayMinutes: 181, burnDeltaVMps: 0 }),
    "IGNITION_DELAY_MINUTES_OUT_OF_RANGE",
  );
  expectCode(
    () => createCustomMissionSession({ ignitionDelayMinutes: 0, burnDeltaVMps: 2.5 }),
    "BURN_DELTA_V_MPS_MUST_BE_AN_INTEGER",
  );
  expectCode(
    () => createCustomMissionSession({ ignitionDelayMinutes: 0, burnDeltaVMps: 3_201 }),
    "BURN_DELTA_V_MPS_OUT_OF_RANGE",
  );
});

test("all five prediction choices require learner-authored reasoning", () => {
  for (const choice of CUSTOM_MISSION_PREDICTION_CHOICES) {
    const session = reduceCustomMissionSession(createCustomMissionSession(PLAN), {
      type: "EDIT_PREDICTION",
      prediction: { choice, reason: `I chose ${choice} because the burn changes the path.` },
    });
    assert.equal(session.draftPrediction?.choice, choice);
  }

  expectCode(
    () => reduceCustomMissionSession(createCustomMissionSession(PLAN), {
      type: "EDIT_PREDICTION",
      prediction: { choice: "unsure", reason: "   " },
    }),
    "PREDICTION_REASON_REQUIRED",
  );
  expectCode(
    () => reduceCustomMissionSession(createCustomMissionSession(PLAN), {
      type: "EDIT_PREDICTION",
      prediction: {
        choice: "model_says_true",
        reason: "The model said so.",
      } as unknown as CustomMissionPrediction,
    }),
    "PREDICTION_CHOICE_UNSUPPORTED",
  );
});

test("preview and flight stay sealed until a complete matching commitment exists", () => {
  const initial = createCustomMissionSession(PLAN);
  expectCode(
    () => reduceCustomMissionSession(initial, {
      type: "AUTHORIZE_PREVIEW",
      receiptId: "missing",
    }),
    "SEALED_COMMITMENT_REQUIRED",
  );
  expectCode(
    () => reduceCustomMissionSession(initial, {
      type: "AUTHORIZE_FLIGHT",
      receiptId: "missing",
    }),
    "SEALED_COMMITMENT_REQUIRED",
  );
  expectCode(
    () => reduceCustomMissionSession(initial, { type: "SEAL_COMMITMENT" }),
    "PREDICTION_REQUIRED_BEFORE_SEAL",
  );

  const sealed = sealedSession();
  expectCode(
    () => reduceCustomMissionSession(sealed, {
      type: "AUTHORIZE_PREVIEW",
      receiptId: "stale-receipt",
    }),
    "RECEIPT_DOES_NOT_MATCH_ACTIVE_COMMITMENT",
  );
  expectCode(
    () => reduceCustomMissionSession(sealed, {
      type: "AUTHORIZE_FLIGHT",
      receiptId: "stale-receipt",
    }),
    "RECEIPT_DOES_NOT_MATCH_ACTIVE_COMMITMENT",
  );
});

test("sealing creates a detached immutable receipt for the exact plan and prediction", () => {
  const mutablePlan = { ...PLAN };
  const mutablePrediction = { ...PREDICTION };
  let session = createCustomMissionSession(mutablePlan);
  session = reduceCustomMissionSession(session, {
    type: "EDIT_PREDICTION",
    prediction: mutablePrediction,
  });
  session = reduceCustomMissionSession(session, { type: "SEAL_COMMITMENT" });

  mutablePlan.burnDeltaVMps = 0;
  mutablePrediction.reason = "Changed outside the reducer.";
  assert.deepEqual(session.activeReceipt?.plan, PLAN);
  assert.deepEqual(session.activeReceipt?.prediction, PREDICTION);
  assert.equal(session.activeReceipt?.attempt, 1);
  assert.equal(session.activeReceipt?.sealedAtSequence, 3);
  assert.equal(session.activeReceipt?.receiptId, "artemis-commitment-1-3");
  assert.ok(Object.isFrozen(session.activeReceipt));
  assert.ok(Object.isFrozen(session.activeReceipt?.plan));
  assert.ok(Object.isFrozen(session.activeReceipt?.prediction));
});

test("editing a plan hides prior receipt and preview evidence and requires a fresh prediction", () => {
  let session = sealedSession();
  const oldReceiptId = session.activeReceipt?.receiptId;
  assert.ok(oldReceiptId);
  session = reduceCustomMissionSession(session, {
    type: "AUTHORIZE_PREVIEW",
    receiptId: oldReceiptId,
  });
  const oldPreviewId = session.activePreview?.previewId;
  const auditPrefix = structuredClone(session.events);

  session = reduceCustomMissionSession(session, {
    type: "EDIT_PLAN",
    plan: { ...PLAN, ignitionDelayMinutes: 43 },
  });

  assert.equal(session.activeReceipt, null);
  assert.equal(session.activePreview, null);
  assert.equal(session.activeFlight, null);
  assert.equal(session.draftPrediction, null);
  assert.deepEqual(session.events.slice(0, -1), auditPrefix);
  assert.deepEqual(session.events.at(-1), {
    sequence: 5,
    type: "PLAN_EDITED",
    attempt: 1,
    plan: { ...PLAN, ignitionDelayMinutes: 43 },
    invalidatedReceiptId: oldReceiptId,
    invalidatedPreviewId: oldPreviewId,
  });
  expectCode(
    () => reduceCustomMissionSession(session, {
      type: "AUTHORIZE_PREVIEW",
      receiptId: oldReceiptId,
    }),
    "SEALED_COMMITMENT_REQUIRED",
  );
});

test("editing a prediction also invalidates any receipt-bound preview", () => {
  let session = sealedSession();
  const receiptId = session.activeReceipt?.receiptId;
  assert.ok(receiptId);
  session = reduceCustomMissionSession(session, {
    type: "AUTHORIZE_PREVIEW",
    receiptId,
  });
  session = reduceCustomMissionSession(session, {
    type: "EDIT_PREDICTION",
    prediction: {
      choice: "unsure",
      reason: "I need another committed run to distinguish these paths.",
    },
  });

  assert.equal(session.activeReceipt, null);
  assert.equal(session.activePreview, null);
  assert.equal(session.draftPrediction?.choice, "unsure");
});

test("flight authorization copies the sealed plan and closes draft editing", () => {
  const session = flightSession();
  assert.deepEqual(session.activeFlight?.plan, PLAN);
  assert.equal(session.activeFlight?.receiptId, session.activeReceipt?.receiptId);
  assert.notEqual(session.activeFlight?.plan, session.draftPlan);
  assert.ok(Object.isFrozen(session.activeFlight));
  assert.ok(Object.isFrozen(session.activeFlight?.plan));

  expectCode(
    () => reduceCustomMissionSession(session, {
      type: "EDIT_PLAN",
      plan: { ...PLAN, burnDeltaVMps: 2_761 },
    }),
    "FLIGHT_ALREADY_AUTHORIZED_USE_RETRY",
  );
  expectCode(
    () => reduceCustomMissionSession(session, {
      type: "EDIT_PREDICTION",
      prediction: { choice: "unsure", reason: "I changed my mind." },
    }),
    "FLIGHT_ALREADY_AUTHORIZED_USE_RETRY",
  );
});

test("retry starts a clean attempt only when exactly one sealed control changes", () => {
  const completed = flightSession();
  expectCode(
    () => reduceCustomMissionSession(completed, {
      type: "RETRY_CHANGE_ONE_THING",
      plan: PLAN,
    }),
    "RETRY_MUST_CHANGE_EXACTLY_ONE_CONTROL",
  );
  expectCode(
    () => reduceCustomMissionSession(completed, {
      type: "RETRY_CHANGE_ONE_THING",
      plan: { ignitionDelayMinutes: 43, burnDeltaVMps: 2_761 },
    }),
    "RETRY_MUST_CHANGE_EXACTLY_ONE_CONTROL",
  );

  const retry = reduceCustomMissionSession(completed, {
    type: "RETRY_CHANGE_ONE_THING",
    plan: { ...PLAN, burnDeltaVMps: 2_761 },
  });
  assert.equal(retry.attempt, 2);
  assert.deepEqual(retry.draftPlan, { ...PLAN, burnDeltaVMps: 2_761 });
  assert.equal(retry.draftPrediction, null);
  assert.equal(retry.activeReceipt, null);
  assert.equal(retry.activePreview, null);
  assert.equal(retry.activeFlight, null);
  assert.deepEqual(retry.events.at(-1), {
    sequence: 6,
    type: "RETRY_STARTED",
    attempt: 2,
    previousReceiptId: completed.activeReceipt?.receiptId,
    changedField: "burnDeltaVMps",
    fromValue: 2_760,
    toValue: 2_761,
    plan: { ...PLAN, burnDeltaVMps: 2_761 },
  });
});

test("every reducer snapshot is deeply frozen with a stable contiguous audit sequence", () => {
  const states: CustomMissionSession[] = [];
  let session = createCustomMissionSession(PLAN);
  states.push(session);
  session = withPrediction(session);
  states.push(session);
  session = reduceCustomMissionSession(session, { type: "SEAL_COMMITMENT" });
  states.push(session);
  const receiptId = session.activeReceipt?.receiptId;
  assert.ok(receiptId);
  session = reduceCustomMissionSession(session, {
    type: "AUTHORIZE_PREVIEW",
    receiptId,
  });
  states.push(session);
  session = reduceCustomMissionSession(session, {
    type: "AUTHORIZE_FLIGHT",
    receiptId,
  });
  states.push(session);

  for (const snapshot of states) {
    assert.ok(Object.isFrozen(snapshot));
    assert.ok(Object.isFrozen(snapshot.events));
    assert.ok(snapshot.events.every((event) => Object.isFrozen(event)));
    assert.deepEqual(
      snapshot.events.map((event) => event.sequence),
      Array.from({ length: snapshot.events.length }, (_, index) => index + 1),
    );
  }
  assert.deepEqual(
    session.events.map((event) => event.type),
    [
      "SESSION_CREATED",
      "PREDICTION_EDITED",
      "COMMITMENT_SEALED",
      "PREVIEW_AUTHORIZED",
      "FLIGHT_AUTHORIZED",
    ],
  );
});

test("session capabilities expose gates without claiming correctness or praise", () => {
  const initial = createCustomMissionSession(PLAN);
  assert.deepEqual(getCustomMissionSessionCapabilities(initial), {
    canEdit: true,
    canSeal: false,
    canPreview: false,
    canFly: false,
    canRetry: false,
  });
  const sealed = sealedSession();
  assert.deepEqual(getCustomMissionSessionCapabilities(sealed), {
    canEdit: true,
    canSeal: false,
    canPreview: true,
    canFly: true,
    canRetry: false,
  });
  const flown = flightSession();
  assert.deepEqual(getCustomMissionSessionCapabilities(flown), {
    canEdit: false,
    canSeal: false,
    canPreview: false,
    canFly: false,
    canRetry: true,
  });

  const forbiddenAuthorityKeys = new Set([
    "isCorrect",
    "praise",
    "score",
    "truth",
    "verdict",
  ]);
  const visit = (value: unknown): void => {
    if (value === null || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
      assert.equal(forbiddenAuthorityKeys.has(key), false, `forbidden authority key: ${key}`);
      visit(child);
    }
  };
  visit(flown);
});
