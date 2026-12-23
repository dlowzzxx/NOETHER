"""One-shot mechanical recovery for the frozen PINN-H-3 exporter.

The preregistered ``export.py`` used the JSON spelling ``false`` in three
Python expressions.  Its first post-evaluation invocation therefore stopped
with ``NameError`` after creating, but before writing into, the export
directory.  This wrapper does not edit or replace that frozen source.  It
requires the exact empty directory left by that failure, removes only that
empty directory, supplies the missing global name with Python's ``False``,
and delegates every integrity check and export operation to the frozen code.

This file is deliberately outside the preregistered source manifest.  Its use
is a disclosed mechanical recovery, not a new training or evaluation run.
"""

from __future__ import annotations

import sys

import export as frozen_export
from dataset import ProtocolError, load_preregistration, resolve_artifact_root


def main() -> int:
    try:
        config = load_preregistration(frozen_export.PREREGISTRATION_PATH)
        artifact_root = resolve_artifact_root(config, None)
        export_dir = artifact_root / config["paths"]["export_directory"]

        if not export_dir.is_dir():
            raise ProtocolError(
                "recovery requires the empty export directory left by the failed frozen exporter"
            )
        if any(export_dir.iterdir()):
            raise ProtocolError(
                "recovery refuses a non-empty export directory; partial artifacts need a new audit"
            )

        # Mechanical translation of JSON's `false` to Python's `False`.
        frozen_export.false = False
        export_dir.rmdir()
        frozen_export.export_all(config, artifact_root)
        return 0
    except ProtocolError as exc:
        print(f"PINN-H-3 RECOVERY REFUSAL: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
