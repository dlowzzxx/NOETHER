import {
  type FixedPinnExport,
  assertFixedPinnExport,
  predictFixedPinn,
} from "../conservation/fixed-pinn.ts";
import {
  assertFiniteOrbitState,
  orbitStatesExactlyEqual,
  type InitialStateSource,
  type OrbitState,
  type PriorPinnRun,
  type PriorPinnSample,
} from "./contracts.ts";
import { angularMomentum, specificEnergy } from "./reference.ts";
import { FITTED_HIGH_E_SCENARIO, TWO_PI } from "./scenarios.ts";

export interface PriorPinnRequest {
  readonly scenarioId: string;
  readonly initialState: OrbitState;
  readonly initialStateSource: InitialStateSource;
  readonly sampleCount?: number;
}

function finiteDifferenceResidual(
  model: FixedPinnExport,
  time: number,
  state: OrbitState,
): Pick<PriorPinnSample, "residualNorm" | "kinematicResidual" | "dynamicResidual"> {
  const delta = 1e-4;
  const previous = predictFixedPinn(model, time - delta);
  const next = predictFixedPinn(model, time + delta);
  const dx = (next.x - previous.x) / (2 * delta);
  const dy = (next.y - previous.y) / (2 * delta);
  const dvx = (next.vx - previous.vx) / (2 * delta);
  const dvy = (next.vy - previous.vy) / (2 * delta);
  const radius = Math.hypot(state.x, state.y);
  const expectedAx = -state.x / radius ** 3;
  const expectedAy = -state.y / radius ** 3;
  const kinematicResidual = Math.hypot(dx - state.vx, dy - state.vy);
  const dynamicResidual = Math.hypot(dvx - expectedAx, dvy - expectedAy);
  return {
    kinematicResidual,
    dynamicResidual,
    residualNorm: Math.hypot(kinematicResidual, dynamicResidual),
  };
}

export function evaluatePriorPinn(
  model: FixedPinnExport,
  request: PriorPinnRequest,
): PriorPinnRun {
  assertFiniteOrbitState(request.initialState, "PRIOR_PINN_REQUEST_STATE");
  const expectedState = FITTED_HIGH_E_SCENARIO.initialState;
  const supported = request.scenarioId === FITTED_HIGH_E_SCENARIO.id
    && request.initialStateSource === "frozen_export"
    && orbitStatesExactlyEqual(request.initialState, expectedState);
  if (!supported) {
    return {
      status: "refused",
      code: "INITIAL_CONDITION_UNSUPPORTED",
      requestedState: request.initialState,
      expectedState,
      modelLabel: "Prior direct t-to-state PINN",
      explanation: "This network receives time, not an initial state. It can replay its frozen launch but cannot answer the launch you changed.",
    };
  }

  assertFixedPinnExport(model);
  const sampleCount = request.sampleCount ?? 721;
  if (!Number.isInteger(sampleCount) || sampleCount < 2) throw new Error("PRIOR_PINN_SAMPLE_COUNT_INVALID");
  const samples: PriorPinnSample[] = Array.from({ length: sampleCount }, (_, index) => {
    const time = index * TWO_PI / (sampleCount - 1);
    const state = predictFixedPinn(model, time);
    const residual = finiteDifferenceResidual(model, time, state);
    return {
      time,
      state,
      radius: Math.hypot(state.x, state.y),
      specificEnergy: specificEnergy(state),
      angularMomentum: angularMomentum(state),
      ...residual,
    };
  });
  return {
    status: "ready",
    code: "FROZEN_MOVIE_AVAILABLE",
    modelLabel: "Prior direct t-to-state PINN",
    limitation: "Measured browser inference from frozen prior weights. Time is its only input; this is one fitted trajectory, not a state-transition law.",
    trace: {
      samples,
      duration: TWO_PI,
      source: "prior_frozen_weights",
      quality: "measured_export",
      physicalDomain: "exterior",
      orbitShape: "elliptic",
    },
  };
}
