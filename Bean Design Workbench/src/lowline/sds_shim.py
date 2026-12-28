"""Die-cut 0.005 inch shim between motor face and common SDS seat, dimensions in mm.

Local motor top face is Z=0. The annulus sits above it. Clock the shim
with the motor and lower both by the stock thickness to retain the motor
register, screw engagement and the internal shaft-tip clearance.
"""

from math import cos, sin, radians, pi
from OCP.BRepAlgoAPI import BRepAlgoAPI_Cut
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepPrimAPI import BRepPrimAPI_MakeCylinder
from OCP.gp import gp_Ax2, gp_Pnt, gp_Dir

GAUGE = 0.127
BORE = 19.40
THROUGH = 5.20
# Outside diameter, mounting bolt circle, face X (inward), face Y (inward),
# clocking and housing pattern in the A frame. B mirrors the hole pattern.
SPEC = {
    "X60": (57.6, 50.8, 160.4518, 55.4482, (-130, -50), (170, -100, 80)),
    "X44": (
        42.4,
        34.925,
        144.525901965214,
        105.000000058,
        (-67, -113),
        (-127, -37, 143),
    ),
}


def layout(kind, hand, angle=None):
    od, circle, x, y, clocks, pattern = SPEC[kind]
    sign = {"mk5nA": 1, "mk5nB": -1}[hand]
    if angle is None:
        angle = clocks[sign < 0]
    holes = []
    for theta in pattern:
        local = (sign * theta - angle) % 360
        if abs(local / 30 - round(local / 30)) > 1e-7 or abs(local - 270) < 1e-7:
            raise ValueError("Motor clock misses threaded position")
        holes.append(
            (circle / 2 * cos(radians(local)), circle / 2 * sin(radians(local)))
        )
    return od, holes, angle, (66.675 - x, sign * (66.675 - y))


def shim(kind, hand, angle=None, thickness=GAUGE):
    od, holes, _, _ = layout(kind, hand, angle)
    blank = BRepPrimAPI_MakeCylinder(od / 2, thickness).Shape()
    for x, y, diameter in [(0, 0, BORE), *[(u, v, THROUGH) for u, v in holes]]:
        axis = gp_Ax2(gp_Pnt(x, y, -1), gp_Dir(0, 0, 1))
        punch = BRepPrimAPI_MakeCylinder(axis, diameter / 2, thickness + 2).Shape()
        op = BRepAlgoAPI_Cut(blank, punch)
        if not op.IsDone():
            raise ValueError("Incomplete shim cut")
        blank = op.Shape()
    if not BRepCheck_Analyzer(blank).IsValid():
        raise ValueError("Invalid shim")
    return blank


def module_shim(kind, hand, angle=None, thickness=GAUGE):
    from vendor import move

    _, _, yaw, (x, y) = layout(kind, hand, angle)
    c, s = cos(radians(yaw)), sin(radians(yaw))
    return move(
        shim(kind, hand, yaw, thickness),
        [[c, -s, 0], [s, c, 0], [0, 0, 1]],
        [x, y, 116.68125 - thickness],
    )


def mass_kg(kind, thickness=GAUGE):
    """Theoretical 301 stainless blank at 7.93 g/cm³, punched."""
    od = SPEC[kind][0]
    return pi * 0.25 * (od**2 - BORE**2 - 3 * THROUGH**2) * thickness * 7.93e-6
