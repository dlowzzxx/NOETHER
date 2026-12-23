import {
  CONSERVATION_EVIDENCE_SCHEMA,
  type ConservationEvidenceArtifact,
  type ConservationTraceSample,
  type EvidenceSource,
  type NormalizedState,
  type OrbitScenario,
  type RecomputedMetrics,
  type ReferenceAudit,
  roundForEvidence,
} from "./contracts.ts";
import {
  KEPLER_SOLVER_TOLERANCE,
  TWO_PI,
  analyticKeplerState,
  makeOrbitScenario,
  normalizedAngularMomentum,
  normalizedEnergy,
  positionDistanceNormalized,
  velocityVerletEndpoint,
} from "./analytic-kepler.ts";
import { predictFixedPinn, type FixedPinnExport } from "./fixed-pinn.ts";
import {
  predictParametricPinn,
  type ParametricInferenceSemantics,
  type ParametricPinnExport,
} from "./parametric-pinn.ts";

export const FIXED_HIGH_E_MODEL_SHA256 = "73ccfbc5b053f6ad35a7fe6b8f931d138515a952af644233491e78de7d1cef2c";
export const PARAMETRIC_MODEL_SHA256 = "a50785ad9044d3eb3a61031e7e59b35cdd6f6807a47c4d31ebb3ddfd5168c8b7";
export const LEGACY_PARAMETRIC_OOD_TRACE_SHA256 = "5084ca5d30362fbd983b76b5f7cbbafb26b4051501bbb13833cc015c5eec1e66";
export const LEGACY_FIXED_BUILDER_SHA256 = "f2d19d2db88f8b8e90157e5e837fbc6b02f01c276e51ee5c0c1ee6c6c2c73ca6";
export const LEGACY_PARAMETRIC_BUILDER_SHA256 = "023ff8bb9d240515c5185ff2adb84c3a70dd1e9a9bbf5bf2b26a30795fa6dd8a";

export const EVALUATION_SAMPLE_COUNT = 1_441;
export const TRACE_SAMPLE_COUNT = 181;
const VERLET_CROSS_CHECK_STEPS = [4_320, 20_000, 100_000] as const;

const METRIC_DEFINITIONS = {
  positionError: "Euclidean distance between model and analytic reference in the Earth-centered configuration plane",
  energyDrift: "Maximum absolute relative error from normalized Kepler specific energy -0.5",
  angularMomentumDrift: "Maximum absolute relative error from normalized Kepler angular momentum sqrt(1-e^2)",
} as const;

interface EvaluatedTrace {
  readonly trace: readonly ConservationTraceSample[];
  readonly metrics: RecomputedMetrics;
}

export interface ConservationEvidenceBundle {
  readonly fixedHighE: ConservationEvidenceArtifact;
  readonly hybridInDomain: ConservationEvidenceArtifact;
  readonly hybridOodPhysical: ConservationEvidenceArtifact;
  readonly legacyOodQuarantine: ConservationEvidenceArtifact;
  readonly diagnosticReconstructions: ConservationEvidenceArtifact;
}

function statePositionKm(state: NormalizedState, semiMajorAxisM: number): readonly [number, number] {
  return [
    roundForEvidence(state.x * semiMajorAxisM / 1000, 6),
    roundForEvidence(state.y * semiMajorAxisM / 1000, 6),
  ];
}

