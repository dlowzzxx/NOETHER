import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = resolve(here, "..");
const artifactRoot = join(appRoot, "training", "pinn-h3", "artifacts", "pinn-h3.v1");
const publicRoot = join(appRoot, "public");

const EXPECTED = Object.freeze({
  preregistration: "72d06f5b3ebd0cdd4f0da6717c134b5ef6a6cc01b58ced262cba64cde97f0d2d",
  dataset: "a6d5e366551c56f0553b4c3cf191728b0d39bd7a8fe0bf56e3557a1bb6168c27",
  evaluation: "3e40691a45820ec2dabbf80a0e9a3b387f3cb083e0866572a111708f9a81f266",
  exports: "9392ca84e95c6660df6c05d6756641046c228caa33ae6f88742a74ff6c312229",
  browser: "909525a26c0e86291244a6c8efb459711942979f5e780822b640e4068cd222b3",
});

function bytes(path) {
  return readFileSync(path);
}

function json(path) {
  return JSON.parse(bytes(path).toString("utf8"));
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function verifyRecord(path, record) {
  const content = bytes(path);
  assert.equal(content.byteLength, record.byte_length, `${path} byte length drifted`);
  assert.equal(sha256(content), record.sha256, `${path} SHA-256 drifted`);
}

export function verifyPinnH3SealedRun() {
  const checks = [];
  const check = (name, run) => {
    run();
    checks.push(name);
  };

  const evaluationManifest = json(join(artifactRoot, "evaluation", "evaluation-manifest.json"));
  const rawResults = json(join(artifactRoot, "evaluation", "raw-results.json"));
  const exportManifest = json(join(artifactRoot, "exports", "export-manifest.json"));
  const browserManifest = json(join(appRoot, "public", "data", "pinn-h3", "manifest.v1.json"));

  check("manifest chain remains pinned", () => {
    assert.equal(evaluationManifest.preregistration_sha256, EXPECTED.preregistration);
    assert.equal(evaluationManifest.dataset_manifest_sha256, EXPECTED.dataset);
    assert.equal(evaluationManifest.manifest_sha256, EXPECTED.evaluation);
    assert.equal(exportManifest.evaluation_manifest_sha256, EXPECTED.evaluation);
    assert.equal(exportManifest.manifest_sha256, EXPECTED.exports);
    assert.equal(browserManifest.export_manifest_sha256, EXPECTED.exports);
    assert.equal(browserManifest.manifest_sha256, EXPECTED.browser);
  });

  check("evaluation binds its raw result bytes", () => {
    assert.equal(evaluationManifest.artifacts.length, 1);
    const record = evaluationManifest.artifacts[0];
    verifyRecord(join(artifactRoot, ...record.relative_path.split("/")), record);
    assert.equal(rawResults.classification.classification, "STRUCTURED_ADVANTAGE");
  });

  check("all seeds and the frozen invalid-primary policy remain visible", () => {
    for (const seed of [17, 29, 43]) {
      const structured = rawResults.runs.structured[String(seed)];
      const baseline = rawResults.runs.baseline[String(seed)];
      assert.equal(structured.rollouts.length, 26);
      assert.equal(baseline.rollouts.length, 26);
      for (const run of [structured, baseline]) {
        assert.equal(run.rollouts.filter((rollout) => rollout.suite === "id").length, 16);
        assert.equal(run.rollouts.filter((rollout) => rollout.suite === "ood").length, 8);
        assert.equal(run.rollouts.filter((rollout) => rollout.suite === "control").length, 2);
      }
      assert.equal(structured.rollouts.filter((rollout) => rollout.metrics.event !== null).length, 0);
      assert.equal(baseline.rollouts.filter((rollout) => rollout.metrics.event?.kind === "escape").length, 6);
      assert.ok(Object.values(structured.primary_aggregates).every(Number.isFinite));
      assert.ok(Object.values(baseline.primary_aggregates).every((value) => value === null));
    }
  });

  check("all six training runs and their checkpoint bytes remain bound", () => {
    assert.equal(exportManifest.training_runs.length, 6);
    for (const run of exportManifest.training_runs) {
      const paddedSeed = String(run.model_seed).padStart(4, "0");
      const manifest = json(join(artifactRoot, "checkpoints", run.model_kind, `seed-${paddedSeed}`, "training-manifest.json"));
      assert.equal(manifest.manifest_sha256, run.training_manifest_sha256);
      assert.equal(manifest.model_kind, run.model_kind);
      assert.equal(manifest.model_seed, run.model_seed);
      assert.equal(manifest.checkpoints.length, 6);
      for (const record of manifest.checkpoints) {
        verifyRecord(join(artifactRoot, ...record.relative_path.split("/")), record);
      }
    }
  });

  check("all 36 browser exports remain byte-bound", () => {
    assert.equal(exportManifest.artifacts.length, 36);
    for (const record of exportManifest.artifacts) {
      verifyRecord(join(artifactRoot, ...record.relative_path.split("/")), record);
    }
  });

  check("the public bundle is exact and complete", () => {
    assert.equal(browserManifest.schema_version, "noether.pinn-h3-browser-bundle.v1");
    assert.equal(browserManifest.classification, "STRUCTURED_ADVANTAGE");
    assert.equal(browserManifest.records.length, 37);
    assert.equal(browserManifest.records.filter((record) => record.runtime_path.includes("/models/")).length, 36);
    for (const record of browserManifest.records) {
      verifyRecord(join(publicRoot, ...record.runtime_path.split("/")), record);
    }
  });

  return Object.freeze({
    checkCount: checks.length,
    checks: Object.freeze(checks),
    classification: rawResults.classification.classification,
    browserManifestSha256: browserManifest.manifest_sha256,
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = verifyPinnH3SealedRun();
  console.log(`PINN-H-3 sealed run verified: ${report.checkCount}/${report.checkCount} checks`);
  console.log(`classification=${report.classification}`);
  console.log(`browser_manifest_sha256=${report.browserManifestSha256}`);
}
