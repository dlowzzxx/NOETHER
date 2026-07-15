import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  CONSERVATION_EVIDENCE_SCHEMA,
  CONSERVATION_MANIFEST_SCHEMA,
  FIXED_HIGH_E_MODEL_SHA256,
  PARAMETRIC_MODEL_SHA256,
  TWO_PI,
  analyticKeplerState,
  assertEvidenceArtifact,
  assertFixedPinnExport,
  assertManifest,
  assertParametricPinnExport,
  buildConservationEvidenceBundle,
  fixedPinnParameterCount,
  normalizedAngularMomentum,
  normalizedEnergy,
  parametricPinnParameterCount,
  predictParametricPinn,
  type ConservationEvidenceArtifact,
  type ConservationEvidenceBundle,
  type ConservationManifest,
  type FixedPinnExport,
  type ParametricPinnExport,
} from "../lib/conservation/index.ts";

const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_ROOT = path.join(APP_ROOT, "public", "data", "pinn");
const MODEL_ROOT = path.join(DATA_ROOT, "models");
const EVIDENCE_ROOT = path.join(DATA_ROOT, "evidence");

async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await readFile(filePath, "utf8")) as T;
}

function sha256(content: Uint8Array | string): string {
  return createHash("sha256").update(content).digest("hex");
}

