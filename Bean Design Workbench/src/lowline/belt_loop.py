"""Analytical tangent spans and two circular wraps, in mm, as a single annular solid."""

import math
from OCP.BRepBuilderAPI import (
    BRepBuilderAPI_MakeWire,
    BRepBuilderAPI_MakeEdge,
    BRepBuilderAPI_MakeFace,
)
from OCP.BRepPrimAPI import BRepPrimAPI_MakePrism
from OCP.GC import GC_MakeArcOfCircle
from OCP.gp import gp_Pnt, gp_Vec
from OCP.BRepCheck import BRepCheck_Analyzer


def build(p):
    spec = p["loop"]
    d = spec["centers"]
    width = spec["width"]
    cross = spec["axis"] == "X"

    def point(x, z):
        return gp_Pnt(-width / 2, x, z) if cross else gp_Pnt(x, -width / 2, z)

    def wire(extra):
        a, b = [r + extra for r in spec["inside"]]
        if min(a, b) <= 0 or a + b >= d:
            raise ValueError("Intersecting pulleys")
        c = (a - b) / d
        s = math.sqrt(1 - c * c)
        top_l, top_r = point(-d / 2 + c * a, s * a), point(d / 2 + c * b, s * b)
        bot_l, bot_r = point(-d / 2 + c * a, -s * a), point(d / 2 + c * b, -s * b)
        w = BRepBuilderAPI_MakeWire()

        def arc(start, mid, end):
            return BRepBuilderAPI_MakeEdge(
                GC_MakeArcOfCircle(start, mid, end).Value()
            ).Edge()

        w.Add(BRepBuilderAPI_MakeEdge(top_l, top_r).Edge())
        w.Add(arc(top_r, point(d / 2 + b, 0), bot_r))
        w.Add(BRepBuilderAPI_MakeEdge(bot_r, bot_l).Edge())
        w.Add(arc(bot_l, point(-d / 2 - a, 0), top_l))
        if not w.IsDone() or not w.Wire().Closed():
            raise ValueError("Belt boundary is not closed")
        return w.Wire()

    outer = BRepBuilderAPI_MakeFace(wire(spec["backing"]), True)
    inner = wire(0)
    inner.Reverse()
    outer.Add(inner)
    direction = gp_Vec(width, 0, 0) if cross else gp_Vec(0, width, 0)
    shape = BRepPrimAPI_MakePrism(outer.Face(), direction).Shape()
    if not BRepCheck_Analyzer(shape).IsValid():
        raise ValueError("Invalid endless belt")
    return shape
