"""Recover the 25-tooth clamp pulley broach from the supplier REV-41-3336.

Run python horn.py VENDOR.json to print the YZ bore profile in inches.
The 0.020 mm outward allowance is a manufacturing assumption, not a REV
specification. Cross-section positions are in the spindle-tip coordinate
system used by vendor.py. No servo tooth parameters are synthesized here.
"""

import json
import math
import sys
from pathlib import Path
from OCP.BRepAlgoAPI import BRepAlgoAPI_Section
from OCP.BRepAdaptor import BRepAdaptor_Curve
from OCP.gp import gp_Dir, gp_Pnt, gp_Pln
from OCP.TopAbs import TopAbs_EDGE
from OCP.TopExp import TopExp_Explorer
from OCP.TopoDS import TopoDS
from vendor import load_part


def section(spec):
    item = spec["gateServo"]
    if item["sku"] != "REV-41-3336":
        raise ValueError("Expected the UltraSpeed spindle")
    shape = load_part("gateServo", spec)
    plane = gp_Pln(gp_Pnt(0, 0, -2), gp_Dir(0, 0, 1))
    cut = BRepAlgoAPI_Section(shape, plane)
    it = TopExp_Explorer(cut.Shape(), TopAbs_EDGE)
    points = []
    while it.More():
        edge = BRepAdaptor_Curve(TopoDS.Edge_s(it.Current()))
        a, b = edge.FirstParameter(), edge.LastParameter()
        for t in (a, b):
            x, y, _ = edge.Value(t).Coord()
            # Servo-to-assembly rotation X->-Y, Y->-Z, Z->X.
            if math.hypot(x, y) > 2:
                if not any(math.hypot(x + u, y + v) < 1e-6 for u, v in points):
                    points.append((-x, -y))
        it.Next()
    pts = sorted(points, key=lambda p: math.atan2(p[1], p[0]))
    if len(pts) != 75 or sum(math.hypot(*p) < 2.8 for p in pts) != 25:
        raise ValueError("Section differs from 25 roots and 50 tip endpoints")
    return pts


def broach(spec, gap_mm=0.020):
    # Offset the actual chord segments along their normals. The outer land
    # arcs are short and their chord sag is below the allowed clearance.
    points = section(spec)

    def outward(p, q):
        dx, dy = q[0] - p[0], q[1] - p[1]
        length = math.hypot(dx, dy)
        return dy / length, -dx / length

    profile = []
    for i, (x, y) in enumerate(points):
        a, b = outward(points[i - 1], (x, y))
        c, d = outward((x, y), points[(i + 1) % len(points)])
        shift = gap_mm / (1 + a * c + b * d)
        profile.append(
            [
                round((x + (a + c) * shift) / 25.4, 9),
                round((y + (b + d) * shift) / 25.4, 9),
            ]
        )
    return profile


if __name__ == "__main__":
    print(
        json.dumps(
            broach(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))),
            separators=(",", ":"),
        )
    )
