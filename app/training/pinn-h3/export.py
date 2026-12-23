"""Deferred, provenance-bound JSON export for preregistered PINN-H-3 checkpoints."""

from __future__ import annotations

import argparse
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


def _verify_evaluation(config: dict[str, Any], artifact_root: Path) -> dict[str, Any]:
    evaluation_dir = artifact_root / config["paths"]["evaluation_directory"]
    manifest = read_json(evaluation_dir / "evaluation-manifest.json")
    if manifest.get("schema_version") != "pinn-h3.evaluation-manifest.v1":
        raise ProtocolError("unexpected evaluation-manifest schema")
    if manifest.get("manifest_sha256") != _manifest_hash(manifest):
        raise ProtocolError("evaluation-manifest self-hash mismatch")
    if manifest.get("preregistration_sha256") != config["integrity"]["preregistration_sha256"]:
        raise ProtocolError("evaluation belongs to another preregistration")
    records = manifest.get("artifacts")
    if not isinstance(records, list):
        raise ProtocolError("evaluation manifest has no artifact records")
    verify_artifact_records(artifact_root, records)
    return manifest


def _training_manifest(
    config: dict[str, Any], artifact_root: Path, kind: str, seed: int
) -> tuple[Path, dict[str, Any]]:
    run_dir = (
        artifact_root
        / config["paths"]["checkpoint_directory"]
        / kind
        / f"seed-{seed:04d}"
    )
    manifest = read_json(run_dir / "training-manifest.json")
    if manifest.get("schema_version") != "pinn-h3.training-run.v1":
        raise ProtocolError(f"unexpected training-manifest schema for {kind}/{seed}")
    if manifest.get("manifest_sha256") != _manifest_hash(manifest):
        raise ProtocolError(f"training-manifest self-hash mismatch for {kind}/{seed}")
    if manifest.get("preregistration_sha256") != config["integrity"]["preregistration_sha256"]:
        raise ProtocolError(f"training run uses another preregistration: {kind}/{seed}")
    records = manifest.get("checkpoints")
    if not isinstance(records, list):
        raise ProtocolError(f"training manifest has no checkpoint records: {kind}/{seed}")
    verify_artifact_records(artifact_root, records)
    return run_dir, manifest


def _checkpoint_to_export(
    config: dict[str, Any],
    checkpoint_path: Path,
    checkpoint_sha256: str,
    *,
    dataset_manifest_sha256: str,
    batch_schedule_sha256: str,
    training_manifest_sha256: str,
) -> dict[str, Any]:
    from models import make_model, require_torch

    torch = require_torch()
    try:
        checkpoint = torch.load(checkpoint_path, map_location="cpu")
    except (OSError, RuntimeError) as exc:
        raise ProtocolError(f"cannot load checkpoint {checkpoint_path}: {exc}") from exc
    if checkpoint.get("schema_version") != "pinn-h3.checkpoint.v1":
        raise ProtocolError(f"unexpected checkpoint schema: {checkpoint_path}")
    if checkpoint.get("preregistration_sha256") != config["integrity"]["preregistration_sha256"]:
        raise ProtocolError(f"checkpoint uses another preregistration: {checkpoint_path}")
    if checkpoint.get("dataset_manifest_sha256") != dataset_manifest_sha256:
        raise ProtocolError(f"checkpoint uses another dataset: {checkpoint_path}")
    if checkpoint.get("batch_schedule_sha256") != batch_schedule_sha256:
        raise ProtocolError(f"checkpoint uses another batch schedule: {checkpoint_path}")
    metadata = checkpoint.get("model", {})
    kind = metadata.get("model_kind")
    seed = metadata.get("model_seed")
    if kind not in ("structured", "baseline") or seed not in (17, 29, 43):
        raise ProtocolError(f"checkpoint has invalid model identity: {checkpoint_path}")
    model = make_model(kind, int(seed))
    model.load_state_dict(checkpoint["model_state_dict"], strict=True)
    layers: list[dict[str, Any]] = []
    for module in model:
        if isinstance(module, torch.nn.Linear):
            layers.append(
                {
                    "type": "linear",
                    "weight": module.weight.detach().cpu().numpy().tolist(),
                    "bias": module.bias.detach().cpu().numpy().tolist(),
                }
            )
        elif isinstance(module, torch.nn.Tanh):
            layers.append({"type": "tanh"})
        else:
            raise ProtocolError(f"unexportable module type: {type(module).__name__}")
    return {
        "schema_version": "pinn-h3.browser-model.v1",
        "preregistration_sha256": config["integrity"]["preregistration_sha256"],
        "checkpoint_sha256": checkpoint_sha256,
        "training_manifest_sha256": training_manifest_sha256,
        "dataset_manifest_sha256": dataset_manifest_sha256,
        "batch_schedule_sha256": batch_schedule_sha256,
        "checkpoint_file": checkpoint_path.name,
        "training_step": int(checkpoint["training_step"]),
        "validation_force_mse": checkpoint.get("validation_force_mse"),
        "model": metadata,
        "source_dtype": "float64",
        "browser_evaluation": "deterministic dense layers and tanh; structured force requires the analytic radial derivative of this scalar network",
        "layers": layers,
        "claims": {
            "sympnet": false,
            "exact_energy_conservation": false,
            "baseline_is_hamiltonian": false,
        },
    }


