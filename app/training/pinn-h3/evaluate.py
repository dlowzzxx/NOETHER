"""Deferred evaluation and symmetric classification for PINN-H-3."""

from __future__ import annotations

import argparse
import json
import math
import platform
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from dataset import (
    PREREGISTRATION_PATH,
    ProtocolError,
    _manifest_hash,
    artifact_record,
    load_preregistration,
    read_json,
    resolve_artifact_root,
    verify_artifact_records,
    verify_dataset_manifest,
    verify_source_manifest,
    write_json_exclusive,
)


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _require_numpy():
    try:
        import numpy as np
    except ImportError as exc:
        raise ProtocolError("install the exact requirements.lock.txt before evaluation") from exc
    if np.__version__ != "2.3.5":
        raise ProtocolError(f"NumPy version mismatch: expected 2.3.5, got {np.__version__}")
    return np


def _load_npz(path: Path) -> dict[str, Any]:
    np = _require_numpy()
    try:
        with np.load(path, allow_pickle=False) as archive:
            return {name: archive[name].copy() for name in archive.files}
    except (OSError, ValueError) as exc:
        raise ProtocolError(f"cannot read verified dataset {path}: {exc}") from exc


def _load_training_run(
    config: dict[str, Any], artifact_root: Path, kind: str, seed: int
):
    from models import make_model, require_torch

    torch = require_torch()
    run_dir = (
        artifact_root
        / config["paths"]["checkpoint_directory"]
        / kind
        / f"seed-{seed:04d}"
    )
    manifest_path = run_dir / "training-manifest.json"
    manifest = read_json(manifest_path)
    if manifest.get("schema_version") != "pinn-h3.training-run.v1":
        raise ProtocolError(f"unexpected training manifest schema: {manifest_path}")
    if manifest.get("manifest_sha256") != _manifest_hash(manifest):
        raise ProtocolError(f"training manifest self-hash mismatch: {manifest_path}")
    if manifest.get("preregistration_sha256") != config["integrity"]["preregistration_sha256"]:
        raise ProtocolError(f"training run uses another preregistration: {manifest_path}")
    if manifest.get("model_kind") != kind or manifest.get("model_seed") != seed:
        raise ProtocolError(f"training run identity mismatch: {manifest_path}")
    records = manifest.get("checkpoints")
    if not isinstance(records, list):
        raise ProtocolError(f"training run lacks checkpoint records: {manifest_path}")
    verify_artifact_records(artifact_root, records)
    best_path = run_dir / "best.pt"
    if not any(record.get("relative_path") == best_path.relative_to(artifact_root).as_posix() for record in records):
        raise ProtocolError(f"best checkpoint is not bound by the training manifest: {best_path}")
    try:
        checkpoint = torch.load(best_path, map_location="cpu")
    except (OSError, RuntimeError) as exc:
        raise ProtocolError(f"cannot load best checkpoint {best_path}: {exc}") from exc
    if checkpoint.get("schema_version") != "pinn-h3.checkpoint.v1":
        raise ProtocolError(f"unexpected checkpoint schema: {best_path}")
    if checkpoint.get("preregistration_sha256") != config["integrity"]["preregistration_sha256"]:
        raise ProtocolError(f"checkpoint uses another preregistration: {best_path}")
    metadata = checkpoint.get("model", {})
    if metadata.get("model_kind") != kind or metadata.get("model_seed") != seed:
        raise ProtocolError(f"checkpoint identity mismatch: {best_path}")
    model = make_model(kind, seed)
    model.load_state_dict(checkpoint["model_state_dict"], strict=True)
    model.eval()
    return model, manifest, checkpoint


def _model_correction(kind: str, model: Any, q_numpy: Any):
    from models import model_correction_acceleration, require_torch

    torch = require_torch()
    q = torch.as_tensor(q_numpy, dtype=torch.float64, device="cpu")
    if kind == "structured":
        predicted = model_correction_acceleration(
            kind, model, q, create_graph=False
        )
    else:
        with torch.no_grad():
            predicted = model_correction_acceleration(
                kind, model, q, create_graph=False
            )
    return predicted.detach().cpu().numpy()


