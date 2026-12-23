"""Deferred, preregistration-locked training entry point for PINN-H-3."""

from __future__ import annotations

import argparse
import copy
import json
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
    sha256_file,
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
        raise ProtocolError("install the exact requirements.lock.txt before training") from exc
    if np.__version__ != "2.3.5":
        raise ProtocolError(f"NumPy version mismatch: expected 2.3.5, got {np.__version__}")
    return np


def _load_npz(path: Path) -> dict[str, Any]:
    np = _require_numpy()
    try:
        with np.load(path, allow_pickle=False) as archive:
            return {name: archive[name].copy() for name in archive.files}
    except (OSError, ValueError) as exc:
        raise ProtocolError(f"cannot load verified NPZ {path}: {exc}") from exc


def _validate_arrays(
    config: dict[str, Any], train: dict[str, Any], validation: dict[str, Any], schedule: Any
) -> None:
    np = _require_numpy()
    train_count = int(config["data"]["splits"]["train"]["count"])
    validation_count = int(config["data"]["splits"]["validation"]["count"])
    for name, arrays, count in (
        ("train", train, train_count),
        ("validation", validation, validation_count),
    ):
        for key in ("q", "correction_acceleration"):
            value = arrays.get(key)
            if value is None or value.shape != (count, 2) or value.dtype != np.float64:
                raise ProtocolError(
                    f"{name}.{key} must have preregistered shape {(count, 2)} and float64"
                )
            if not np.all(np.isfinite(value)):
                raise ProtocolError(f"{name}.{key} contains non-finite values")
    expected_schedule = (
        int(config["training"]["steps"]),
        int(config["training"]["batch_size"]),
    )
    if schedule.shape != expected_schedule or schedule.dtype != np.int64:
        raise ProtocolError(
            f"batch schedule shape/dtype mismatch: expected {expected_schedule}/int64"
        )
    if schedule.min() < 0 or schedule.max() >= train_count:
        raise ProtocolError("batch schedule contains out-of-range training indices")


def _validation_mse(kind: str, model: Any, q: Any, target: Any) -> float:
    from models import model_correction_acceleration, require_torch

    torch = require_torch()
    if kind == "structured":
        predicted = model_correction_acceleration(
            kind, model, q, create_graph=False
        )
    else:
        with torch.no_grad():
            predicted = model_correction_acceleration(
                kind, model, q, create_graph=False
            )
    value = torch.mean((predicted - target) ** 2).detach().cpu().item()
    if not isinstance(value, float) or not (value >= 0.0) or not torch.isfinite(torch.tensor(value)):
        raise ProtocolError(f"non-finite validation MSE at model={kind}: {value}")
    return value


def _save_checkpoint_exclusive(
    path: Path,
    *,
    kind: str,
    seed: int,
    step: int,
    model: Any,
    optimizer: Any,
    scheduler: Any,
    validation_mse: float | None,
    preregistration_sha256: str,
    dataset_manifest_sha256: str,
    batch_schedule_sha256: str,
) -> None:
    from models import checkpoint_metadata, require_torch

    torch = require_torch()
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "schema_version": "pinn-h3.checkpoint.v1",
        "preregistration_sha256": preregistration_sha256,
        "dataset_manifest_sha256": dataset_manifest_sha256,
        "batch_schedule_sha256": batch_schedule_sha256,
        "model": checkpoint_metadata(kind, seed),
        "training_step": step,
        "validation_force_mse": validation_mse,
        "model_state_dict": model.state_dict(),
        "optimizer_state_dict": optimizer.state_dict(),
        "scheduler_state_dict": scheduler.state_dict(),
        "dtype": "float64",
        "device": "cpu",
    }
    try:
        with path.open("xb") as handle:
            torch.save(payload, handle)
    except FileExistsError as exc:
        raise ProtocolError(f"refusing to overwrite checkpoint: {path}") from exc


