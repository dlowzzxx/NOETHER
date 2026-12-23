"""Preregistered PINN-H-3 model factories.

Torch is imported lazily so ``python models.py --help`` works before the deferred environment is
installed. The structured factory represents a scalar correction potential; the baseline factory
represents a direct two-component acceleration correction.
"""

from __future__ import annotations

import argparse
import json
import sys
from typing import Any

from dataset import PREREGISTRATION_PATH, ProtocolError, load_preregistration


MODEL_KINDS = ("structured", "baseline")


def require_torch():
    try:
        import torch
    except ImportError as exc:
        raise ProtocolError(
            "Torch is required only for an authorized run; install requirements.lock.txt first"
        ) from exc
    version = str(torch.__version__).split("+")[0]
    if version != "2.7.0":
        raise ProtocolError(f"Torch version mismatch: expected 2.7.0, got {torch.__version__}")
    if torch.version.cuda is not None:
        raise ProtocolError(
            f"Torch build mismatch: preregistered CPU-only build, got CUDA {torch.version.cuda}"
        )
    return torch


def configure_cpu_float64(seed: int):
    torch = require_torch()
    if seed not in (17, 29, 43):
        raise ProtocolError(f"model seed is not preregistered: {seed}")
    torch.set_default_dtype(torch.float64)
    torch.set_num_threads(1)
    try:
        torch.set_num_interop_threads(1)
    except RuntimeError:
        # Torch permits setting this only before parallel work begins. A prior identical setting is
        # acceptable; any other prior value is a protocol violation.
        if torch.get_num_interop_threads() != 1:
            raise ProtocolError(
                "Torch inter-op thread count was already fixed to a non-preregistered value"
            )
    torch.manual_seed(seed)
    torch.use_deterministic_algorithms(True)
    return torch


def _sequential_mlp(widths: list[int]):
    torch = require_torch()
    layers: list[Any] = []
    for index, (input_width, output_width) in enumerate(zip(widths, widths[1:])):
        layers.append(torch.nn.Linear(input_width, output_width, bias=True))
        if index < len(widths) - 2:
            layers.append(torch.nn.Tanh())
    return torch.nn.Sequential(*layers)


def count_parameters(model: Any) -> int:
    return sum(int(parameter.numel()) for parameter in model.parameters())


def make_model(kind: str, seed: int):
    if kind not in MODEL_KINDS:
        raise ProtocolError(f"unknown model kind: {kind}")
    configure_cpu_float64(seed)
    if kind == "structured":
        model = _sequential_mlp([1, 32, 32, 1])
        expected = 1153
    else:
        model = _sequential_mlp([2, 31, 31, 2])
        expected = 1149
    model = model.to(device="cpu", dtype=require_torch().float64)
    actual = count_parameters(model)
    if actual != expected:
        raise ProtocolError(
            f"{kind} parameter count mismatch: preregistered {expected}, constructed {actual}"
        )
    return model


def structured_delta_potential(model: Any, radius: Any):
    if radius.ndim == 1:
        radius = radius[:, None]
    if radius.ndim != 2 or radius.shape[1] != 1:
        raise ProtocolError("structured potential expects radius shape [batch] or [batch,1]")
    return model(radius)


def structured_correction_acceleration(
    model: Any, q: Any, *, create_graph: bool
):
    torch = require_torch()
    if q.ndim != 2 or q.shape[1] != 2:
        raise ProtocolError("structured force expects q shape [batch,2]")
    q_for_grad = q.detach().clone().requires_grad_(True)
    radius = torch.linalg.vector_norm(q_for_grad, dim=1, keepdim=True)
    if bool(torch.any(radius <= 0.0)):
        raise ProtocolError("structured force is undefined at r<=0")
    potential = structured_delta_potential(model, radius)
    gradient = torch.autograd.grad(
        outputs=potential.sum(),
        inputs=q_for_grad,
        create_graph=create_graph,
        retain_graph=create_graph,
        only_inputs=True,
    )[0]
    return -gradient


def model_correction_acceleration(
    kind: str, model: Any, q: Any, *, create_graph: bool
):
    if kind == "structured":
        return structured_correction_acceleration(
            model, q, create_graph=create_graph
        )
    if kind == "baseline":
        if q.ndim != 2 or q.shape[1] != 2:
            raise ProtocolError("baseline force expects q shape [batch,2]")
        return model(q)
    raise ProtocolError(f"unknown model kind: {kind}")