def _static_metrics(kind: str, model: Any, arrays: dict[str, Any]) -> dict[str, Any]:
    np = _require_numpy()
    from integrators import target_delta_potential
    from models import require_torch, structured_delta_potential

    predicted = _model_correction(kind, model, arrays["q"])
    error = predicted - arrays["correction_acceleration"]
    force_rmse = float(np.sqrt(np.mean(np.sum(error * error, axis=1))))
    potential_rmse: float | None = None
    potential_status = "not_applicable_direct_vector_field"
    if kind == "structured":
        torch = require_torch()
        radius = torch.as_tensor(
            arrays["radius"], dtype=torch.float64, device="cpu"
        )
        one = torch.ones((1,), dtype=torch.float64, device="cpu")
        with torch.no_grad():
            predicted_potential = structured_delta_potential(
                model, radius
            ).squeeze(1)
            anchor = structured_delta_potential(model, one).squeeze(0).squeeze(0)
        predicted_aligned = predicted_potential.detach().cpu().numpy() - float(anchor.item())
        target_aligned = target_delta_potential(arrays["radius"]) - float(
            target_delta_potential(1.0)
        )
        potential_rmse = float(
            np.sqrt(np.mean((predicted_aligned - target_aligned) ** 2))
        )
        potential_status = "measured"
    return {
        "correction_force_rmse": force_rmse,
        "aligned_potential_rmse": potential_rmse,
        "aligned_potential_status": potential_status,
    }


def _load_rollout_states(config: dict[str, Any], artifact_root: Path):
    np = _require_numpy()
    path = (
        artifact_root
        / config["paths"]["dataset_directory"]
        / "rollout-initial-conditions.json"
    )
    payload = read_json(path)
    if payload.get("schema_version") != "pinn-h3.rollout-initial-conditions.v1":
        raise ProtocolError("unexpected rollout initial-condition schema")
    if payload.get("preregistration_sha256") != config["integrity"]["preregistration_sha256"]:
        raise ProtocolError("rollout initial conditions use another preregistration")
    states = payload.get("states")
    if not isinstance(states, list) or len(states) != 26:
        raise ProtocolError("expected 16 ID + 8 OOD + 2 named-control rollout states")
    q = np.asarray([state["q"] for state in states], dtype=np.float64)
    p = np.asarray([state["p"] for state in states], dtype=np.float64)
    if q.shape != (26, 2) or p.shape != (26, 2):
        raise ProtocolError("rollout initial-condition arrays must have shape [26,2]")
    return states, q, p


def _event_before(events: list[Any], index: int, horizon_step: int):
    event = events[index]
    if event is not None and int(event["step"]) <= horizon_step:
        return event
    return None


def _trajectory_metrics(
    config: dict[str, Any], learned: dict[str, Any], reference: dict[str, Any], index: int
) -> dict[str, Any]:
    np = _require_numpy()
    from integrators import angular_momentum_numpy, target_energy_numpy

    output: dict[str, Any] = {
        "event": learned["events"][index],
        "reference_event": reference["events"][index],
        "horizons": {},
    }
    for periods in config["rollouts"]["report_at_base_periods"]:
        horizon = int(periods) * 4096
        learned_event = _event_before(learned["events"], index, horizon)
        reference_event = _event_before(reference["events"], index, horizon)
        q_model = learned["q"][: horizon + 1, index]
        p_model = learned["p"][: horizon + 1, index]
        q_reference = reference["q"][: horizon + 1, index]
        if (
            learned_event is not None
            or reference_event is not None
            or not np.all(np.isfinite(q_model))
            or not np.all(np.isfinite(p_model))
            or not np.all(np.isfinite(q_reference))
        ):
            output["horizons"][str(periods)] = {
                "status": "domain_stop_or_nonfinite",
                "position_error_mean": None,
                "position_error_rmse": None,
                "position_error_max": None,
                "true_target_energy_envelope": None,
                "absolute_angular_momentum_drift": None,
            }
            continue
        position_error = np.linalg.norm(q_model - q_reference, axis=1)
        energy = target_energy_numpy(q_model, p_model)
        angular = angular_momentum_numpy(q_model, p_model)
        output["horizons"][str(periods)] = {
            "status": "finite",
            "position_error_mean": float(np.mean(position_error)),
            "position_error_rmse": float(
                np.sqrt(np.mean(position_error * position_error))
            ),
            "position_error_max": float(np.max(position_error)),
            "true_target_energy_envelope": float(
                np.max(np.abs(energy - energy[0]))
            ),
            "absolute_angular_momentum_drift": float(
                np.max(np.abs(angular - angular[0]))
            ),
        }
    return output


