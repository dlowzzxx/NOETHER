export const CONSERVATION_EVIDENCE_SCHEMA = "noether.conservation.evidence.v1" as const;
export const CONSERVATION_MANIFEST_SCHEMA = "noether.conservation.manifest.v1" as const;
export const EARTH_RADIUS_M = 6_371_000;

export type EvidenceClassification =
  | "measured_export"
  | "diagnostic_reconstruction"
  | "regenerated_reference"
  | "synthetic";

export type TrainingRelation = "fitted_scenario" | "in_domain" | "out_of_domain";
export type PhysicalDomainStatus = "exterior_orbit" | "crosses_earth";

export interface NormalizedState {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
}

export interface OrbitScenario {
  readonly id: string;
  readonly eccentricity: number;
  readonly semiMajorAxisM: number;
  readonly periapsisRadiusM: number;
  readonly apoapsisRadiusM: number;
  readonly periapsisAltitudeKm: number;
  readonly apoapsisAltitudeKm: number;
  readonly physicalDomain: PhysicalDomainStatus;
  readonly trainingRelation: TrainingRelation;
  readonly trainingBounds: {
    readonly eccentricity: readonly [number, number];
    readonly semiMajorAxisM: readonly [number, number];
  } | null;
}

export interface EvidenceSource {
  readonly id: string;
  readonly classification: EvidenceClassification;
  readonly publicLabel: string;
  readonly priorWork: boolean;
  readonly originalPath: string | null;
  readonly runtimePath: string | null;
  readonly sha256: string | null;
  readonly method: string;
  readonly limitations: readonly string[];
}

export interface ConservationTraceSample {
  readonly orbitFraction: number;
  readonly meanAnomalyRad: number;
  readonly modelPositionKm: readonly [number, number];
  readonly referencePositionKm: readonly [number, number];
  readonly positionErrorKm: number;
}

export interface RecomputedMetrics {
  readonly evaluationSampleCount: number;
  readonly meanPositionErrorKm: number;
  readonly maxPositionErrorKm: number;
  readonly maxEnergyDriftPct: number;
  readonly maxAngularMomentumDriftPct: number;
  readonly metricDefinitions: {
    readonly positionError: "Euclidean distance between model and analytic reference in the Earth-centered configuration plane";
    readonly energyDrift: "Maximum absolute relative error from normalized Kepler specific energy -0.5";
    readonly angularMomentumDrift: "Maximum absolute relative error from normalized Kepler angular momentum sqrt(1-e^2)";
  };
}

export interface ReferenceConvergencePoint {
  readonly stepsPerOrbit: number;
  readonly endpointPositionErrorKm: number;
}

export interface ReferenceAudit {
  readonly authority: "analytic_kepler";
  readonly equation: "M = E - e sin(E)";
  readonly solverTolerance: number;
  readonly velocityVerletRole: "convergence_cross_check_only";
  readonly convergence: readonly ReferenceConvergencePoint[];
}

export interface QuarantineRecord {
  readonly status: "quarantined";
  readonly forbiddenVerdicts: readonly ["MODEL_FAILURE"];
  readonly reasons: readonly string[];
  readonly legacyClaim: {
    readonly sourcePath: string;
    readonly sourceSha256: string;
    readonly reportedMeanPositionErrorKm: number;
    readonly reportedMaxPositionErrorKm: number;
  };
  readonly endpointAudit: {
    readonly analyticPositionKm: readonly [number, number];
    readonly correctedModelPositionKm: readonly [number, number];
    readonly legacyBrowserModelPositionKm: readonly [number, number];
    readonly coarseReferencePositionKm: readonly [number, number];
    readonly correctedModelVsAnalyticKm: number;
    readonly legacyBrowserModelVsAnalyticKm: number;
    readonly coarseReferenceVsAnalyticKm: number;
    readonly legacyBrowserModelVsCoarseReferenceKm: number;
  };
}

