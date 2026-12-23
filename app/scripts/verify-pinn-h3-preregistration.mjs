import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = resolve(here, "..");
const protocolRoot = join(appRoot, "training", "pinn-h3");
const preregistrationPath = join(protocolRoot, "preregistration.v1.json");

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function preregistrationDigest(rawText) {
  const expression = /(\"preregistration_sha256\"\s*:\s*\")[^\"]*(\")/g;
  const matches = [...rawText.matchAll(expression)];
  assert.equal(matches.length, 1, "exactly one preregistration_sha256 JSON field is required");
  const normalized = rawText.replace(
    expression,
    `$1${"0".repeat(64)}$2`,
  );
  return sha256(Buffer.from(normalized, "utf8"));
}

function parameterCount(widths) {
  return widths.slice(0, -1).reduce(
    (total, width, index) => total + width * widths[index + 1] + widths[index + 1],
    0,
  );
}

function walkFiles(root) {
  if (!existsSync(root)) return [];
  const output = [];
  for (const name of readdirSync(root)) {
    const path = join(root, name);
    if (statSync(path).isDirectory()) output.push(...walkFiles(path));
    else output.push(path);
  }
  return output;
}

export function verifyPinnH3Preregistration() {
  const checks = [];
  const check = (name, run) => {
    run();
    checks.push(name);
  };

  const raw = readFileSync(preregistrationPath, "utf8");
  const protocol = JSON.parse(raw);

  check("frozen protocol identity", () => {
    assert.equal(protocol.schema_version, "pinn-h3.preregistration.v1");
    assert.equal(protocol.status, "FROZEN_BEFORE_DATA_GENERATION_OR_OUTCOME_INSPECTION");
    assert.equal(protocol.training.post_preregistration_tuning, false);
  });

  check("raw-file preregistration hash", () => {
    assert.match(protocol.integrity.preregistration_sha256, /^[a-f0-9]{64}$/);
    assert.equal(protocol.integrity.preregistration_sha256, preregistrationDigest(raw));
    assert.match(protocol.integrity.hash_scope, /Raw UTF-8/);
    assert.match(protocol.integrity.hash_scope, /64 ASCII zero bytes/);
  });

  check("synthetic target and aligned potential", () => {
    assert.equal(protocol.physics.mu, 1);
    assert.equal(protocol.physics.reference_radius_r0, 1);
    assert.equal(protocol.physics.epsilon, 0.1);
    assert.equal(protocol.physics.target_acceleration, "a*(q) = -q / ||q||^3.1");
    assert.equal(protocol.physics.target_potential, "V*(r) = -1 / (1.1 * r^1.1)");
    assert.match(protocol.physics.target_correction_potential, /1\/r - 1\/\(1\.1\*r\^1\.1\)/);
  });

  check("structured model exact architecture", () => {
    const model = protocol.models.structured;
    assert.deepEqual(model.network.layers, [1, 32, 32, 1]);
    assert.equal(model.network.activation, "tanh");
    assert.equal(parameterCount(model.network.layers), 1153);
    assert.equal(model.network.parameter_count, 1153);
    assert.match(model.correction_acceleration, /-grad_q/);
    assert.match(model.rollout, /kick-drift-kick/);
  });

  check("baseline exact parameter match", () => {
    const model = protocol.models.baseline;
    assert.deepEqual(model.network.layers, [2, 31, 31, 2]);
    assert.equal(model.network.activation, "tanh");
    assert.equal(parameterCount(model.network.layers), 1149);
    assert.equal(model.network.parameter_count, 1149);
    assert.equal(protocol.models.parameter_count_difference, 4);
    assert.match(model.fairness_note, /not required to lose/);
    assert.match(model.fairness_note, /not described as Hamiltonian or symplectic/);
  });

  check("deterministic split seeds and counts", () => {
    const expected = {
      train: [1601, 4096, [0.6, 1.6]],
      validation: [1602, 1024, [0.6, 1.6]],
      id_test: [1603, 2048, [0.6, 1.6]],
      inner_ood_test: [1604, 2048, [0.42, 0.58]],
      outer_ood_test: [1605, 2048, [1.65, 2.0]],
    };
    for (const [name, [seed, count, radius]] of Object.entries(expected)) {
      assert.equal(protocol.data.splits[name].seed, seed);
      assert.equal(protocol.data.splits[name].count, count);
      assert.deepEqual(protocol.data.splits[name].radius, radius);
    }
    assert.match(protocol.data.sampler, /Latin hypercube/);
    assert.match(protocol.data.sampler, /PCG64/);
    assert.deepEqual(protocol.data.common_ranges.radial_speed_over_target_circular_speed, [-0.25, 0.25]);
    assert.deepEqual(protocol.data.common_ranges.tangential_speed_over_target_circular_speed, [0.75, 1.25]);
  });

  check("rollout suites and controls", () => {
    assert.equal(protocol.rollouts.id.count, 16);
    assert.deepEqual(protocol.rollouts.id.radii, [0.7, 0.9, 1.1, 1.35]);
    assert.deepEqual(protocol.rollouts.id.angles_rad, [0, Math.PI / 3]);
    assert.deepEqual(protocol.rollouts.id.tangential_speed_over_target_circular_speed, [0.85, 1.08]);
    assert.equal(protocol.rollouts.ood.count, 8);
    assert.deepEqual(protocol.rollouts.ood.radii, [0.48, 0.54, 1.75, 1.95]);
    assert.deepEqual(protocol.rollouts.ood.angles_rad, [Math.PI / 7, 5 * Math.PI / 7]);
    assert.deepEqual(protocol.rollouts.named_controls[0].q, [1, 0]);
    assert.deepEqual(protocol.rollouts.named_controls[0].p, [0, 1]);
    assert.deepEqual(protocol.rollouts.named_controls[1].q, [0.6, 0]);
    assert.ok(Math.abs(protocol.rollouts.named_controls[1].p[1] - Math.sqrt(7 / 3)) < 1e-15);
  });

  check("fixed rollout numerics", () => {
    assert.equal(protocol.rollouts.duration_base_periods, 20);
    assert.deepEqual(protocol.rollouts.report_at_base_periods, [1, 5, 20]);
    assert.ok(Math.abs(protocol.rollouts.learned_dt - 2 * Math.PI / 4096) < 1e-18);
    assert.ok(Math.abs(protocol.rollouts.target_reference_dt - 2 * Math.PI / 32768) < 1e-18);
    assert.ok(Math.abs(protocol.rollouts.target_reference_crosscheck_dt - 2 * Math.PI / 65536) < 1e-18);
    assert.equal(protocol.rollouts.integrator, "fixed-step kick-drift-kick");
    assert.match(protocol.rollouts.learned_inference_backend, /NumPy 2\.3\.5 CPU float64/);
    assert.match(protocol.rollouts.structured_numpy_derivative, /Analytic chain rule/);
    assert.equal(protocol.rollouts.inference_equivalence_guard.absolute_tolerance, 1e-12);
    assert.equal(protocol.rollouts.inference_equivalence_guard.relative_tolerance, 1e-12);
    assert.match(protocol.rollouts.inference_equivalence_guard.probe_states, /first 64 frozen validation/);
    assert.equal(protocol.rollouts.event_reporting.collision_radius_le, 0.25);
    assert.equal(protocol.rollouts.event_reporting.escape_radius_ge, 8);
    assert.match(protocol.rollouts.event_reporting.boundary_provenance, /inherited/i);
    assert.match(protocol.rollouts.event_reporting.boundary_provenance, /not tuned/i);
  });

  check("CPU float64 pinned runtime", () => {
    assert.equal(protocol.training.device, "cpu");
    assert.equal(protocol.training.dtype, "float64");
    assert.equal(protocol.training.runtime.python_preflight, "3.12.13");
    assert.equal(protocol.training.runtime.numpy, "2.3.5");
    assert.equal(protocol.training.runtime.torch, "2.7.0");
    assert.equal(protocol.training.runtime.torch_build, "cpu-only");
    assert.equal(protocol.training.runtime.cuda_runtime, null);
  });

  check("training schedule and shared batches", () => {
    assert.deepEqual(protocol.training.model_seeds, [17, 29, 43]);
    assert.equal(protocol.training.steps, 4000);
    assert.equal(protocol.training.batch_size, 512);
    assert.equal(protocol.training.optimizer, "Adam");
    assert.equal(protocol.training.learning_rate_initial, 1e-3);
    assert.equal(protocol.training.learning_rate_final, 1e-5);
    assert.equal(protocol.training.gradient_clip_global_norm, 1);
    assert.equal(protocol.training.validation_every_steps, 100);
    assert.deepEqual(protocol.training.fixed_checkpoints, [0, 250, 1000, 2000, 4000]);
    assert.match(protocol.training.best_checkpoint, /lowest full-validation/);
    assert.match(protocol.training.best_checkpoint, /earliest step/);
    assert.match(protocol.training.batch_indices, /identical/);
  });

  check("metrics are explicit and baseline potential stays N-A", () => {
    assert.deepEqual(protocol.metrics.static_splits, [
      "train", "validation", "id_test", "inner_ood_test", "outer_ood_test",
    ]);
    assert.match(protocol.metrics.correction_force_rmse_definition, /sqrt/);
    assert.match(protocol.metrics.aligned_potential_error, /baseline is NOT assigned a scalar potential/);
    assert.deepEqual(protocol.classification.primary_long_horizon_metrics, [
      "rollout_position_rmse_at_20_periods",
      "true_target_energy_envelope_at_20_periods",
      "absolute_angular_momentum_drift_at_20_periods",
    ]);
    assert.equal(protocol.metrics.all_raw_per_seed_visible, true);
  });

  check("symmetric 10 percent all-three two-of-three classifier", () => {
    assert.equal(protocol.classification.minimum_relative_advantage, 0.1);
    assert.equal(protocol.classification.per_metric_seed_wins_required, 2);
    assert.equal(protocol.classification.seeds_total, 3);
    assert.match(protocol.classification.structured_advantage, /all three/);
    assert.match(protocol.classification.structured_advantage, /2 of 3/);
    assert.match(protocol.classification.baseline_advantage, /exact same/);
    assert.equal(protocol.classification.otherwise, "NON_DISCRIMINATING");
    assert.match(protocol.classification.invalid_rollout_aggregation, /any one of the 24/);
    assert.match(protocol.classification.invalid_rollout_aggregation, /no rollout is dropped/i);
    assert.match(protocol.classification.invalid_primary_policy, /collision, escape, or non-finite/);
  });

  check("exact source set exists", () => {
    const expected = [
      "preregistration.v1.json", "README.md", "requirements.lock.txt", "dataset.py",
      "models.py", "integrators.py", "train.py", "evaluate.py", "export.py",
    ];
    assert.deepEqual(protocol.integrity.required_source_files, expected);
    for (const name of expected) assert.equal(existsSync(join(protocolRoot, name)), true, name);
  });

  check("every non-self scientific source is frozen before data", () => {
    const expected = protocol.integrity.required_source_files.filter(
      (name) => name !== "preregistration.v1.json",
    );
    assert.deepEqual(Object.keys(protocol.integrity.frozen_source_sha256), expected);
    for (const name of expected) {
      const recorded = protocol.integrity.frozen_source_sha256[name];
      assert.match(recorded, /^[a-f0-9]{64}$/, `${name} must have a final SHA-256`);
      assert.equal(recorded, sha256(readFileSync(join(protocolRoot, name))), `${name} drifted after freeze`);
    }
    assert.match(protocol.integrity.source_hash_policy, /normalized self-hash/);
    assert.match(protocol.integrity.source_hash_policy, /exact raw-file SHA-256/);
  });

  check("artifact provenance is scoped by stage", () => {
    const stages = protocol.artifacts.required_provenance_by_stage;
    assert.deepEqual(Object.keys(stages), ["source", "dataset", "training", "evaluation", "export"]);
    assert.ok(!stages.dataset.includes("model_seed"));
    assert.ok(stages.training.includes("model_seed"));
    assert.ok(stages.training.includes("checkpoints"));
    assert.ok(stages.evaluation.includes("classification"));
    assert.deepEqual(protocol.artifacts.artifact_record_fields, ["relative_path", "sha256", "byte_length"]);
  });

  check("requirements are exact and unhashed honestly", () => {
    const requirements = readFileSync(join(protocolRoot, "requirements.lock.txt"), "utf8");
    assert.match(requirements, /^numpy==2\.3\.5$/m);
    assert.match(requirements, /^torch==2\.7\.0$/m);
    assert.match(requirements, /download\.pytorch\.org\/whl\/cpu/);
    assert.doesNotMatch(requirements, /--hash=/);
    assert.match(requirements, /inventing hashes would be false provenance/);
  });

  check("scripts contain refusal and manifest hooks", () => {
    const scripts = Object.fromEntries(
      ["dataset.py", "models.py", "integrators.py", "train.py", "evaluate.py", "export.py"]
        .map((name) => [name, readFileSync(join(protocolRoot, name), "utf8")]),
    );
    for (const [name, source] of Object.entries(scripts)) {
      assert.match(source, /argparse\.ArgumentParser/, `${name} must expose --help`);
      assert.match(source, /load_preregistration/, `${name} must bind to the frozen protocol`);
      assert.match(source, /ProtocolError/, `${name} must have a refusal path`);
    }
    assert.match(scripts["dataset.py"], /PCG64/);
    assert.match(scripts["dataset.py"], /refusing artifact path/);
    assert.match(scripts["train.py"], /CosineAnnealingLR/);
    assert.match(scripts["train.py"], /clip_grad_norm_/);
    assert.match(scripts["evaluate.py"], /STRUCTURED_ADVANTAGE/);
    assert.match(scripts["evaluate.py"], /BASELINE_ADVANTAGE/);
    assert.match(scripts["evaluate.py"], /NON_DISCRIMINATING/);
    assert.match(scripts["export.py"], /checkpoint_sha256/);
  });

  check("no positive SympNet claim", () => {
    const readme = readFileSync(join(protocolRoot, "README.md"), "utf8");
    assert.match(readme, /not a SympNet reproduction/);
    assert.ok(protocol.scope.forbidden_claims.includes("SympNet"));
    for (const name of ["models.py", "integrators.py", "train.py", "evaluate.py", "export.py"]) {
      assert.doesNotMatch(readFileSync(join(protocolRoot, name), "utf8"), /class\s+SympNet|model_id.*sympnet/i);
    }
  });

  const outcomeArtifacts = walkFiles(protocolRoot).filter((path) => {
    const artifactPath = relative(protocolRoot, path).replaceAll("\\", "/");
    return /^artifacts\/pinn-h3\.v1\/(?:checkpoints|evaluation|exports)\//u.test(artifactPath)
      || /\.(?:pt|pth|onnx)$/iu.test(artifactPath)
      || /(?:raw-results|evaluation-manifest|export-manifest)\.json$/iu.test(artifactPath);
  });
  check("no checkpoint, evaluation, or export outcomes exist", () => {
    assert.deepEqual(outcomeArtifacts.map((path) => relative(protocolRoot, path)), []);
  });

  return {
    preregistrationSha256: protocol.integrity.preregistration_sha256,
    checks,
    checkCount: checks.length,
    resultArtifactsPresent: outcomeArtifacts.length > 0,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = verifyPinnH3Preregistration();
  console.log(`PINN-H-3 preregistration verified: ${report.checkCount}/${report.checkCount} checks`);
  console.log(`preregistration_sha256=${report.preregistrationSha256}`);
  console.log("No checkpoint, evaluation, or export outcomes exist. Frozen data artifacts may exist.");
}