def train_one(
    config: dict[str, Any], artifact_root: Path, kind: str, seed: int
) -> None:
    np = _require_numpy()
    from models import configure_cpu_float64, make_model, model_correction_acceleration, require_torch

    torch = configure_cpu_float64(seed)
    if str(torch.__version__).split("+")[0] != "2.7.0":
        raise ProtocolError("Torch runtime departed from requirements.lock.txt")
    dataset_manifest = verify_dataset_manifest(config, artifact_root)
    source_manifest = verify_source_manifest(config, artifact_root)

    dataset_dir = artifact_root / config["paths"]["dataset_directory"]
    batch_dir = artifact_root / config["paths"]["batch_schedule_directory"]
    train_path = dataset_dir / "train.npz"
    validation_path = dataset_dir / "validation.npz"
    schedule_path = batch_dir / f"seed-{seed:04d}.npz"
    train_data = _load_npz(train_path)
    validation_data = _load_npz(validation_path)
    schedule_archive = _load_npz(schedule_path)
    if set(schedule_archive) != {"indices"}:
        raise ProtocolError("batch schedule NPZ must contain only the indices array")
    schedule_indices = schedule_archive["indices"]
    _validate_arrays(config, train_data, validation_data, schedule_indices)

    checkpoint_root = artifact_root / config["paths"]["checkpoint_directory"]
    run_dir = checkpoint_root / kind / f"seed-{seed:04d}"
    if run_dir.exists():
        raise ProtocolError(
            f"training run already exists; refusing overwrite or resume: {run_dir}"
        )
    run_dir.mkdir(parents=True, exist_ok=False)

    model = make_model(kind, seed)
    optimizer = torch.optim.Adam(
        model.parameters(), lr=float(config["training"]["learning_rate_initial"])
    )
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
        optimizer,
        T_max=int(config["training"]["steps"]),
        eta_min=float(config["training"]["learning_rate_final"]),
    )
    q_train = torch.as_tensor(train_data["q"], dtype=torch.float64, device="cpu")
    target_train = torch.as_tensor(
        train_data["correction_acceleration"], dtype=torch.float64, device="cpu"
    )
    q_validation = torch.as_tensor(
        validation_data["q"], dtype=torch.float64, device="cpu"
    )
    target_validation = torch.as_tensor(
        validation_data["correction_acceleration"], dtype=torch.float64, device="cpu"
    )

    dataset_manifest_hash = dataset_manifest["manifest_sha256"]
    source_manifest_hash = source_manifest["manifest_sha256"]
    batch_schedule_hash = sha256_file(schedule_path)
    fixed_steps = {int(value) for value in config["training"]["fixed_checkpoints"]}
    validation_every = int(config["training"]["validation_every_steps"])
    total_steps = int(config["training"]["steps"])
    gradient_clip = float(config["training"]["gradient_clip_global_norm"])
    validation_history: list[dict[str, Any]] = []
    checkpoint_records: list[dict[str, Any]] = []

    initial_validation = _validation_mse(
        kind, model, q_validation, target_validation
    )
    validation_history.append({"step": 0, "force_mse": initial_validation})
    best_step = 0
    best_value = initial_validation
    best_state = copy.deepcopy(model.state_dict())
    best_optimizer_state = copy.deepcopy(optimizer.state_dict())
    best_scheduler_state = copy.deepcopy(scheduler.state_dict())
    if 0 in fixed_steps:
        path = run_dir / "step-0000.pt"
        _save_checkpoint_exclusive(
            path,
            kind=kind,
            seed=seed,
            step=0,
            model=model,
            optimizer=optimizer,
            scheduler=scheduler,
            validation_mse=initial_validation,
            preregistration_sha256=config["integrity"]["preregistration_sha256"],
            dataset_manifest_sha256=dataset_manifest_hash,
            batch_schedule_sha256=batch_schedule_hash,
        )
        checkpoint_records.append(artifact_record(artifact_root, path))

    for step in range(1, total_steps + 1):
        batch = torch.as_tensor(
            schedule_indices[step - 1], dtype=torch.int64, device="cpu"
        )
        q_batch = q_train.index_select(0, batch)
        target_batch = target_train.index_select(0, batch)
        optimizer.zero_grad(set_to_none=True)
        predicted = model_correction_acceleration(
            kind, model, q_batch, create_graph=(kind == "structured")
        )
        loss = torch.mean((predicted - target_batch) ** 2)
        if not bool(torch.isfinite(loss)):
            raise ProtocolError(f"non-finite training loss at step {step}")
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), gradient_clip)
        optimizer.step()
        scheduler.step()

        validation_value: float | None = None
        if step % validation_every == 0:
            validation_value = _validation_mse(
                kind, model, q_validation, target_validation
            )
            validation_history.append(
                {"step": step, "force_mse": validation_value}
            )
            # Strict inequality implements the preregistered earliest-step exact-tie rule.
            if validation_value < best_value:
                best_value = validation_value
                best_step = step
                best_state = copy.deepcopy(model.state_dict())
                best_optimizer_state = copy.deepcopy(optimizer.state_dict())
                best_scheduler_state = copy.deepcopy(scheduler.state_dict())

        if step in fixed_steps:
            path = run_dir / f"step-{step:04d}.pt"
            _save_checkpoint_exclusive(
                path,
                kind=kind,
                seed=seed,
                step=step,
                model=model,
                optimizer=optimizer,
                scheduler=scheduler,
                validation_mse=validation_value,
                preregistration_sha256=config["integrity"]["preregistration_sha256"],
                dataset_manifest_sha256=dataset_manifest_hash,
                batch_schedule_sha256=batch_schedule_hash,
            )
            checkpoint_records.append(artifact_record(artifact_root, path))

    final_state = copy.deepcopy(model.state_dict())
    final_optimizer_state = copy.deepcopy(optimizer.state_dict())
    final_scheduler_state = copy.deepcopy(scheduler.state_dict())
    model.load_state_dict(best_state)
    optimizer.load_state_dict(best_optimizer_state)
    scheduler.load_state_dict(best_scheduler_state)
    best_path = run_dir / "best.pt"
    _save_checkpoint_exclusive(
        best_path,
        kind=kind,
        seed=seed,
        step=best_step,
        model=model,
        optimizer=optimizer,
        scheduler=scheduler,
        validation_mse=best_value,
        preregistration_sha256=config["integrity"]["preregistration_sha256"],
        dataset_manifest_sha256=dataset_manifest_hash,
        batch_schedule_sha256=batch_schedule_hash,
    )
    checkpoint_records.append(artifact_record(artifact_root, best_path))
    model.load_state_dict(final_state)
    optimizer.load_state_dict(final_optimizer_state)
    scheduler.load_state_dict(final_scheduler_state)

    summary: dict[str, Any] = {
        "schema_version": "pinn-h3.training-run.v1",
        "preregistration_sha256": config["integrity"]["preregistration_sha256"],
        "source_manifest_sha256": source_manifest_hash,
        "dataset_manifest_sha256": dataset_manifest_hash,
        "batch_schedule": {
            "relative_path": schedule_path.relative_to(artifact_root).as_posix(),
            "sha256": batch_schedule_hash,
        },
        "created_utc": _utc_now(),
        "python_version": platform.python_version(),
        "numpy_version": np.__version__,
        "torch_version": str(torch.__version__),
        "device": "cpu",
        "dtype": "float64",
        "torch_num_threads": torch.get_num_threads(),
        "deterministic_algorithms": torch.are_deterministic_algorithms_enabled(),
        "model_id": config["models"][kind]["id"],
        "model_kind": kind,
        "model_seed": seed,
        "training_step": total_steps,
        "optimizer": config["training"],
        "best_checkpoint": {"step": best_step, "validation_force_mse": best_value},
        "validation_history": validation_history,
        "checkpoints": checkpoint_records,
        "manifest_sha256": "",
    }
    summary["manifest_sha256"] = _manifest_hash(summary)
    write_json_exclusive(run_dir / "training-manifest.json", summary)
    print(
        f"Completed preregistered run model={kind} seed={seed}; "
        f"best_step={best_step}; manifest={summary['manifest_sha256']}"
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Train exactly one frozen PINN-H-3 v1 model/seed run."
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
    parser.add_argument("--model", required=True, choices=("structured", "baseline"))
    parser.add_argument("--seed", required=True, type=int, choices=(17, 29, 43))
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        config = load_preregistration(args.config)
        if args.seed not in config["training"]["model_seeds"]:
            raise ProtocolError("seed is not present in the frozen preregistration")
        artifact_root = resolve_artifact_root(config, args.artifact_root)
        train_one(config, artifact_root, args.model, args.seed)
        return 0
    except ProtocolError as exc:
        print(f"PINN-H-3 REFUSAL: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
