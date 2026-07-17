"""Deterministic PINN-H-3 data and batch-schedule preparation.

Nothing in this module runs on import. The CLI refuses any preregistration or artifact path other
than the frozen v1 paths and refuses to overwrite an existing artifact root.
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import os
import platform
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable


SCRIPT_DIR = Path(__file__).resolve().parent
REPOSITORY_ROOT = SCRIPT_DIR.parents[2]
PREREGISTRATION_PATH = SCRIPT_DIR / "preregistration.v1.json"


class ProtocolError(RuntimeError):
    """Raised when a command would depart from the preregistered protocol."""


def _reject_duplicate_pairs(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in pairs:
        if key in result:
            raise ProtocolError(f"duplicate JSON key: {key}")
        result[key] = value
    return result


def read_json(path: Path) -> dict[str, Any]:
    try:
        with path.open("r", encoding="utf-8") as handle:
            value = json.load(handle, object_pairs_hook=_reject_duplicate_pairs)
    except (OSError, json.JSONDecodeError) as exc:
        raise ProtocolError(f"cannot read JSON {path}: {exc}") from exc
    if not isinstance(value, dict):
        raise ProtocolError(f"expected a JSON object: {path}")
    return value


def canonical_json_bytes(value: dict[str, Any], omitted_key: str | None = None) -> bytes:
    payload = copy.deepcopy(value)
    if omitted_key is not None:
        container: Any = payload
        parts = omitted_key.split(".")
        for part in parts[:-1]:
            if not isinstance(container, dict) or part not in container:
                raise ProtocolError(f"cannot omit missing canonical-hash field: {omitted_key}")
            container = container[part]
        if not isinstance(container, dict) or parts[-1] not in container:
            raise ProtocolError(f"cannot omit missing canonical-hash field: {omitted_key}")
        del container[parts[-1]]
    try:
        text = json.dumps(
            payload,
            sort_keys=True,
            separators=(",", ":"),
            ensure_ascii=False,
            allow_nan=False,
        )
    except (TypeError, ValueError) as exc:
        raise ProtocolError(f"value is not canonical JSON: {exc}") from exc
    return text.encode("utf-8")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    try:
        with path.open("rb") as handle:
            for chunk in iter(lambda: handle.read(1024 * 1024), b""):
                digest.update(chunk)
    except OSError as exc:
        raise ProtocolError(f"cannot hash {path}: {exc}") from exc
    return digest.hexdigest()


def preregistration_hash(config: dict[str, Any]) -> str:
    recorded = config.get("integrity", {}).get("preregistration_sha256")
    if not isinstance(recorded, str):
        raise ProtocolError("preregistration_sha256 must be a JSON string")
    raw = PREREGISTRATION_PATH.read_bytes()
    pattern = re.compile(
        rb'(\"preregistration_sha256\"\s*:\s*\")[^\"]*(\")'
    )
    matches = list(pattern.finditer(raw))
    if len(matches) != 1:
        raise ProtocolError(
            "preregistration file must contain exactly one preregistration_sha256 field"
        )
    normalized = pattern.sub(
        lambda match: match.group(1) + (b"0" * 64) + match.group(2), raw, count=1
    )
    return sha256_bytes(normalized)


def verify_frozen_source_tree(config: dict[str, Any]) -> None:
    integrity = config.get("integrity", {})
    required = integrity.get("required_source_files")
    frozen = integrity.get("frozen_source_sha256")
    if not isinstance(required, list) or not required:
        raise ProtocolError("required_source_files must be a non-empty list")
    expected_frozen_names = [name for name in required if name != "preregistration.v1.json"]
    if not isinstance(frozen, dict) or set(frozen) != set(expected_frozen_names):
        raise ProtocolError("frozen_source_sha256 must bind every non-self required source exactly")
    for name in expected_frozen_names:
        if not isinstance(name, str) or Path(name).name != name:
            raise ProtocolError(f"unsafe required source filename: {name!r}")
        expected = frozen.get(name)
        if not isinstance(expected, str) or len(expected) != 64:
            raise ProtocolError(f"invalid frozen source hash for {name}")
        path = SCRIPT_DIR / name
        if not path.is_file():
            raise ProtocolError(f"required source file is missing: {path}")
        actual = sha256_file(path)
        if actual != expected:
            raise ProtocolError(
                f"frozen source drift for {name}: expected {expected}, got {actual}; "
                "create a new preregistration version instead"
            )


def _same_resolved_path(left: Path, right: Path) -> bool:
    return os.path.normcase(str(left.resolve())) == os.path.normcase(str(right.resolve()))


def load_preregistration(path: str | Path | None = None) -> dict[str, Any]:
    requested = Path(path) if path is not None else PREREGISTRATION_PATH
    if not _same_resolved_path(requested, PREREGISTRATION_PATH):
        raise ProtocolError(
            f"refusing non-canonical preregistration path: {requested}; "
            f"expected {PREREGISTRATION_PATH}"
        )
    config = read_json(PREREGISTRATION_PATH)
    if config.get("schema_version") != "pinn-h3.preregistration.v1":
        raise ProtocolError("unexpected preregistration schema_version")
    if config.get("status") != "FROZEN_BEFORE_DATA_GENERATION_OR_OUTCOME_INSPECTION":
        raise ProtocolError("preregistration is not in the frozen pre-outcome state")
    expected_python = config.get("training", {}).get("runtime", {}).get("python_preflight")
    if platform.python_version() != expected_python:
        raise ProtocolError(
            f"Python version mismatch: expected {expected_python}, got {platform.python_version()}"
        )
    recorded = config.get("integrity", {}).get("preregistration_sha256")
    calculated = preregistration_hash(config)
    if not isinstance(recorded, str) or recorded != calculated:
        raise ProtocolError(
            "preregistration hash mismatch; make a new version instead of running edited v1 "
            f"(recorded={recorded!r}, calculated={calculated})"
        )
    verify_frozen_source_tree(config)
    marker = config.get("paths", {}).get("repository_root_marker")
    if marker != "app/training/pinn-h3/preregistration.v1.json":
        raise ProtocolError("repository root marker is not the frozen v1 marker")
    if not _same_resolved_path(REPOSITORY_ROOT / marker, PREREGISTRATION_PATH):
        raise ProtocolError("repository root marker does not resolve to this preregistration")
    return config


def resolve_artifact_root(
    config: dict[str, Any], requested: str | Path | None = None
) -> Path:
    relative = config.get("paths", {}).get("artifact_root_from_repository")
    if not isinstance(relative, str):
        raise ProtocolError("artifact_root_from_repository is missing")
    expected = (REPOSITORY_ROOT / relative).resolve()
    if REPOSITORY_ROOT.resolve() not in expected.parents:
        raise ProtocolError("frozen artifact root escapes the repository")
    if requested is not None and not _same_resolved_path(Path(requested), expected):
        raise ProtocolError(
            f"refusing artifact path {requested}; frozen path is {expected}"
        )
    return expected


def _manifest_hash(manifest: dict[str, Any]) -> str:
    return sha256_bytes(canonical_json_bytes(manifest, "manifest_sha256"))


def write_json_exclusive(path: Path, value: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        with path.open("x", encoding="utf-8", newline="\n") as handle:
            json.dump(value, handle, indent=2, sort_keys=True, ensure_ascii=False, allow_nan=False)
            handle.write("\n")
    except FileExistsError as exc:
        raise ProtocolError(f"refusing to overwrite existing artifact: {path}") from exc


def _relative_artifact_path(root: Path, path: Path) -> str:
    resolved = path.resolve()
    if root.resolve() not in resolved.parents:
        raise ProtocolError(f"artifact escapes frozen root: {path}")
    return resolved.relative_to(root.resolve()).as_posix()


def artifact_record(root: Path, path: Path) -> dict[str, Any]:
    return {
        "relative_path": _relative_artifact_path(root, path),
        "sha256": sha256_file(path),
        "byte_length": path.stat().st_size,
    }


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def source_snapshot(config: dict[str, Any]) -> dict[str, Any]:
    required = config.get("integrity", {}).get("required_source_files")
    if not isinstance(required, list) or not required:
        raise ProtocolError("required_source_files must be a non-empty list")
    verify_frozen_source_tree(config)
    files: list[dict[str, Any]] = []
    for name in required:
        if not isinstance(name, str) or Path(name).name != name:
            raise ProtocolError(f"unsafe required source filename: {name!r}")
        path = SCRIPT_DIR / name
        if not path.is_file():
            raise ProtocolError(f"required source file is missing: {path}")
        if name == "preregistration.v1.json":
            digest = config["integrity"]["preregistration_sha256"]
            hash_scope = "normalized_preregistration_self_hash"
        else:
            digest = sha256_file(path)
            hash_scope = "raw_file_sha256"
        files.append(
            {
                "relative_path": f"app/training/pinn-h3/{name}",
                "sha256": digest,
                "hash_scope": hash_scope,
                "byte_length": path.stat().st_size,
            }
        )
    manifest: dict[str, Any] = {
        "schema_version": "pinn-h3.source-manifest.v1",
        "preregistration_sha256": config["integrity"]["preregistration_sha256"],
        "created_utc": _utc_now(),
        "python_version": platform.python_version(),
        "files": files,
        "manifest_sha256": "",
    }
    manifest["manifest_sha256"] = _manifest_hash(manifest)
    return manifest


def verify_source_manifest(
    config: dict[str, Any], artifact_root: Path
) -> dict[str, Any]:
    name = config["paths"]["source_manifest"]
    path = artifact_root / name
    manifest = read_json(path)
    if manifest.get("schema_version") != "pinn-h3.source-manifest.v1":
        raise ProtocolError("unexpected source-manifest schema")
    if manifest.get("preregistration_sha256") != config["integrity"]["preregistration_sha256"]:
        raise ProtocolError("source manifest belongs to another preregistration")
    if manifest.get("manifest_sha256") != _manifest_hash(manifest):
        raise ProtocolError("source manifest self-hash mismatch")
    expected = source_snapshot(config)
    actual_files = manifest.get("files")
    if actual_files != expected["files"]:
        raise ProtocolError(
            "source tree differs from the data-preparation snapshot; make a new protocol/artifact run"
        )
    return manifest


def verify_artifact_records(
    artifact_root: Path, records: Iterable[dict[str, Any]]
) -> None:
    for record in records:
        relative = record.get("relative_path")
        if not isinstance(relative, str):
            raise ProtocolError("artifact record has no relative_path")
        path = (artifact_root / relative).resolve()
        if artifact_root.resolve() not in path.parents:
            raise ProtocolError(f"manifest artifact escapes frozen root: {relative}")
        if not path.is_file():
            raise ProtocolError(f"manifest artifact is missing: {relative}")
        if path.stat().st_size != record.get("byte_length"):
            raise ProtocolError(f"artifact length mismatch: {relative}")
        if sha256_file(path) != record.get("sha256"):
            raise ProtocolError(f"artifact hash mismatch: {relative}")


def verify_dataset_manifest(
    config: dict[str, Any], artifact_root: Path
) -> dict[str, Any]:
    source_manifest = verify_source_manifest(config, artifact_root)
    path = artifact_root / config["paths"]["dataset_manifest"]
    manifest = read_json(path)
    if manifest.get("schema_version") != "pinn-h3.dataset-manifest.v1":
        raise ProtocolError("unexpected dataset-manifest schema")
    if manifest.get("preregistration_sha256") != config["integrity"]["preregistration_sha256"]:
        raise ProtocolError("dataset manifest belongs to another preregistration")
    if manifest.get("manifest_sha256") != _manifest_hash(manifest):
        raise ProtocolError("dataset manifest self-hash mismatch")
    if manifest.get("source_manifest_sha256") != source_manifest["manifest_sha256"]:
        raise ProtocolError("dataset manifest is not bound to the current source manifest")
    records = manifest.get("artifacts")
    if not isinstance(records, list):
        raise ProtocolError("dataset manifest has no artifact list")
    verify_artifact_records(artifact_root, records)
    return manifest


def _require_numpy():
    try:
        import numpy as np
    except ImportError as exc:
        raise ProtocolError(
            "NumPy is required only for an authorized run; install requirements.lock.txt first"
        ) from exc
    if np.__version__ != "2.3.5":
        raise ProtocolError(f"NumPy version mismatch: expected 2.3.5, got {np.__version__}")
    return np


def latin_hypercube(count: int, dimensions: int, seed: int):
    np = _require_numpy()
    rng = np.random.Generator(np.random.PCG64(seed))
    samples = np.empty((count, dimensions), dtype=np.float64)
    for column in range(dimensions):
        strata = rng.permutation(count)
        jitter = rng.random(count)
        samples[:, column] = (strata + jitter) / count
    return samples


def build_static_split(config: dict[str, Any], split: dict[str, Any]):
    np = _require_numpy()
    count = int(split["count"])
    unit = latin_hypercube(count, 4, int(split["seed"]))
    radius_low, radius_high = split["radius"]
    angle_low, angle_high = config["data"]["common_ranges"]["angle_rad"]
    radial_low, radial_high = config["data"]["common_ranges"][
        "radial_speed_over_target_circular_speed"
    ]
    tangent_low, tangent_high = config["data"]["common_ranges"][
        "tangential_speed_over_target_circular_speed"
    ]
    radius = radius_low + (radius_high - radius_low) * unit[:, 0]
    angle = angle_low + (angle_high - angle_low) * unit[:, 1]
    radial_factor = radial_low + (radial_high - radial_low) * unit[:, 2]
    tangent_factor = tangent_low + (tangent_high - tangent_low) * unit[:, 3]
    cosine = np.cos(angle)
    sine = np.sin(angle)
    q = np.stack((radius * cosine, radius * sine), axis=1)
    circular_speed = radius ** -0.55
    radial_speed = radial_factor * circular_speed
    tangent_speed = tangent_factor * circular_speed
    p = np.stack(
        (
            radial_speed * cosine - tangent_speed * sine,
            radial_speed * sine + tangent_speed * cosine,
        ),
        axis=1,
    )
    target_acceleration = -q / (radius[:, None] ** 3.1)
    base_acceleration = -q / (radius[:, None] ** 3.0)
    correction = target_acceleration - base_acceleration
    return {
        "q": q,
        "p": p,
        "radius": radius,
        "angle": angle,
        "radial_speed_factor": radial_factor,
        "tangential_speed_factor": tangent_factor,
        "target_acceleration": target_acceleration,
        "base_acceleration": base_acceleration,
        "correction_acceleration": correction,
    }


def build_rollout_initial_conditions(config: dict[str, Any]) -> dict[str, Any]:
    import math

    def make_state(
        suite: str,
        radius: float,
        angle: float,
        radial_factor: float,
        tangent_factor: float,
        index: int,
    ) -> dict[str, Any]:
        circular = radius ** -0.55
        cosine = math.cos(angle)
        sine = math.sin(angle)
        radial = radial_factor * circular
        tangent = tangent_factor * circular
        return {
            "id": f"{suite}-{index:02d}",
            "suite": suite,
            "radius": radius,
            "angle_rad": angle,
            "radial_speed_over_target_circular_speed": radial_factor,
            "tangential_speed_over_target_circular_speed": tangent_factor,
            "q": [radius * cosine, radius * sine],
            "p": [radial * cosine - tangent * sine, radial * sine + tangent * cosine],
        }

    states: list[dict[str, Any]] = []
    for suite_name in ("id", "ood"):
        suite = config["rollouts"][suite_name]
        index = 0
        for radius in suite["radii"]:
            for angle in suite["angles_rad"]:
                for radial in suite["radial_speed_over_target_circular_speed"]:
                    for tangent in suite["tangential_speed_over_target_circular_speed"]:
                        states.append(
                            make_state(
                                suite_name,
                                float(radius),
                                float(angle),
                                float(radial),
                                float(tangent),
                                index,
                            )
                        )
                        index += 1
        if index != int(suite["count"]):
            raise ProtocolError(
                f"{suite_name} rollout Cartesian product produced {index}, expected {suite['count']}"
            )
    for control in config["rollouts"]["named_controls"]:
        states.append(
            {
                "id": control["id"],
                "suite": "control",
                "q": control["q"],
                "p": control["p"],
            }
        )
    return {
        "schema_version": "pinn-h3.rollout-initial-conditions.v1",
        "preregistration_sha256": config["integrity"]["preregistration_sha256"],
        "states": states,
    }


def _save_npz_exclusive(path: Path, **arrays: Any) -> None:
    np = _require_numpy()
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        raise ProtocolError(f"refusing to overwrite existing artifact: {path}")
    try:
        with path.open("xb") as handle:
            np.savez(handle, **arrays)
    except FileExistsError as exc:
        raise ProtocolError(f"refusing to overwrite existing artifact: {path}") from exc


def prepare(config: dict[str, Any], artifact_root: Path) -> None:
    np = _require_numpy()
    if artifact_root.exists():
        raise ProtocolError(
            f"artifact root already exists; refusing overwrite or resume: {artifact_root}"
        )
    artifact_root.mkdir(parents=True, exist_ok=False)

    source_manifest = source_snapshot(config)
    write_json_exclusive(
        artifact_root / config["paths"]["source_manifest"], source_manifest
    )

    records: list[dict[str, Any]] = []
    dataset_dir = artifact_root / config["paths"]["dataset_directory"]
    for split_name, split in config["data"]["splits"].items():
        arrays = build_static_split(config, split)
        path = dataset_dir / f"{split_name}.npz"
        _save_npz_exclusive(path, **arrays)
        records.append(artifact_record(artifact_root, path))

    rollout_path = dataset_dir / "rollout-initial-conditions.json"
    write_json_exclusive(rollout_path, build_rollout_initial_conditions(config))
    records.append(artifact_record(artifact_root, rollout_path))

    batch_dir = artifact_root / config["paths"]["batch_schedule_directory"]
    train_count = int(config["data"]["splits"]["train"]["count"])
    steps = int(config["training"]["steps"])
    batch_size = int(config["training"]["batch_size"])
    for seed in config["training"]["model_seeds"]:
        rng = np.random.Generator(np.random.PCG64(int(seed)))
        indices = rng.integers(
            0,
            train_count,
            size=(steps, batch_size),
            dtype=np.int64,
            endpoint=False,
        )
        path = batch_dir / f"seed-{int(seed):04d}.npz"
        _save_npz_exclusive(path, indices=indices)
        records.append(artifact_record(artifact_root, path))

    manifest: dict[str, Any] = {
        "schema_version": "pinn-h3.dataset-manifest.v1",
        "preregistration_sha256": config["integrity"]["preregistration_sha256"],
        "source_manifest_sha256": source_manifest["manifest_sha256"],
        "created_utc": _utc_now(),
        "python_version": platform.python_version(),
        "numpy_version": np.__version__,
        "torch_version": None,
        "device": "cpu",
        "dtype": "float64",
        "model_id": None,
        "model_seed": None,
        "training_step": None,
        "sampler": config["data"]["sampler"],
        "split_definitions": config["data"]["splits"],
        "model_seeds_for_batch_schedules": config["training"]["model_seeds"],
        "artifacts": records,
        "manifest_sha256": "",
    }
    manifest["manifest_sha256"] = _manifest_hash(manifest)
    write_json_exclusive(
        artifact_root / config["paths"]["dataset_manifest"], manifest
    )
    print(
        "Prepared preregistered data and batch schedules without training. "
        f"manifest={manifest['manifest_sha256']}"
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Prepare only the frozen PINN-H-3 v1 data and batch schedules."
    )
    parser.add_argument(
        "--config",
        default=str(PREREGISTRATION_PATH),
        help="Must resolve to this directory's preregistration.v1.json.",
    )
    parser.add_argument(
        "--artifact-root",
        default=None,
        help="If supplied, must exactly match the artifact root frozen in the preregistration.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser(
        "prepare",
        help="Materialize deterministic static splits, rollout ICs, and shared batch schedules.",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        config = load_preregistration(args.config)
        artifact_root = resolve_artifact_root(config, args.artifact_root)
        if args.command == "prepare":
            prepare(config, artifact_root)
            return 0
        raise ProtocolError(f"unsupported command: {args.command}")
    except ProtocolError as exc:
        print(f"PINN-H-3 REFUSAL: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