function euclideanKm(a: readonly [number, number], b: readonly [number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function evaluateModel(
  scenario: OrbitScenario,
  predict: (meanAnomaly: number) => NormalizedState,
): EvaluatedTrace {
  let sumPositionErrorKm = 0;
  let maxPositionErrorKm = 0;
  let maxEnergyDriftPct = 0;
  let maxAngularMomentumDriftPct = 0;
  const targetAngularMomentum = Math.sqrt(1 - scenario.eccentricity ** 2);
  const traceByEvaluationIndex = new Map<number, ConservationTraceSample>();
  const traceIndices = new Set(
    Array.from({ length: TRACE_SAMPLE_COUNT }, (_, index) => (
      Math.round(index * (EVALUATION_SAMPLE_COUNT - 1) / (TRACE_SAMPLE_COUNT - 1))
    )),
  );

  for (let index = 0; index < EVALUATION_SAMPLE_COUNT; index += 1) {
    const orbitFraction = index / (EVALUATION_SAMPLE_COUNT - 1);
    const meanAnomaly = orbitFraction * TWO_PI;
    const modelState = predict(meanAnomaly);
    const referenceState = analyticKeplerState(meanAnomaly, scenario.eccentricity);
    const positionErrorKm = positionDistanceNormalized(modelState, referenceState) * scenario.semiMajorAxisM / 1000;
    const energyDriftPct = Math.abs((normalizedEnergy(modelState) + 0.5) / 0.5) * 100;
    const angularMomentumDriftPct = Math.abs(
      (normalizedAngularMomentum(modelState) - targetAngularMomentum) / targetAngularMomentum,
    ) * 100;
    sumPositionErrorKm += positionErrorKm;
    maxPositionErrorKm = Math.max(maxPositionErrorKm, positionErrorKm);
    maxEnergyDriftPct = Math.max(maxEnergyDriftPct, energyDriftPct);
    maxAngularMomentumDriftPct = Math.max(maxAngularMomentumDriftPct, angularMomentumDriftPct);

    if (traceIndices.has(index)) {
      traceByEvaluationIndex.set(index, {
        orbitFraction: roundForEvidence(orbitFraction, 9),
        meanAnomalyRad: roundForEvidence(meanAnomaly, 9),
        modelPositionKm: statePositionKm(modelState, scenario.semiMajorAxisM),
        referencePositionKm: statePositionKm(referenceState, scenario.semiMajorAxisM),
        positionErrorKm: roundForEvidence(positionErrorKm, 6),
      });
    }
  }

  const trace = [...traceByEvaluationIndex.entries()]
    .sort(([left], [right]) => left - right)
    .map(([, sample]) => sample);
  if (trace.length !== TRACE_SAMPLE_COUNT) throw new Error("TRACE_DECIMATION_FAILED");
  return {
    trace,
    metrics: {
      evaluationSampleCount: EVALUATION_SAMPLE_COUNT,
      meanPositionErrorKm: roundForEvidence(sumPositionErrorKm / EVALUATION_SAMPLE_COUNT, 6),
      maxPositionErrorKm: roundForEvidence(maxPositionErrorKm, 6),
      maxEnergyDriftPct: roundForEvidence(maxEnergyDriftPct, 6),
      maxAngularMomentumDriftPct: roundForEvidence(maxAngularMomentumDriftPct, 6),
      metricDefinitions: METRIC_DEFINITIONS,
    },
  };
}

function makeReferenceAudit(scenario: OrbitScenario): ReferenceAudit {
  const analyticEndpoint = analyticKeplerState(TWO_PI, scenario.eccentricity);
  return {
    authority: "analytic_kepler",
    equation: "M = E - e sin(E)",
    solverTolerance: KEPLER_SOLVER_TOLERANCE,
    velocityVerletRole: "convergence_cross_check_only",
    convergence: VERLET_CROSS_CHECK_STEPS.map((stepsPerOrbit) => ({
      stepsPerOrbit,
      endpointPositionErrorKm: roundForEvidence(
        positionDistanceNormalized(velocityVerletEndpoint(scenario.eccentricity, stepsPerOrbit), analyticEndpoint)
          * scenario.semiMajorAxisM / 1000,
        6,
      ),
    })),
  };
}

function analyticReferenceSource(): EvidenceSource {
  return {
    id: "analytic-kepler-v1",
    classification: "regenerated_reference",
    publicLabel: "REGENERATED REFERENCE · ANALYTIC KEPLER",
    priorWork: false,
    originalPath: null,
    runtimePath: null,
    sha256: null,
    method: "Solve M = E - e sin(E) to 1e-14 in normalized two-body coordinates; convert with the named semi-major axis.",
    limitations: [
      "Synthetic unperturbed point-mass two-body dynamics, not empirical Earth-orbit telemetry.",
      "Earth is used only as a physical-domain radius check and display scale.",
    ],
  };
}

function syntheticScenarioSource(): EvidenceSource {
  return {
    id: "synthetic-kepler-scenario-v1",
    classification: "synthetic",
    publicLabel: "SYNTHETIC ORBIT SCENARIO",
    priorWork: false,
    originalPath: null,
    runtimePath: null,
    sha256: null,
    method: "Deterministic normalized Kepler initial condition at periapsis.",
    limitations: ["No drag, oblateness, third-body force, relativity, or measurement noise."],
  };
}

function fixedModelSource(): EvidenceSource {
  return {
    id: "prior-fixed-high-e-export",
    classification: "measured_export",
    publicLabel: "MEASURED EXPORT · PRIOR FROZEN WEIGHTS",
    priorWork: true,
    originalPath: "PINN/models/highly_elliptical.json",
    runtimePath: "/data/pinn/models/highly_elliptical.v1.json",
    sha256: FIXED_HIGH_E_MODEL_SHA256,
    method: "Browser-compatible forward inference from the exact OWNER-exported weights; metrics regenerated during Build Week.",
    limitations: [
      "Input is normalized time only; the model cannot accept a new state or initial condition.",
      "Physics, energy, and angular momentum entered training as soft losses rather than architectural constraints.",
    ],
  };
}

function parametricModelSource(): EvidenceSource {
  return {
    id: "prior-parametric-kepler-export",
    classification: "measured_export",
    publicLabel: "MEASURED EXPORT · PRIOR FROZEN HYBRID WEIGHTS",
    priorWork: true,
    originalPath: "PINN/models/parametric_kepler.json",
    runtimePath: "/data/pinn/models/parametric_kepler.v1.json",
    sha256: PARAMETRIC_MODEL_SHA256,
    method: "Forward inference using the exported PyTorch architecture: analytic Kepler baseline plus a bounded learned residual.",
    limitations: [
      "The exact Kepler baseline is embedded; accuracy is not evidence that the neural network discovered gravity.",
      "Training code records a NumPy generator seed but no explicit torch seed, so the prior training run is not fully reproducible.",
    ],
  };
}

function buildCanonicalArtifact(
  artifactId: string,
  title: string,
  scenario: OrbitScenario,
  evaluated: EvaluatedTrace,
  modelSource: EvidenceSource,
  limitations: readonly string[],
): ConservationEvidenceArtifact {
  return {
    schemaVersion: CONSERVATION_EVIDENCE_SCHEMA,
    artifactId,
    title,
    status: "canonical",
    classifications: ["measured_export", "regenerated_reference", "synthetic"],
    scenario,
    interval: {
      startMeanAnomalyRad: 0,
      endMeanAnomalyRad: TWO_PI,
      orbitCount: 1,
      traceSampleCount: evaluated.trace.length,
    },
    sources: [modelSource, analyticReferenceSource(), syntheticScenarioSource()],
    trace: evaluated.trace,
    metrics: evaluated.metrics,
    referenceAudit: makeReferenceAudit(scenario),
    legacyMetricAudit: null,
    quarantine: null,
    limitations,
  };
}

function buildFixedHighE(model: FixedPinnExport): ConservationEvidenceArtifact {
  const scenario = makeOrbitScenario(
    "fixed-high-e",
    model.scenario.eccentricity,
    model.scenario.semi_major_axis_m,
    "fitted_scenario",
    null,
  );
  return {
    ...buildCanonicalArtifact(
    "fixed-high-e-analytic-v1",
    "Fixed high-e exported trajectory versus analytic Kepler",
    scenario,
    evaluateModel(scenario, (meanAnomaly) => predictFixedPinn(model, meanAnomaly)),
    fixedModelSource(),
    [
      "This is one fitted periodic trajectory, not a learned state-transition law.",
      "Position and invariant metrics are recomputed from 1,441 evenly spaced one-orbit samples.",
      "Legacy stored trace summaries are not imported because their builder copied model metadata instead of deriving displayed-series metrics.",
    ],
    ),
    legacyMetricAudit: {
      disposition: "rejected_not_imported",
      sourcePath: "PINN/web/data/traces/highly_elliptical_final_model.json",
      sourceSha256: "2e2d5dd8fe089a2868160dcdba00125f96254740858037dccd4ee98f390d0dee",
      displayedSeriesSampleCount: 720,
      storedSummary: {
        meanPositionErrorKm: 5.927,
        maxPositionErrorKm: 42.9521,
      },
      recomputedFromDisplayedSeries: {
        meanPositionErrorKm: 8.347480416666663,
        maxPositionErrorKm: 66.81,
      },
      reason: "The legacy builder copied model metadata into the summary instead of aggregating the displayed trace samples.",
    },
  };
}

function parametricScenario(
  model: ParametricPinnExport,
  id: string,
  eccentricity: number,
  semiMajorAxisM: number,
  relation: "in_domain" | "out_of_domain",
): OrbitScenario {
  return makeOrbitScenario(id, eccentricity, semiMajorAxisM, relation, {
    eccentricity: model.parameter_bounds.eccentricity,
    semiMajorAxisM: model.parameter_bounds.semi_major_axis_m,
  });
}

function buildParametricArtifact(
  model: ParametricPinnExport,
  id: string,
  title: string,
  eccentricity: number,
  semiMajorAxisM: number,
  relation: "in_domain" | "out_of_domain",
  limitations: readonly string[],
): ConservationEvidenceArtifact {
  const scenario = parametricScenario(model, id, eccentricity, semiMajorAxisM, relation);
  const predict = (meanAnomaly: number) => predictParametricPinn(
    model,
    meanAnomaly,
    eccentricity,
    semiMajorAxisM,
    "training_architecture",
  );
  return buildCanonicalArtifact(id, title, scenario, evaluateModel(scenario, predict), parametricModelSource(), limitations);
}

function endpointAudit(
  model: ParametricPinnExport,
  scenario: OrbitScenario,
): NonNullable<ConservationEvidenceArtifact["quarantine"]>["endpointAudit"] {
  const analytic = analyticKeplerState(TWO_PI, scenario.eccentricity);
  const correctedModel = predictParametricPinn(
    model,
    TWO_PI,
    scenario.eccentricity,
    scenario.semiMajorAxisM,
    "training_architecture",
  );
  const legacyBrowserModel = predictParametricPinn(
    model,
    TWO_PI,
    scenario.eccentricity,
    scenario.semiMajorAxisM,
    "legacy_browser_port",
  );
  const coarseReference = velocityVerletEndpoint(scenario.eccentricity, 4_320);
  const analyticKm = statePositionKm(analytic, scenario.semiMajorAxisM);
  const correctedModelKm = statePositionKm(correctedModel, scenario.semiMajorAxisM);
  const legacyBrowserModelKm = statePositionKm(legacyBrowserModel, scenario.semiMajorAxisM);
  const coarseReferenceKm = statePositionKm(coarseReference, scenario.semiMajorAxisM);
  return {
    analyticPositionKm: analyticKm,
    correctedModelPositionKm: correctedModelKm,
    legacyBrowserModelPositionKm: legacyBrowserModelKm,
    coarseReferencePositionKm: coarseReferenceKm,
    correctedModelVsAnalyticKm: roundForEvidence(euclideanKm(correctedModelKm, analyticKm), 6),
    legacyBrowserModelVsAnalyticKm: roundForEvidence(euclideanKm(legacyBrowserModelKm, analyticKm), 6),
    coarseReferenceVsAnalyticKm: roundForEvidence(euclideanKm(coarseReferenceKm, analyticKm), 6),
    legacyBrowserModelVsCoarseReferenceKm: roundForEvidence(euclideanKm(legacyBrowserModelKm, coarseReferenceKm), 6),
  };
}

function buildLegacyQuarantine(model: ParametricPinnExport): ConservationEvidenceArtifact {
  const scenario = parametricScenario(model, "legacy-ood-e087-a24m", 0.87, 24_414_000, "out_of_domain");
  const evaluated = evaluateModel(scenario, (meanAnomaly) => predictParametricPinn(
    model,
    meanAnomaly,
    scenario.eccentricity,
    scenario.semiMajorAxisM,
    "training_architecture",
  ));
  return {
    ...buildCanonicalArtifact(
      "quarantined-legacy-ood-e087-a24m-v1",
      "Quarantined legacy OOD benchmark audit",
      scenario,
      evaluated,
      parametricModelSource(),
      [
        "The point-mass Kepler equation is mathematically defined, but the Earth-labeled orbit is physically invalid because periapsis lies inside Earth.",
        "The legacy browser trace used 4,320 Velocity-Verlet steps per orbit, which is not an authoritative reference at e=0.87.",
        "The prior browser port omitted the final tanh in the condition encoder; corrected metrics follow the exported PyTorch architecture.",
      ],
    ),
    status: "quarantined",
    quarantine: {
      status: "quarantined",
      forbiddenVerdicts: ["MODEL_FAILURE"],
      reasons: [
        "Nominal periapsis altitude is below zero: the Earth-labeled orbit crosses the planet.",
        "The legacy reported maximum is dominated by coarse-reference endpoint phase error.",
        "The legacy browser inference path does not exactly implement the exported training architecture.",
        "Out-of-domain is a relationship to training bounds, not by itself an evidence verdict.",
      ],
      legacyClaim: {
        sourcePath: "PINN/web/data/traces/parametric_ood_extreme_e.json",
        sourceSha256: LEGACY_PARAMETRIC_OOD_TRACE_SHA256,
        reportedMeanPositionErrorKm: 173.0102,
        reportedMaxPositionErrorKm: 1462.7374,
      },
      endpointAudit: endpointAudit(model, scenario),
    },
  };
}

function buildDiagnosticIndex(): ConservationEvidenceArtifact {
  const diagnostics = [
    ["gradient-shock", "PINN/web/data/traces/highly_elliptical_gradient_shock.json", "d20f99549afaf59d641c28d2336deb0b544ace4042e1205df418b379074dba3f"],
    ["strict-pretrain", "PINN/web/data/traces/highly_elliptical_strict_pretrain.json", "63cbdcadf612b03cc55aea798b886341a9e111b236522d30f89ccabfa7ea7ef8"],
    ["safe-radius", "PINN/web/data/traces/highly_elliptical_safe_radius.json", "49da7d6b0616d8b13e18e8cbcf43efdd67437b3b48351a8da65b1c73ad15be10"],
    ["periapsis-sampling", "PINN/web/data/traces/highly_elliptical_periapsis_sampling.json", "231d5d0c1388b19cbf827d93b54ef1befdae78159243dd8f8cf11c0c464bf3c6"],
  ] as const;
  return {
    schemaVersion: CONSERVATION_EVIDENCE_SCHEMA,
    artifactId: "legacy-diagnostic-reconstructions-v1",
    title: "Prior diagnostic reconstruction index",
    status: "provenance_only",
    classifications: ["diagnostic_reconstruction", "synthetic"],
    scenario: null,
    interval: null,
    sources: diagnostics.map(([id, originalPath, sha256]) => ({
      id,
      classification: "diagnostic_reconstruction",
      publicLabel: "DIAGNOSTIC RECONSTRUCTION",
      priorWork: true,
      originalPath,
      runtimePath: null,
      sha256,
      method: `Synthetic transformation generated by PINN/scripts/build_evidence.js (sha256 ${LEGACY_FIXED_BUILDER_SHA256}).`,
      limitations: ["Not a separately trained model, ablation, or contemporaneous measured run."],
    })),
    trace: [],
    metrics: null,
    referenceAudit: null,
    legacyMetricAudit: null,
    quarantine: null,
    limitations: [
      "This index preserves classification and source hashes only; reconstructed curves are not selected for the canonical room result.",
      "No diagnostic reconstruction may be labeled MEASURED EXPORT.",
    ],
  };
}

export function buildConservationEvidenceBundle(
  fixedModel: FixedPinnExport,
  parametricModel: ParametricPinnExport,
): ConservationEvidenceBundle {
  return {
    fixedHighE: buildFixedHighE(fixedModel),
    hybridInDomain: buildParametricArtifact(
      parametricModel,
      "hybrid-in-domain-e072-a24m-v1",
      "Parametric hybrid in-domain audit",
      0.72,
      24_414_000,
      "in_domain",
      [
        "The analytic Kepler baseline is part of the model; the learned residual is the quantity being audited.",
        "In-domain denotes parameter bounds, not proof of accuracy or structure preservation.",
      ],
    ),
    hybridOodPhysical: buildParametricArtifact(
      parametricModel,
      "hybrid-ood-e085-a45m-v1",
      "Parametric hybrid physically valid OOD audit",
      0.85,
      45_000_000,
      "out_of_domain",
      [
        "Eccentricity exceeds the recorded training maximum 0.80; semi-major axis is on the recorded upper boundary.",
        "OOD denotes parameter relation only. The measured result is modest degradation, not a catastrophic failure claim.",
      ],
    ),
    legacyOodQuarantine: buildLegacyQuarantine(parametricModel),
    diagnosticReconstructions: buildDiagnosticIndex(),
  };
}

export function referenceAuditForScenario(scenario: OrbitScenario): ReferenceAudit {
  return makeReferenceAudit(scenario);
}

export function parametricEndpoint(
  model: ParametricPinnExport,
  scenario: OrbitScenario,
  semantics: ParametricInferenceSemantics,
): NormalizedState {
  return predictParametricPinn(model, TWO_PI, scenario.eccentricity, scenario.semiMajorAxisM, semantics);
}