export interface LegacyMetricAudit {
  readonly disposition: "rejected_not_imported";
  readonly sourcePath: string;
  readonly sourceSha256: string;
  readonly displayedSeriesSampleCount: number;
  readonly storedSummary: {
    readonly meanPositionErrorKm: number;
    readonly maxPositionErrorKm: number;
  };
  readonly recomputedFromDisplayedSeries: {
    readonly meanPositionErrorKm: number;
    readonly maxPositionErrorKm: number;
  };
  readonly reason: string;
}

export interface ConservationEvidenceArtifact {
  readonly schemaVersion: typeof CONSERVATION_EVIDENCE_SCHEMA;
  readonly artifactId: string;
  readonly title: string;
  readonly status: "canonical" | "quarantined" | "provenance_only";
  readonly classifications: readonly EvidenceClassification[];
  readonly scenario: OrbitScenario | null;
  readonly interval: {
    readonly startMeanAnomalyRad: 0;
    readonly endMeanAnomalyRad: number;
    readonly orbitCount: 1;
    readonly traceSampleCount: number;
  } | null;
  readonly sources: readonly EvidenceSource[];
  readonly trace: readonly ConservationTraceSample[];
  readonly metrics: RecomputedMetrics | null;
  readonly referenceAudit: ReferenceAudit | null;
  readonly legacyMetricAudit: LegacyMetricAudit | null;
  readonly quarantine: QuarantineRecord | null;
  readonly limitations: readonly string[];
}

export interface RuntimeArtifactEntry {
  readonly runtimePath: string;
  readonly sha256: string;
  readonly byteLength: number;
  readonly classifications: readonly EvidenceClassification[];
  readonly publicLabel: string;
  readonly originalPath: string | null;
  readonly originalSha256: string | null;
  readonly transformation: string;
}

export interface ConservationManifest {
  readonly schemaVersion: typeof CONSERVATION_MANIFEST_SCHEMA;
  readonly contractId: "noether.conservation.v1";
  readonly createdDate: "2026-07-15";
  readonly publicDisclosure: string;
  readonly authorityPolicy: {
    readonly pureKeplerReference: "analytic_kepler";
    readonly numericalIntegrator: "convergence_cross_check_only";
    readonly quarantinedArtifactCannotYield: readonly ["MODEL_FAILURE"];
  };
  readonly generatorSources: readonly {
    readonly path: string;
    readonly sha256: string;
  }[];
  readonly artifacts: readonly RuntimeArtifactEntry[];
  readonly limitations: readonly string[];
}

export function roundForEvidence(value: number, digits = 9): number {
  if (!Number.isFinite(value)) throw new Error("NON_FINITE_EVIDENCE_VALUE");
  return Number(value.toFixed(digits));
}

function assertSha256(value: string | null, label: string): void {
  if (value !== null && !/^[a-f0-9]{64}$/.test(value)) throw new Error(`${label}_SHA256_INVALID`);
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) throw new Error(`${label}_NON_FINITE`);
}