def export_all(config: dict[str, Any], artifact_root: Path) -> None:
    from models import require_torch

    torch = require_torch()
    dataset_manifest = verify_dataset_manifest(config, artifact_root)
    source_manifest = verify_source_manifest(config, artifact_root)
    evaluation_manifest = _verify_evaluation(config, artifact_root)
    if evaluation_manifest.get("source_manifest_sha256") != source_manifest["manifest_sha256"]:
        raise ProtocolError("evaluation is not bound to the current sources")
    if evaluation_manifest.get("dataset_manifest_sha256") != dataset_manifest["manifest_sha256"]:
        raise ProtocolError("evaluation is not bound to the current dataset")
    export_dir = artifact_root / config["paths"]["export_directory"]
    if export_dir.exists():
        raise ProtocolError(
            f"export directory exists; refusing overwrite or selective rerun: {export_dir}"
        )
    export_dir.mkdir(parents=True, exist_ok=False)

    records: list[dict[str, Any]] = []
    training_runs: list[dict[str, Any]] = []
    for kind in ("structured", "baseline"):
        for seed in config["training"]["model_seeds"]:
            run_dir, manifest = _training_manifest(
                config, artifact_root, kind, int(seed)
            )
            if manifest.get("source_manifest_sha256") != source_manifest["manifest_sha256"]:
                raise ProtocolError(f"training run is not bound to current sources: {kind}/{seed}")
            if manifest.get("dataset_manifest_sha256") != dataset_manifest["manifest_sha256"]:
                raise ProtocolError(f"training run is not bound to current data: {kind}/{seed}")
            training_runs.append(
                {
                    "model_kind": kind,
                    "model_seed": int(seed),
                    "training_manifest_sha256": manifest["manifest_sha256"],
                }
            )
            for checkpoint_record in manifest["checkpoints"]:
                checkpoint_path = artifact_root / checkpoint_record["relative_path"]
                payload = _checkpoint_to_export(
                    config,
                    checkpoint_path,
                    checkpoint_record["sha256"],
                    dataset_manifest_sha256=dataset_manifest["manifest_sha256"],
                    batch_schedule_sha256=manifest["batch_schedule"]["sha256"],
                    training_manifest_sha256=manifest["manifest_sha256"],
                )
                label = checkpoint_path.stem
                output_path = export_dir / kind / f"seed-{int(seed):04d}" / f"{label}.json"
                write_json_exclusive(output_path, payload)
                records.append(artifact_record(artifact_root, output_path))

    manifest: dict[str, Any] = {
        "schema_version": "pinn-h3.export-manifest.v1",
        "preregistration_sha256": config["integrity"]["preregistration_sha256"],
        "source_manifest_sha256": source_manifest["manifest_sha256"],
        "dataset_manifest_sha256": dataset_manifest["manifest_sha256"],
        "evaluation_manifest_sha256": evaluation_manifest["manifest_sha256"],
        "created_utc": _utc_now(),
        "python_version": platform.python_version(),
        "numpy_version": __import__("numpy").__version__,
        "torch_version": str(torch.__version__),
        "device": "cpu",
        "dtype": "float64",
        "model_id": "structured_delta_potential_mlp.v1 + unstructured_direct_acceleration_mlp.v1",
        "model_seed": "17,29,43",
        "training_step": "0,250,1000,2000,4000,best",
        "training_runs": training_runs,
        "artifacts": records,
        "manifest_sha256": "",
    }
    manifest["manifest_sha256"] = _manifest_hash(manifest)
    write_json_exclusive(export_dir / "export-manifest.json", manifest)
    print(
        f"Exported {len(records)} provenance-bound browser JSON files; "
        f"manifest={manifest['manifest_sha256']}"
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Export all frozen PINN-H-3 v1 checkpoints after complete evaluation."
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
        "export-all", help="Export every fixed and best checkpoint; never retrain or evaluate."
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        config = load_preregistration(args.config)
        artifact_root = resolve_artifact_root(config, args.artifact_root)
        if args.command != "export-all":
            raise ProtocolError(f"unsupported command: {args.command}")
        export_all(config, artifact_root)
        return 0
    except ProtocolError as exc:
        print(f"PINN-H-3 REFUSAL: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
