export const ORBIT_LAB_SCHEMA = "noether.orbit-lab.v1" as const;

export interface OrbitState {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
}

export type InitialStateSource = "frozen_export" | "scenario_pack" | "learner_modified";
export type PhysicalDomainStatus = "exterior" | "intersects_earth";
export type OrbitShape = "elliptic" | "parabolic_or_unbound";

export interface OrbitScenarioPack {
  readonly schemaVersion: typeof ORBIT_LAB_SCHEMA;
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly semiMajorAxisM: number;
  readonly earthRadiusM: number;
  readonly muNormalized: 1;
  readonly durationNormalized: number;
  readonly initialState: OrbitState;
  readonly initialStateSource: Exclude<InitialStateSource, "learner_modified">;
  readonly relationToPriorModel: "fitted_movie" | "unsupported_initial_condition";
  readonly expectedPhysicalDomain: PhysicalDomainStatus;
  readonly teachingNote: string;
}

export interface OrbitSample {
  readonly time: number;
  readonly state: OrbitState;
  readonly radius: number;
  readonly specificEnergy: number;
  readonly angularMomentum: number;
}

export interface OrbitTrace {
  readonly samples: readonly OrbitSample[];
  readonly duration: number;
  readonly source: "analytic_kepler" | "velocity_verlet" | "prior_frozen_weights";
  readonly quality: "authoritative" | "converged_cross_check" | "deliberately_coarse" | "measured_export";
  readonly physicalDomain: PhysicalDomainStatus;
  readonly orbitShape: OrbitShape;
}

export interface ReferenceBundle {
  readonly primary: OrbitTrace;
  readonly analytic: OrbitTrace | null;
  readonly converged: OrbitTrace;
  readonly mode: "trusted" | "coarse_sabotage";
  readonly numericalSteps: number;
  readonly maxNumericalVsAnalytic: number | null;
  readonly limitation: string;
}

export interface PriorPinnSample extends OrbitSample {
  readonly residualNorm: number;
  readonly kinematicResidual: number;
  readonly dynamicResidual: number;
}

export type PriorPinnRun =
  | {
      readonly status: "ready";
      readonly code: "FROZEN_MOVIE_AVAILABLE";
      readonly trace: Omit<OrbitTrace, "samples"> & { readonly samples: readonly PriorPinnSample[] };
      readonly modelLabel: "Prior direct t-to-state PINN";
      readonly limitation: string;
    }
  | {
      readonly status: "refused";
      readonly code: "INITIAL_CONDITION_UNSUPPORTED";
      readonly requestedState: OrbitState;
      readonly expectedState: OrbitState;
      readonly modelLabel: "Prior direct t-to-state PINN";
      readonly explanation: string;
    }
  | {
      readonly status: "loading";
      readonly code: "MODEL_LOADING";
      readonly modelLabel: "Prior direct t-to-state PINN";
      readonly explanation: string;
    }
  | {
      readonly status: "unavailable";
      readonly code: "MODEL_LOAD_FAILED";
      readonly modelLabel: "Prior direct t-to-state PINN";
      readonly explanation: string;
    };

export interface OrbitOverlays {
  readonly errorVectors: boolean;
  readonly trainingSupport: boolean;
  readonly collocationPolicy: boolean;
  readonly domain: boolean;
  readonly learnerArc: boolean;
}

export interface ComparisonMetrics {
  readonly currentPositionError: number | null;
  readonly meanPositionError: number | null;
  readonly maxPositionError: number | null;
  readonly currentReferenceEnergyDriftPct: number;
  readonly currentReferenceMomentumDriftPct: number;
  readonly currentPriorEnergyDriftPct: number | null;
  readonly currentPriorMomentumDriftPct: number | null;
  readonly currentResidualNorm: number | null;
}

export function assertFiniteOrbitState(state: OrbitState, label = "ORBIT_STATE"): void {
  if (![state.x, state.y, state.vx, state.vy].every(Number.isFinite)) {
    throw new Error(`${label}_NON_FINITE`);
  }
  if (Math.hypot(state.x, state.y) <= 1e-6) throw new Error(`${label}_SINGULAR_POSITION`);
}

export function orbitStatesExactlyEqual(left: OrbitState, right: OrbitState): boolean {
  return left.x === right.x && left.y === right.y && left.vx === right.vx && left.vy === right.vy;
}