export function assertEvidenceArtifact(value: ConservationEvidenceArtifact): void {
  if (value.schemaVersion !== CONSERVATION_EVIDENCE_SCHEMA) throw new Error("EVIDENCE_SCHEMA_INVALID");
  if (value.classifications.length === 0) throw new Error("EVIDENCE_CLASSIFICATION_MISSING");
  for (const source of value.sources) {
    assertSha256(source.sha256, source.id);
    if (source.classification === "diagnostic_reconstruction" && /measured/i.test(source.publicLabel)) {
      throw new Error("DIAGNOSTIC_RECONSTRUCTION_MISLABELED_MEASURED");
    }
  }

  if (value.scenario) {
    const expectedPeriapsis = value.scenario.semiMajorAxisM * (1 - value.scenario.eccentricity);
    const expectedApoapsis = value.scenario.semiMajorAxisM * (1 + value.scenario.eccentricity);
    if (Math.abs(value.scenario.periapsisRadiusM - expectedPeriapsis) > 1e-5) {
      throw new Error("PERIAPSIS_GEOMETRY_MISMATCH");
    }
    if (Math.abs(value.scenario.apoapsisRadiusM - expectedApoapsis) > 1e-5) {
      throw new Error("APOAPSIS_GEOMETRY_MISMATCH");
    }
    const crossesEarth = value.scenario.periapsisRadiusM < EARTH_RADIUS_M;
    if ((crossesEarth ? "crosses_earth" : "exterior_orbit") !== value.scenario.physicalDomain) {
      throw new Error("PHYSICAL_DOMAIN_MISMATCH");
    }
    if (crossesEarth && value.status !== "quarantined") throw new Error("EARTH_CROSSING_NOT_QUARANTINED");
  }

  if (value.interval) {
    if (value.trace.length !== value.interval.traceSampleCount) throw new Error("TRACE_SAMPLE_COUNT_MISMATCH");
    for (const sample of value.trace) {
      assertFinite(sample.orbitFraction, "ORBIT_FRACTION");
      assertFinite(sample.positionErrorKm, "POSITION_ERROR");
      sample.modelPositionKm.forEach((entry) => assertFinite(entry, "MODEL_POSITION"));
      sample.referencePositionKm.forEach((entry) => assertFinite(entry, "REFERENCE_POSITION"));
    }
  }

  if (value.metrics) {
    assertFinite(value.metrics.meanPositionErrorKm, "MEAN_POSITION_ERROR");
    assertFinite(value.metrics.maxPositionErrorKm, "MAX_POSITION_ERROR");
    assertFinite(value.metrics.maxEnergyDriftPct, "MAX_ENERGY_DRIFT");
    assertFinite(value.metrics.maxAngularMomentumDriftPct, "MAX_ANGULAR_MOMENTUM_DRIFT");
    if (value.metrics.evaluationSampleCount < value.trace.length) throw new Error("EVALUATION_SAMPLE_COUNT_INVALID");
  }

  if (value.legacyMetricAudit) {
    assertSha256(value.legacyMetricAudit.sourceSha256, "LEGACY_METRIC_AUDIT");
    if (value.legacyMetricAudit.disposition !== "rejected_not_imported") {
      throw new Error("LEGACY_METRIC_AUDIT_DISPOSITION_INVALID");
    }
    if (
      value.legacyMetricAudit.storedSummary.meanPositionErrorKm
        === value.legacyMetricAudit.recomputedFromDisplayedSeries.meanPositionErrorKm
      && value.legacyMetricAudit.storedSummary.maxPositionErrorKm
        === value.legacyMetricAudit.recomputedFromDisplayedSeries.maxPositionErrorKm
    ) {
      throw new Error("LEGACY_METRIC_AUDIT_HAS_NO_MISMATCH");
    }
  }

  if (value.status === "quarantined") {
    if (!value.quarantine) throw new Error("QUARANTINE_RECORD_MISSING");
    if (value.quarantine.forbiddenVerdicts[0] !== "MODEL_FAILURE") throw new Error("QUARANTINE_VERDICT_GATE_MISSING");
  } else if (value.quarantine) {
    throw new Error("UNEXPECTED_QUARANTINE_RECORD");
  }
}

export function assertManifest(value: ConservationManifest): void {
  if (value.schemaVersion !== CONSERVATION_MANIFEST_SCHEMA) throw new Error("MANIFEST_SCHEMA_INVALID");
  if (value.contractId !== "noether.conservation.v1") throw new Error("MANIFEST_CONTRACT_INVALID");
  if (value.authorityPolicy.pureKeplerReference !== "analytic_kepler") throw new Error("REFERENCE_AUTHORITY_INVALID");
  const paths = new Set<string>();
  for (const artifact of value.artifacts) {
    if (paths.has(artifact.runtimePath)) throw new Error("DUPLICATE_RUNTIME_ARTIFACT");
    paths.add(artifact.runtimePath);
    assertSha256(artifact.sha256, artifact.runtimePath);
    assertSha256(artifact.originalSha256, artifact.runtimePath);
    if (artifact.classifications.length === 0) throw new Error("RUNTIME_CLASSIFICATION_MISSING");
  }
  for (const source of value.generatorSources) assertSha256(source.sha256, source.path);
}
