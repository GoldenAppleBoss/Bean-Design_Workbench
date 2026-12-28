"""Intake drive interfaces for the D assembly. Vendor solids remain unscaled."""

from functools import lru_cache
import hashlib
import os
import math
from pathlib import Path

from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse
from export import IN, cylinder, hex_prism, subtract


@lru_cache(None)
def _adapter(source_hash):
    from vendor import read_brep

    data = Path(os.environ["BEAN_CAD_CACHE"]) / "bio27"
    source = data / "vendor" / "WCP-1118.step"
    if hashlib.sha256(source.read_bytes()).hexdigest() != source_hash:
        raise ValueError("Unexpected WCP-1118 STEP revision")
    return read_brep(
        str(data / "r32" / "cache" / "1118.brep"),
        "6518a8b61ac91cd4401c56d3300dd5196a5794cb12bb82ec7cefc2a4d32f878b",
    )


def join(a, b):
    op = BRepAlgoAPI_Fuse(a, b)
    if not op.IsDone() or op.Shape().IsNull():
        raise ValueError("Invalid interface union")
    return op.Shape()


def build(b):
    key = b["interfaceCAD"]
    if key == "1118":
        return _adapter(b["sourceHash"])
    if key == "screw":
        # Simple thread-root representation. Counterpart tapped by the vendor.
        s = b["side"]
        return join(
            cylinder(1, 0.157 * IN, 0.404 * IN, (0, -s * 0.198 * IN, 0)),
            cylinder(1, 0.315 * IN, 0.095 * IN, (0, s * 0.0475 * IN, 0)),
        )
    if key == "apron":
        # Rounded gullets are the contact envelope only. A selected belt
        # requires a matched hob profile before these are shop geometry.
        from vendor import assemble

        flange, width = b["size"][:2]
        face = b["faceMM"]
        r, n = b["contactRadiusMM"], b["teeth"]
        core = cylinder(1, 2 * r, width)
        grooves = []
        for k in range(n):
            a = math.tau * k / n
            grooves.append(
                cylinder(1, 1.16, width + 2, (r * math.cos(a), 0, r * math.sin(a)))
            )
        core = subtract(core, assemble(grooves))
        for side in (-1, 1):
            core = join(
                core,
                cylinder(
                    1, flange, (width - face) / 2, (0, side * (width + face) / 4, 0)
                ),
            )
        if "hexBore" in b:
            return subtract(core, hex_prism(b["hexBore"] * IN, width + 2))
        return subtract(core, cylinder(1, b["bore"] * IN, width + 2))
    raise ValueError(key)