def _reference_convergence(
    config: dict[str, Any], reference: dict[str, Any], crosscheck: dict[str, Any], states: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    np = _require_numpy()
    records: list[dict[str, Any]] = []
    for index, state in enumerate(states):
        horizons: dict[str, Any] = {}
        for periods in config["rollouts"]["report_at_base_periods"]:
            horizon = int(periods) * 4096
            difference = np.linalg.norm(
                reference["q"][: horizon + 1, index]
                - crosscheck["q"][: horizon + 1, index],
                axis=1,
            )
            if not np.all(np.isfinite(difference)):
                horizons[str(periods)] = {
                    "status": "domain_stop_or_nonfinite",
                    "position_separation_mean": None,
                    "position_separation_rmse": None,
                    "position_separation_max": None,
                }
            else:
                horizons[str(periods)] = {
                    "status": "finite",
                    "position_separation_mean": float(np.mean(difference)),
                    "position_separation_rmse": float(
                        np.sqrt(np.mean(difference * difference))
                    ),
                    "position_separation_max": float(np.max(difference)),
                }
        records.append({"rollout_id": state["id"], "horizons": horizons})
    return records


PRIMARY_FIELDS = {
    "rollout_position_rmse_at_20_periods": "position_error_rmse",
    "true_target_energy_envelope_at_20_periods": "true_target_energy_envelope",
    "absolute_angular_momentum_drift_at_20_periods": "absolute_angular_momentum_drift",
}


def _aggregate_seed_primary(rollouts: list[dict[str, Any]]) -> dict[str, Any]:
    np = _require_numpy()
    aggregates: dict[str, Any] = {}
    science_rollouts = [
        record for record in rollouts if record["suite"] in ("id", "ood")
    ]
    if len(science_rollouts) != 24:
        raise ProtocolError("classification requires exactly 16 ID + 8 OOD rollouts")
    for metric, field in PRIMARY_FIELDS.items():
        values = [record["metrics"]["horizons"]["20"][field] for record in science_rollouts]
        if any(value is None or not math.isfinite(float(value)) for value in values):
            aggregates[metric] = None
        else:
            aggregates[metric] = float(np.median(np.asarray(values, dtype=np.float64)))
    return aggregates


def _finite(value: Any) -> bool:
    return isinstance(value, (int, float)) and math.isfinite(float(value))


def _relative_advantage(candidate: Any, opponent: Any, fraction: float) -> bool:
    if _finite(candidate) and not _finite(opponent):
        return True
    if not _finite(candidate) or not _finite(opponent):
        return False
    return float(candidate) <= (1.0 - fraction) * float(opponent)


def _seed_win(candidate: Any, opponent: Any) -> bool:
    if _finite(candidate) and not _finite(opponent):
        return True
    if not _finite(candidate) or not _finite(opponent):
        return False
    return float(candidate) < float(opponent)


def classify(config: dict[str, Any], runs: dict[str, dict[str, Any]]) -> dict[str, Any]:
    np = _require_numpy()
    threshold = float(config["classification"]["minimum_relative_advantage"])
    seeds = [int(seed) for seed in config["training"]["model_seeds"]]
    required_wins = int(config["classification"]["per_metric_seed_wins_required"])
    detail: dict[str, Any] = {"metrics": {}}
    candidate_passes = {"structured": True, "baseline": True}
    for metric in config["classification"]["primary_long_horizon_metrics"]:
        seed_values: dict[str, list[Any]] = {
            kind: [runs[kind][str(seed)]["primary_aggregates"][metric] for seed in seeds]
            for kind in ("structured", "baseline")
        }
        medians: dict[str, Any] = {}
        for kind, values in seed_values.items():
            medians[kind] = (
                float(np.median(np.asarray(values, dtype=np.float64)))
                if all(_finite(value) for value in values)
                else None
            )
        seed_wins = {
            "structured": sum(
                _seed_win(left, right)
                for left, right in zip(seed_values["structured"], seed_values["baseline"])
            ),
            "baseline": sum(
                _seed_win(left, right)
                for left, right in zip(seed_values["baseline"], seed_values["structured"])
            ),
        }
        relative = {
            "structured": _relative_advantage(
                medians["structured"], medians["baseline"], threshold
            ),
            "baseline": _relative_advantage(
                medians["baseline"], medians["structured"], threshold
            ),
        }
        for kind in ("structured", "baseline"):
            candidate_passes[kind] = candidate_passes[kind] and relative[kind] and seed_wins[kind] >= required_wins
        detail["metrics"][metric] = {
            "per_seed": {kind: dict(zip(map(str, seeds), values)) for kind, values in seed_values.items()},
            "cross_seed_median": medians,
            "relative_advantage_at_least_10_percent": relative,
            "strict_seed_wins": seed_wins,
        }
    if candidate_passes["structured"] and candidate_passes["baseline"]:
        raise ProtocolError("symmetric classifier reached an impossible dual-advantage state")
    if candidate_passes["structured"]:
        classification = "STRUCTURED_ADVANTAGE"
    elif candidate_passes["baseline"]:
        classification = "BASELINE_ADVANTAGE"
    else:
        classification = "NON_DISCRIMINATING"
    detail["classification"] = classification
    detail["rule"] = config["classification"]
    return detail


def evaluate_all(config: dict[str, Any], artifact_root: Path) -> None:
    np = _require_numpy()
    from integrators import learned_kdk_numpy, target_reference_pair
    from models import configure_cpu_float64, require_torch, verify_numpy_evaluator_against_torch

    torch = require_torch()
    dataset_manifest = verify_dataset_manifest(config, artifact_root)
    source_manifest = verify_source_manifest(config, artifact_root)
    evaluation_dir = artifact_root / config["paths"]["evaluation_directory"]
    if evaluation_dir.exists():
        raise ProtocolError(
            f"evaluation directory exists; refusing overwrite or selective rerun: {evaluation_dir}"
        )
    evaluation_dir.mkdir(parents=True, exist_ok=False)

    static_data = {
        split: _load_npz(
            artifact_root
            / config["paths"]["dataset_directory"]
            / f"{split}.npz"
        )
        for split in config["metrics"]["static_splits"]
    }
    states, q0, p0 = _load_rollout_states(config, artifact_root)
    reference, crosscheck = target_reference_pair(config, q0, p0)
    convergence = _reference_convergence(config, reference, crosscheck, states)
    del crosscheck

    runs: dict[str, dict[str, Any]] = {"structured": {}, "baseline": {}}
    training_manifests: list[dict[str, Any]] = []
    for kind in ("structured", "baseline"):
        for seed in config["training"]["model_seeds"]:
            configure_cpu_float64(int(seed))
            model, training_manifest, checkpoint = _load_training_run(
                config, artifact_root, kind, int(seed)
            )
            if training_manifest.get("source_manifest_sha256") != source_manifest["manifest_sha256"]:
                raise ProtocolError(f"training run is not bound to current sources: {kind}/{seed}")
            if training_manifest.get("dataset_manifest_sha256") != dataset_manifest["manifest_sha256"]:
                raise ProtocolError(f"training run is not bound to current data: {kind}/{seed}")
            if checkpoint.get("dataset_manifest_sha256") != dataset_manifest["manifest_sha256"]:
                raise ProtocolError(f"best checkpoint is not bound to current data: {kind}/{seed}")
            if checkpoint.get("batch_schedule_sha256") != training_manifest.get("batch_schedule", {}).get("sha256"):
                raise ProtocolError(f"best checkpoint batch schedule mismatch: {kind}/{seed}")
            if int(checkpoint["training_step"]) != int(training_manifest["best_checkpoint"]["step"]):
                raise ProtocolError(f"best checkpoint step disagrees with training manifest: {kind}/{seed}")
            training_manifests.append(
                {
                    "model_kind": kind,
                    "model_seed": int(seed),
                    "training_manifest_sha256": training_manifest["manifest_sha256"],
                    "best_training_step": int(checkpoint["training_step"]),
                }
            )
            static_metrics = {
                split: _static_metrics(kind, model, arrays)
                for split, arrays in static_data.items()
            }
            guard = config["rollouts"]["inference_equivalence_guard"]
            equivalence = verify_numpy_evaluator_against_torch(
                kind,
                model,
                static_data["validation"]["q"][:64],
                absolute_tolerance=float(guard["absolute_tolerance"]),
                relative_tolerance=float(guard["relative_tolerance"]),
            )
            learned = learned_kdk_numpy(kind, model, q0, p0, config)
            rollout_records: list[dict[str, Any]] = []
            for index, state in enumerate(states):
                rollout_records.append(
                    {
                        "rollout_id": state["id"],
                        "suite": state["suite"],
                        "initial_condition": {"q": state["q"], "p": state["p"]},
                        "metrics": _trajectory_metrics(
                            config, learned, reference, index
                        ),
                    }
                )
            runs[kind][str(seed)] = {
                "model_kind": kind,
                "model_seed": int(seed),
                "static_metrics": static_metrics,
                "numpy_torch_inference_equivalence": equivalence,
                "rollouts": rollout_records,
                "primary_aggregates": _aggregate_seed_primary(rollout_records),
            }

    classification = classify(config, runs)
    raw_results: dict[str, Any] = {
        "schema_version": "pinn-h3.evaluation.v1",
        "preregistration_sha256": config["integrity"]["preregistration_sha256"],
        "source_manifest_sha256": source_manifest["manifest_sha256"],
        "dataset_manifest_sha256": dataset_manifest["manifest_sha256"],
        "created_utc": _utc_now(),
        "python_version": platform.python_version(),
        "numpy_version": np.__version__,
        "torch_version": str(torch.__version__),
        "device": "cpu",
        "dtype": "float64",
        "training_runs": training_manifests,
        "reference_convergence": convergence,
        "runs": runs,
        "classification": classification,
    }
    raw_path = evaluation_dir / "raw-results.json"
    write_json_exclusive(raw_path, raw_results)
    result_record = artifact_record(artifact_root, raw_path)
    manifest: dict[str, Any] = {
        "schema_version": "pinn-h3.evaluation-manifest.v1",
        "preregistration_sha256": config["integrity"]["preregistration_sha256"],
        "source_manifest_sha256": source_manifest["manifest_sha256"],
        "dataset_manifest_sha256": dataset_manifest["manifest_sha256"],
        "created_utc": _utc_now(),
        "python_version": platform.python_version(),
        "numpy_version": np.__version__,
        "torch_version": str(torch.__version__),
        "device": "cpu",
        "dtype": "float64",
        "model_id": "structured_delta_potential_mlp.v1 + unstructured_direct_acceleration_mlp.v1",
        "model_seed": "17,29,43",
        "training_step": "best-by-preregistered-validation",
        "classification": classification["classification"],
        "artifacts": [result_record],
        "manifest_sha256": "",
    }
    manifest["manifest_sha256"] = _manifest_hash(manifest)
    write_json_exclusive(evaluation_dir / "evaluation-manifest.json", manifest)
    print(
        f"Evaluation complete; classification={classification['classification']}; "
        f"manifest={manifest['manifest_sha256']}"
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Evaluate all six frozen PINN-H-3 v1 runs and apply the symmetric classifier."
    )
    parser.add_argument(
        "--config",
        default=str(PREREGISTRATION_PATH),
        help="Must resolve to this directory's preregistration.v1.json.",
    )
    parser.add_argument(
        "--artifact-root",
        default=None,
        help="If supplied, must exactly match the frozen artifact root.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser(
        "evaluate-all",
        help="Require all model/seed runs, report every raw metric, and classify once.",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        config = load_preregistration(args.config)
        artifact_root = resolve_artifact_root(config, args.artifact_root)
        if args.command != "evaluate-all":
            raise ProtocolError(f"unsupported command: {args.command}")
        evaluate_all(config, artifact_root)
        return 0
    except ProtocolError as exc:
        print(f"PINN-H-3 REFUSAL: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