function closeTo(actual: number, expected: number, tolerance: number, label: string): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: expected ${expected}, got ${actual}`);
}

async function loadModels(): Promise<readonly [FixedPinnExport, ParametricPinnExport]> {
  return Promise.all([
    readJson<FixedPinnExport>(path.join(MODEL_ROOT, "highly_elliptical.v1.json")),
    readJson<ParametricPinnExport>(path.join(MODEL_ROOT, "parametric_kepler.v1.json")),
  ]);
}

const EVIDENCE_FILES: Readonly<Record<keyof ConservationEvidenceBundle, string>> = {
  fixedHighE: "fixed-high-e-analytic.v1.json",
  hybridInDomain: "hybrid-in-domain-analytic.v1.json",
  hybridOodPhysical: "hybrid-ood-e085-a45m-analytic.v1.json",
  legacyOodQuarantine: "quarantined-legacy-ood-e087-a24m.v1.json",
  diagnosticReconstructions: "legacy-diagnostic-reconstructions.v1.json",
};

test("pinned prior model files retain exact hashes and supported exported architectures", async () => {
  const fixedPath = path.join(MODEL_ROOT, "highly_elliptical.v1.json");
  const parametricPath = path.join(MODEL_ROOT, "parametric_kepler.v1.json");
  const [fixedBytes, parametricBytes, [fixedModel, parametricModel]] = await Promise.all([
    readFile(fixedPath),
    readFile(parametricPath),
    loadModels(),
  ]);
  assert.equal(sha256(fixedBytes), FIXED_HIGH_E_MODEL_SHA256);
  assert.equal(sha256(parametricBytes), PARAMETRIC_MODEL_SHA256);
  assertFixedPinnExport(fixedModel);
  assertParametricPinnExport(parametricModel);
  assert.equal(fixedPinnParameterCount(fixedModel), 14_084);
  assert.equal(parametricPinnParameterCount(parametricModel), 48_676);
  assert.equal(fixedModel.scenario.eccentricity, 0.7267551404931597);
  assert.deepEqual(parametricModel.parameter_bounds.eccentricity, [0, 0.8]);
  assert.deepEqual(parametricModel.parameter_bounds.semi_major_axis_m, [6_600_000, 45_000_000]);
});

test("checked-in evidence is an exact deterministic regeneration from pinned weights", async () => {
  const [fixedModel, parametricModel] = await loadModels();
  const regenerated = buildConservationEvidenceBundle(fixedModel, parametricModel);
  for (const [key, fileName] of Object.entries(EVIDENCE_FILES) as [keyof ConservationEvidenceBundle, string][]) {
    const checkedIn = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, fileName));
    assertEvidenceArtifact(checkedIn);
    // JSON has no signed zero; compare against the same canonical JSON representation
    // written by the deterministic generator.
    const canonicalRegeneration = JSON.parse(JSON.stringify(regenerated[key])) as ConservationEvidenceArtifact;
    assert.deepEqual(checkedIn, canonicalRegeneration, fileName);
  }
});

test("canonical corrected metrics are frozen and use analytic Kepler authority", async () => {
  const fixed = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, EVIDENCE_FILES.fixedHighE));
  const inDomain = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, EVIDENCE_FILES.hybridInDomain));
  const physicalOod = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, EVIDENCE_FILES.hybridOodPhysical));
  assert.equal(fixed.referenceAudit?.authority, "analytic_kepler");
  assert.equal(inDomain.referenceAudit?.velocityVerletRole, "convergence_cross_check_only");
  assert.equal(physicalOod.referenceAudit?.authority, "analytic_kepler");
  assert.equal(fixed.metrics?.evaluationSampleCount, 1_441);

  closeTo(fixed.metrics?.meanPositionErrorKm ?? -1, 7.076270, 1e-6, "fixed high-e mean error");
  closeTo(fixed.metrics?.maxPositionErrorKm ?? -1, 18.159267, 1e-6, "fixed high-e max error");
  closeTo(fixed.metrics?.maxEnergyDriftPct ?? -1, 0.683449, 1e-6, "fixed high-e energy drift");
  closeTo(fixed.metrics?.maxAngularMomentumDriftPct ?? -1, 0.121207, 1e-6, "fixed high-e momentum drift");

  closeTo(inDomain.metrics?.meanPositionErrorKm ?? -1, 2.268273, 1e-6, "hybrid in-domain mean error");
  closeTo(inDomain.metrics?.maxPositionErrorKm ?? -1, 5.391093, 1e-6, "hybrid in-domain max error");
  closeTo(physicalOod.metrics?.meanPositionErrorKm ?? -1, 4.956589, 1e-6, "hybrid physical OOD mean error");
  closeTo(physicalOod.metrics?.maxPositionErrorKm ?? -1, 11.630155, 1e-6, "hybrid physical OOD max error");

  assert.equal(fixed.scenario?.trainingRelation, "fitted_scenario");
  assert.equal(inDomain.scenario?.trainingRelation, "in_domain");
  assert.equal(physicalOod.scenario?.trainingRelation, "out_of_domain");
  assert.equal(physicalOod.scenario?.physicalDomain, "exterior_orbit");
  closeTo(physicalOod.scenario?.periapsisAltitudeKm ?? -1, 379, 1e-9, "physical OOD periapsis altitude");
});

test("legacy fixed summary is rejected because it does not aggregate its displayed series", async () => {
  const fixed = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, EVIDENCE_FILES.fixedHighE));
  const audit = fixed.legacyMetricAudit;
  assert.ok(audit);
  assert.equal(audit.disposition, "rejected_not_imported");
  assert.equal(audit.sourceSha256, "2e2d5dd8fe089a2868160dcdba00125f96254740858037dccd4ee98f390d0dee");
  assert.equal(audit.displayedSeriesSampleCount, 720);
  assert.deepEqual(audit.storedSummary, { meanPositionErrorKm: 5.927, maxPositionErrorKm: 42.9521 });
  closeTo(audit.recomputedFromDisplayedSeries.meanPositionErrorKm, 8.347480416666663, 1e-12, "legacy displayed mean");
  assert.equal(audit.recomputedFromDisplayedSeries.maxPositionErrorKm, 66.81);
  assert.notDeepEqual(audit.storedSummary, audit.recomputedFromDisplayedSeries);
});

test("legacy e=.87 headline is quarantined as domain and benchmark failure", async () => {
  const legacy = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, EVIDENCE_FILES.legacyOodQuarantine));
  assert.equal(legacy.status, "quarantined");
  assert.equal(legacy.scenario?.physicalDomain, "crosses_earth");
  closeTo(legacy.scenario?.periapsisAltitudeKm ?? 0, -3197.18, 1e-9, "legacy periapsis altitude");
  assert.deepEqual(legacy.quarantine?.forbiddenVerdicts, ["MODEL_FAILURE"]);
  assert.equal(legacy.quarantine?.legacyClaim.reportedMeanPositionErrorKm, 173.0102);
  assert.equal(legacy.quarantine?.legacyClaim.reportedMaxPositionErrorKm, 1462.7374);
  const endpoint = legacy.quarantine?.endpointAudit;
  assert.ok(endpoint);
  closeTo(endpoint.correctedModelVsAnalyticKm, 1.012489, 1e-6, "corrected exported model endpoint error");
  closeTo(endpoint.legacyBrowserModelVsAnalyticKm, 1.016019, 1e-6, "legacy browser model endpoint error");
  closeTo(endpoint.coarseReferenceVsAnalyticKm, 1463.753015, 1e-6, "coarse reference endpoint error");
  closeTo(endpoint.legacyBrowserModelVsCoarseReferenceKm, 1462.737443, 1e-6, "legacy headline endpoint error");
  assert.ok(endpoint.coarseReferenceVsAnalyticKm > 1_400);
  assert.ok(endpoint.correctedModelVsAnalyticKm < 2);
  assert.ok(legacy.limitations.some((item) => /final tanh/i.test(item)));
});

test("analytic Kepler closes and fixed-step Verlet is only a converging cross-check", async () => {
  for (const eccentricity of [0, 0.72, 0.85, 0.87]) {
    const start = analyticKeplerState(0, eccentricity);
    const end = analyticKeplerState(TWO_PI, eccentricity);
    closeTo(end.x, start.x, 2e-15, `e=${eccentricity} closure x`);
    closeTo(end.y, start.y, 3e-15, `e=${eccentricity} closure y`);
    closeTo(end.vx, start.vx, 3e-14, `e=${eccentricity} closure vx`);
    closeTo(end.vy, start.vy, 3e-14, `e=${eccentricity} closure vy`);
    closeTo(normalizedEnergy(end), -0.5, 2e-14, `e=${eccentricity} exact energy`);
    closeTo(normalizedAngularMomentum(end), Math.sqrt(1 - eccentricity ** 2), 2e-14, `e=${eccentricity} exact momentum`);
  }
  const legacy = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, EVIDENCE_FILES.legacyOodQuarantine));
  const convergence = legacy.referenceAudit?.convergence ?? [];
  assert.deepEqual(convergence.map((item) => item.stepsPerOrbit), [4_320, 20_000, 100_000]);
  assert.ok(convergence[0].endpointPositionErrorKm > convergence[1].endpointPositionErrorKm);
  assert.ok(convergence[1].endpointPositionErrorKm > convergence[2].endpointPositionErrorKm);
  assert.equal(legacy.referenceAudit?.velocityVerletRole, "convergence_cross_check_only");
});

test("corrected parametric inference follows training architecture and preserves legacy path only for audit", async () => {
  const [, model] = await loadModels();
  const corrected = predictParametricPinn(model, TWO_PI, 0.87, 24_414_000, "training_architecture");
  const legacy = predictParametricPinn(model, TWO_PI, 0.87, 24_414_000, "legacy_browser_port");
  assert.notDeepEqual(corrected, legacy);
  closeTo(corrected.x * 24_414, 3173.760132, 1e-6, "corrected endpoint x km");
  closeTo(corrected.y * 24_414, -1.010717, 1e-6, "corrected endpoint y km");
  closeTo(legacy.x * 24_414, 3173.725947, 1e-6, "legacy endpoint x km");
  closeTo(legacy.y * 24_414, -1.011656, 1e-6, "legacy endpoint y km");
});

test("diagnostic reconstructions cannot be mislabeled as measured exports", async () => {
  const diagnostics = await readJson<ConservationEvidenceArtifact>(
    path.join(EVIDENCE_ROOT, EVIDENCE_FILES.diagnosticReconstructions),
  );
  assert.equal(diagnostics.status, "provenance_only");
  assert.deepEqual(diagnostics.classifications, ["diagnostic_reconstruction", "synthetic"]);
  assert.equal(diagnostics.trace.length, 0);
  assert.equal(diagnostics.metrics, null);
  assert.equal(diagnostics.sources.length, 4);
  assert.ok(diagnostics.sources.every((source) => source.publicLabel === "DIAGNOSTIC RECONSTRUCTION"));
  const mislabeled = structuredClone(diagnostics) as ConservationEvidenceArtifact;
  (mislabeled.sources[0] as { publicLabel: string }).publicLabel = "MEASURED EXPORT";
  assert.throws(() => assertEvidenceArtifact(mislabeled), /DIAGNOSTIC_RECONSTRUCTION_MISLABELED_MEASURED/);
});

test("Earth-crossing scenarios cannot escape quarantine", async () => {
  const legacy = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, EVIDENCE_FILES.legacyOodQuarantine));
  const unsafe = structuredClone(legacy) as ConservationEvidenceArtifact;
  (unsafe as { status: string }).status = "canonical";
  (unsafe as { quarantine: null }).quarantine = null;
  assert.throws(() => assertEvidenceArtifact(unsafe), /EARTH_CROSSING_NOT_QUARANTINED/);
});

test("manifest hashes every selected runtime artifact and pins generator provenance", async () => {
  const manifest = await readJson<ConservationManifest>(path.join(EVIDENCE_ROOT, "manifest.v1.json"));
  assert.equal(manifest.schemaVersion, CONSERVATION_MANIFEST_SCHEMA);
  assertManifest(manifest);
  assert.equal(manifest.artifacts.length, 7);
  assert.deepEqual(manifest.authorityPolicy.quarantinedArtifactCannotYield, ["MODEL_FAILURE"]);
  for (const artifact of manifest.artifacts) {
    const diskPath = path.join(APP_ROOT, "public", artifact.runtimePath.replace(/^\/data\//, "data/"));
    const bytes = await readFile(diskPath);
    assert.equal(sha256(bytes), artifact.sha256, artifact.runtimePath);
    assert.equal(bytes.byteLength, artifact.byteLength, artifact.runtimePath);
    assert.ok(artifact.classifications.length > 0, artifact.runtimePath);
  }
  for (const source of manifest.generatorSources) {
    const bytes = await readFile(path.join(path.dirname(APP_ROOT), source.path));
    assert.equal(sha256(bytes), source.sha256, source.path);
  }
  const manifestText = await readFile(path.join(EVIDENCE_ROOT, "manifest.v1.json"), "utf8");
  assert.doesNotMatch(manifestText, /Hamiltonian neural network|symplectic PINN|discovered gravity|validated truth/i);
});

test("decimated trace errors remain internally consistent with their displayed coordinates", async () => {
  for (const fileName of Object.values(EVIDENCE_FILES).filter((name) => !name.startsWith("legacy-diagnostic"))) {
    const artifact = await readJson<ConservationEvidenceArtifact>(path.join(EVIDENCE_ROOT, fileName));
    assert.equal(artifact.schemaVersion, CONSERVATION_EVIDENCE_SCHEMA);
    for (const sample of artifact.trace) {
      const displayedError = Math.hypot(
        sample.modelPositionKm[0] - sample.referencePositionKm[0],
        sample.modelPositionKm[1] - sample.referencePositionKm[1],
      );
      closeTo(sample.positionErrorKm, displayedError, 2e-6, `${fileName} displayed error`);
    }
  }
});

test("pure conservation audit modules have no network, AI SDK, training, or GPU dependency", async () => {
  const names = ["contracts.ts", "analytic-kepler.ts", "fixed-pinn.ts", "parametric-pinn.ts", "reference-audit.ts"];
  const sources = await Promise.all(names.map((name) => readFile(path.join(APP_ROOT, "lib", "conservation", name), "utf8")));
  for (const [index, source] of sources.entries()) {
    assert.equal(/fetch\s*\(|from\s+["']openai["']|torch\.|cuda|child_process|https?:\/\//i.test(source), false, names[index]);
  }
});