def make_numpy_correction_evaluator(kind: str, model: Any):
    """Freeze trained Torch weights into a fast float64 NumPy evaluator for long rollouts."""

    try:
        import numpy as np
    except ImportError as exc:
        raise ProtocolError("NumPy is required for deferred rollout evaluation") from exc
    if np.__version__ != "2.3.5":
        raise ProtocolError(f"NumPy version mismatch: expected 2.3.5, got {np.__version__}")
    torch = require_torch()
    linear = [module for module in model if isinstance(module, torch.nn.Linear)]
    if len(linear) != 3:
        raise ProtocolError(f"{kind} export expected exactly three Linear layers")
    weights = [module.weight.detach().cpu().numpy().astype(np.float64, copy=True) for module in linear]
    biases = [module.bias.detach().cpu().numpy().astype(np.float64, copy=True) for module in linear]

    if kind == "structured":
        if [weight.shape for weight in weights] != [(32, 1), (32, 32), (1, 32)]:
            raise ProtocolError("structured NumPy evaluator saw non-preregistered layer shapes")

        def structured(q: Any):
            q_array = np.asarray(q, dtype=np.float64)
            radius = np.linalg.norm(q_array, axis=1)
            if np.any(radius <= 0.0):
                raise ProtocolError("structured force is undefined at r<=0")
            h1 = np.tanh(radius[:, None] @ weights[0].T + biases[0])
            h2 = np.tanh(h1 @ weights[1].T + biases[1])
            derivative_z2 = (1.0 - h2 * h2) * weights[2][0]
            derivative_h1 = derivative_z2 @ weights[1]
            derivative_z1 = derivative_h1 * (1.0 - h1 * h1)
            derivative_radius = derivative_z1 @ weights[0][:, 0]
            return -(derivative_radius / radius)[:, None] * q_array

        return structured

    if kind == "baseline":
        if [weight.shape for weight in weights] != [(31, 2), (31, 31), (2, 31)]:
            raise ProtocolError("baseline NumPy evaluator saw non-preregistered layer shapes")

        def baseline(q: Any):
            q_array = np.asarray(q, dtype=np.float64)
            h1 = np.tanh(q_array @ weights[0].T + biases[0])
            h2 = np.tanh(h1 @ weights[1].T + biases[1])
            return h2 @ weights[2].T + biases[2]

        return baseline

    raise ProtocolError(f"unknown model kind: {kind}")


def verify_numpy_evaluator_against_torch(
    kind: str,
    model: Any,
    q_numpy: Any,
    *,
    absolute_tolerance: float,
    relative_tolerance: float,
) -> dict[str, Any]:
    try:
        import numpy as np
    except ImportError as exc:
        raise ProtocolError("NumPy is required for deferred evaluator equivalence") from exc
    torch = require_torch()
    q = torch.as_tensor(q_numpy, dtype=torch.float64, device="cpu")
    if kind == "structured":
        reference = model_correction_acceleration(
            kind, model, q, create_graph=False
        ).detach().cpu().numpy()
    else:
        with torch.no_grad():
            reference = model_correction_acceleration(
                kind, model, q, create_graph=False
            ).detach().cpu().numpy()
    candidate = make_numpy_correction_evaluator(kind, model)(q_numpy)
    difference = np.abs(candidate - reference)
    maximum = float(np.max(difference))
    equivalent = bool(
        np.allclose(
            candidate,
            reference,
            atol=absolute_tolerance,
            rtol=relative_tolerance,
            equal_nan=False,
        )
    )
    if not equivalent:
        raise ProtocolError(
            f"NumPy/Torch evaluator mismatch for {kind}: max_abs={maximum}"
        )
    return {
        "probe_count": int(candidate.shape[0]),
        "absolute_tolerance": absolute_tolerance,
        "relative_tolerance": relative_tolerance,
        "maximum_absolute_difference": maximum,
        "status": "equivalent_within_preregistered_tolerance",
    }


def checkpoint_metadata(kind: str, seed: int) -> dict[str, Any]:
    if kind == "structured":
        return {
            "model_kind": kind,
            "model_id": "structured_delta_potential_mlp.v1",
            "layers": [1, 32, 32, 1],
            "activation": "tanh",
            "parameter_count": 1153,
            "semantics": "scalar radial correction potential; force=-grad_q potential",
            "model_seed": seed,
        }
    if kind == "baseline":
        return {
            "model_kind": kind,
            "model_id": "unstructured_direct_acceleration_mlp.v1",
            "layers": [2, 31, 31, 2],
            "activation": "tanh",
            "parameter_count": 1149,
            "semantics": "direct Cartesian acceleration correction",
            "model_seed": seed,
        }
    raise ProtocolError(f"unknown model kind: {kind}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Inspect the frozen PINN-H-3 v1 model definitions without training."
    )
    parser.add_argument(
        "--config",
        default=str(PREREGISTRATION_PATH),
        help="Must resolve to this directory's preregistration.v1.json.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser(
        "describe", help="Print preregistered model metadata; does not import Torch."
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        config = load_preregistration(args.config)
        if args.command != "describe":
            raise ProtocolError(f"unsupported command: {args.command}")
        print(json.dumps(config["models"], indent=2, sort_keys=True))
        return 0
    except ProtocolError as exc:
        print(f"PINN-H-3 REFUSAL: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
