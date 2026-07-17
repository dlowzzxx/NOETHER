"""Fixed-step dynamics used by the preregistered PINN-H-3 evaluation.

The structured lane uses a separable learned Hamiltonian and KDK. The baseline uses the identical
KDK-style kick/drift schedule with a direct position-dependent correction; this file does not call
that baseline Hamiltonian or symplectic.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from typing import Any, Callable

from dataset import PREREGISTRATION_PATH, ProtocolError, load_preregistration


def require_numpy():
    try:
        import numpy as np
    except ImportError as exc:
        raise ProtocolError(
            "NumPy is required only for an authorized run; install requirements.lock.txt first"
        ) from exc
    if np.__version__ != "2.3.5":
        raise ProtocolError(f"NumPy version mismatch: expected 2.3.5, got {np.__version__}")
    return np


def target_potential(radius: Any):
    return -1.0 / (1.1 * radius**1.1)


def base_potential(radius: Any):
    return -1.0 / radius


def target_delta_potential(radius: Any):
    return target_potential(radius) - base_potential(radius)


def target_acceleration_numpy(q: Any):
    np = require_numpy()
    radius = np.linalg.norm(q, axis=-1, keepdims=True)
    if np.any(radius <= 0.0):
        raise ProtocolError("target acceleration is undefined at r<=0")
    return -q / radius**3.1


def base_acceleration_numpy(q: Any):
    np = require_numpy()
    radius = np.linalg.norm(q, axis=-1, keepdims=True)
    if np.any(radius <= 0.0):
        raise ProtocolError("base acceleration is undefined at r<=0")
    return -q / radius**3.0


def target_energy_numpy(q: Any, p: Any):
    np = require_numpy()
    radius = np.linalg.norm(q, axis=-1)
    return 0.5 * np.sum(p * p, axis=-1) + target_potential(radius)


def angular_momentum_numpy(q: Any, p: Any):
    return q[..., 0] * p[..., 1] - q[..., 1] * p[..., 0]


def _event_kinds_numpy(
    q: Any,
    p: Any,
    *,
    collision_radius: float,
    escape_radius: float,
):
    np = require_numpy()
    finite = np.all(np.isfinite(q), axis=1) & np.all(np.isfinite(p), axis=1)
    safe_q = np.where(np.isfinite(q), q, 0.0)
    radius = np.linalg.norm(safe_q, axis=1)
    event = np.full(q.shape[0], "", dtype="<U12")
    event[~finite] = "nonfinite"
    event[finite & (radius <= collision_radius)] = "collision"
    event[finite & (radius >= escape_radius)] = "escape"
    return event


def kdk_numpy(
    acceleration: Callable[[Any], Any],
    q0: Any,
    p0: Any,
    *,
    dt: float,
    steps: int,
    sample_every: int = 1,
    collision_radius: float = 0.25,
    escape_radius: float = 8.0,
) -> dict[str, Any]:
    """Integrate a batch and stop each trajectory at its first domain event."""

    np = require_numpy()
    q = np.asarray(q0, dtype=np.float64).copy()
    p = np.asarray(p0, dtype=np.float64).copy()
    if q.ndim != 2 or q.shape[1] != 2 or p.shape != q.shape:
        raise ProtocolError("KDK expects q0 and p0 with identical shape [batch,2]")
    if steps < 0 or sample_every <= 0 or steps % sample_every != 0:
        raise ProtocolError("steps must be nonnegative and divisible by sample_every")
    sample_count = steps // sample_every + 1
    q_samples = np.full((sample_count, q.shape[0], 2), np.nan, dtype=np.float64)
    p_samples = np.full_like(q_samples, np.nan)
    q_samples[0] = q
    p_samples[0] = p
    active = np.ones(q.shape[0], dtype=bool)
    first_events: list[dict[str, Any] | None] = [None] * q.shape[0]

    initial_events = _event_kinds_numpy(
        q,
        p,
        collision_radius=collision_radius,
        escape_radius=escape_radius,
    )
    for index, kind in enumerate(initial_events):
        if kind:
            active[index] = False
            first_events[index] = {"kind": str(kind), "step": 0, "time": 0.0}

    sample_index = 1
    for step in range(1, steps + 1):
        indices = np.flatnonzero(active)
        if indices.size:
            q_active = q[indices]
            p_half = p[indices] + 0.5 * dt * acceleration(q_active)
            q_next = q_active + dt * p_half
            p_next = p_half + 0.5 * dt * acceleration(q_next)
            q[indices] = q_next
            p[indices] = p_next
            events = _event_kinds_numpy(
                q_next,
                p_next,
                collision_radius=collision_radius,
                escape_radius=escape_radius,
            )
            for local_index, kind in enumerate(events):
                if kind:
                    global_index = int(indices[local_index])
                    active[global_index] = False
                    first_events[global_index] = {
                        "kind": str(kind),
                        "step": step,
                        "time": step * dt,
                    }
        if step % sample_every == 0:
            q_samples[sample_index, active] = q[active]
            p_samples[sample_index, active] = p[active]
            # Preserve the event state itself for diagnosis, but later samples remain NaN.
            for index, event in enumerate(first_events):
                if event is not None and event["step"] == step:
                    q_samples[sample_index, index] = q[index]
                    p_samples[sample_index, index] = p[index]
            sample_index += 1

    return {
        "q": q_samples,
        "p": p_samples,
        "dt": dt * sample_every,
        "integration_dt": dt,
        "steps": steps,
        "sample_every": sample_every,
        "events": first_events,
    }


def target_reference_pair(config: dict[str, Any], q0: Any, p0: Any):
    """Return the preregistered reference and half-step convergence cross-check on learned times."""

    duration = int(config["rollouts"]["duration_base_periods"])
    learned_steps_per_period = 4096
    learned_steps = duration * learned_steps_per_period
    events = config["rollouts"]["event_reporting"]
    reference = kdk_numpy(
        target_acceleration_numpy,
        q0,
        p0,
        dt=float(config["rollouts"]["target_reference_dt"]),
        steps=duration * 32768,
        sample_every=8,
        collision_radius=float(events["collision_radius_le"]),
        escape_radius=float(events["escape_radius_ge"]),
    )
    crosscheck = kdk_numpy(
        target_acceleration_numpy,
        q0,
        p0,
        dt=float(config["rollouts"]["target_reference_crosscheck_dt"]),
        steps=duration * 65536,
        sample_every=16,
        collision_radius=float(events["collision_radius_le"]),
        escape_radius=float(events["escape_radius_ge"]),
    )
    if reference["q"].shape[0] != learned_steps + 1:
        raise ProtocolError("reference sampling did not align to learned rollout times")
    if crosscheck["q"].shape != reference["q"].shape:
        raise ProtocolError("reference cross-check did not align to the reference samples")
    return reference, crosscheck


def learned_kdk_numpy(
    kind: str,
    model: Any,
    q0: Any,
    p0: Any,
    config: dict[str, Any],
) -> dict[str, Any]:
    """Integrate all initial states with an analytic float64 NumPy evaluation of frozen weights."""

    from models import make_numpy_correction_evaluator

    correction = make_numpy_correction_evaluator(kind, model)
    dt = float(config["rollouts"]["learned_dt"])
    steps = int(config["rollouts"]["duration_base_periods"]) * 4096
    collision = float(config["rollouts"]["event_reporting"]["collision_radius_le"])
    escape = float(config["rollouts"]["event_reporting"]["escape_radius_ge"])

    def acceleration(positions: Any):
        return base_acceleration_numpy(positions) + correction(positions)

    return kdk_numpy(
        acceleration,
        q0,
        p0,
        dt=dt,
        steps=steps,
        sample_every=1,
        collision_radius=collision,
        escape_radius=escape,
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Inspect the frozen PINN-H-3 v1 integrator schedule without integrating."
    )
    parser.add_argument(
        "--config",
        default=str(PREREGISTRATION_PATH),
        help="Must resolve to this directory's preregistration.v1.json.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser(
        "describe", help="Print preregistered rollout and event-boundary metadata."
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        config = load_preregistration(args.config)
        if args.command != "describe":
            raise ProtocolError(f"unsupported command: {args.command}")
        print(json.dumps(config["rollouts"], indent=2, sort_keys=True))
        return 0
    except ProtocolError as exc:
        print(f"PINN-H-3 REFUSAL: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
