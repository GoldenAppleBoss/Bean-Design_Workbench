"""SDS MK5n supplier Parasolid -> native CadQuery BReps, with bounded trim repair.

The pinned supplier A/B files have a common datum and ten solids per module.
Run in the CadQuery environment with the following isolated bridge beside this file.

    python -m pip install --target xt_deps --no-deps parasolid-kit==0.4.3 cadquery-ocp-novtk==7.9.3.1.1

Set SDS_XT_DEPS to use an existing target outside this directory. The converter
runs as a separate -S process to avoid crossing incompatible OCCT ABIs.
"""

from pathlib import Path
from tempfile import TemporaryDirectory
import os, sys, subprocess, hashlib
import numpy as np
import cadquery as cq
from OCP.ShapeAnalysis import ShapeAnalysis_FreeBounds
from OCP.BRepBuilderAPI import (
    BRepBuilderAPI_Sewing,
    BRepBuilderAPI_MakeSolid,
    BRepBuilderAPI_MakeFace,
)
from OCP.BRep import BRep_Tool
from OCP.BRepLib import BRepLib
from OCP.TopoDS import TopoDS
from OCP.gp import gp_Ax3, gp_Pnt, gp_Dir
from OCP.Geom import Geom_CylindricalSurface, Geom_ToroidalSurface
from OCP.ShapeFix import ShapeFix_Face, ShapeFix_Edge
from OCP.BRepAdaptor import BRepAdaptor_Surface
from scipy.optimize import brentq

SHA = {
    "A": "d07a0dfdf836404899c204d94af176e6d5ba1af24bf857a2816e49e9ab5b2070",
    "B": "cb7d454d6b81f6aa2d54f64b7b9ba7304ae1edd5f5cb35bc2a2ea035d92ee4c8",
}


def dim(s):
    bb = s.BoundingBox()
    return np.round([bb.xmin, bb.ymin, bb.zmin, bb.xmax, bb.ymax, bb.zmax], 4)


def sew(faces, eps=1e-5):
    t = BRepBuilderAPI_Sewing(eps)
    for s in faces:
        t.Add(s.wrapped)
    t.Perform()
    return cq.Shape.cast(t.SewedShape())


def wires(s):
    fb = ShapeAnalysis_FreeBounds(s.wrapped, 1e-5, False, False)
    return cq.Shape.cast(fb.GetClosedWires()).Wires(), cq.Shape.cast(
        fb.GetOpenWires()
    ).Wires()


def merge(s):
    mk = BRepBuilderAPI_MakeSolid()
    for sh in sorted(s.Shells(), key=lambda x: -len(x.Faces())):
        if not BRep_Tool.IsClosed_s(sh.wrapped):
            raise ValueError("unclosed supplier shell")
        sh.wrapped.Closed(True)
        mk.Add(sh.wrapped)
    solid = mk.Solid()
    if not BRepLib.OrientClosedSolid_s(solid):
        raise ValueError("invalid orientation")
    return cq.Solid(solid)


def cylinder(f):
    return (
        f.geomType() == "CYLINDER"
        and abs(BRepAdaptor_Surface(f.wrapped).Cylinder().Radius() - 46.355) < 1e-5
    )


def face(cy, w, holes=[]):
    mk = BRepBuilderAPI_MakeFace()
    mk.Init(cy, False, 1e-6)
    for q in [w] + holes:
        mk.Add(TopoDS.Wire_s(q.wrapped.Reversed()))
    face = mk.Face()
    for q in [w] + holes:
        for e in q.Edges():
            ShapeFix_Edge().FixAddPCurve(e.wrapped, face, False, 0.002)
    sf = ShapeFix_Face(face)
    sf.SetPrecision(0.002)
    sf.SetMaxTolerance(0.01)
    sf.Perform()
    f = cq.Shape.cast(sf.Result())
    return f


def patch(s):
    # Restore the periodic cylindrical lip from its existing four trim
    # wires. The two windows are voids. Three adjacent cylinder patches
    # avoid crossing an OCCT seam and share their longitudinal edges.
    # Reuse radii and manufacturer openings. Two small seams generated where the periodic cover meets its windows.
    fcs = [f for f in s.Faces() if not (cylinder(f) and len(f.Edges()) == 8)]
    s = sew(fcs, 0.001)
    ws = [w for w in sorted(wires(s)[0], key=lambda x: -x.Length()) if dim(w)[1] > 70]
    ax = gp_Ax3(gp_Pnt(-66.675, 95.25, 66.675), gp_Dir(0, -1, 0), gp_Dir(1, 0, 0))
    cy = Geom_CylindricalSurface(ax, 46.355)
    edge = ws[1].Edges()[0]
    vt = edge.startPoint()
    x = vt.x
    long = [e for e in ws[0].Edges() if e.Length() > 200][0]
    a, b = sorted([long.startPoint(), long.endPoint()], key=lambda p: p.x)
    middle = min(ws[0].Vertices(), key=lambda p: abs(p.Center().x - x)).Center()
    z1, z2 = [cq.Vector(v.x, vt.y, v.z) for v in (a, b)]
    vertical = [cq.Edge.makeLine(p, t) for p, t in [(a, z1), (middle, vt), (b, z2)]]
    for j in [0, 1, 2]:
        if j < 2:
            edges = [
                e
                for e in ws[0].Edges()
                if e.Length() < 200 and int(e.positionAt(0.5).x > x) == j
            ]
            closing = [vertical[j], vertical[j + 1]]
            holes = [w for w in ws[2:] if int(w.Center().x > x) == j]
            start, end = [(z1, vt), (vt, z2)][j]
            phi = np.mean(
                [np.arctan2(q.z - 66.675, q.x + 66.675) for q in [start, end]]
            )
            pt = cq.Vector(
                -66.675 + 46.355 * np.cos(phi), vt.y, 66.675 + 46.355 * np.sin(phi)
            )
        else:
            edges = [long]
            closing = [vertical[0], vertical[2]]
            holes = []
            start, end = z1, z2
            pt = cq.Vector(-66.675, vt.y, 66.675 - 46.355)
            cy = Geom_CylindricalSurface(
                gp_Ax3(
                    gp_Pnt(-66.675, 95.25, 66.675), gp_Dir(0, -1, 0), gp_Dir(0, 0, 1)
                ),
                46.355,
            )
        arc = cq.Edge.makeThreePointArc(start, pt, end)
        w = cq.Wire.assembleEdges(edges + closing + [arc])
        fcs += face(cy, w, holes).Faces()
    r = sew(fcs, 0.002)
    return r


def makeface(surf, edges):
    q = cq.Wire.assembleEdges(edges)
    f = face(surf, q)
    if not f.isValid() or f.Area() < 0:
        f = face(surf, cq.Wire(TopoDS.Wire_s(q.wrapped.Reversed())))
    assert f.isValid() and f.Area() > 0
    return f


def patchsmall(w):
    # The original cylinder (radius 2.88925) meets a 0.2413 fillet torus.
    # Solve their common trim on 31 planes, constrained at both ends by
    # the native arcs. Rebuild on analytic supports, not a planar patch.
    sg = 1 if w.Center().x < -66.675 else -1
    x0 = -66.675 - sg * 13.208
    xt = x0 - sg * 3.683
    yc = 59.65825
    yt = 62.3062
    zt = 29.21
    r = 2.88925
    R = 3.72745
    m = 0.2413
    a = (R * R - 3.683**2) ** 0.5

    def curve(z):
        def fn(t):
            return (
                (np.hypot(3.683 + r * np.sin(t), z) - R) ** 2
                + (yc + r * np.cos(t) - yt) ** 2
                - m**2
            )

        t = (
            0
            if abs(z) >= a
            else brentq(fn, 0, np.arcsin((np.sqrt(R**2 - z**2) - 3.683) / r))
        )
        return cq.Vector(x0 + sg * r * np.sin(t), yc + r * np.cos(t), zt + z)

    e = cq.Edge.makeSpline([curve(z) for z in np.linspace(-a, a, 31)])
    ce = [e]
    te = [e]
    for f in w.Edges():
        if f.geomType() != "CIRCLE" or 4 < f.Length() < 5:
            ce.append(f)
        else:
            te.append(f)
    cy = Geom_CylindricalSurface(
        gp_Ax3(gp_Pnt(x0, yc, 15.448), gp_Dir(0, 0, 1), gp_Dir(0, -1, 0)), r
    )
    tr = Geom_ToroidalSurface(
        gp_Ax3(gp_Pnt(xt, yt, zt), gp_Dir(0, 1, 0), gp_Dir(-sg, 0, 0)), R, m
    )
    return makeface(cy, ce).Faces() + makeface(tr, te).Faces()


def fill(s):
    r = patch(s)
    n = r.Faces()
    for w in wires(r)[0]:
        n += patchsmall(w)
    r = sew(n, 0.002)
    so = merge(r)
    assert so.isValid() and so.Volume() > 100000
    return so


def assemble(side, folder, stage):
    def body(i):
        return cq.Shape.importBrep(str(folder / f"MK5n-{side}.{i}.brep"))

    def turn(s):
        return s.rotate((-66.675, 0, 0), (-66.675, 1, 0), 180) if side == "B" else s

    wi, fi = (8, 9) if side == "A" else (6, 8)
    wheel = body(wi)
    if not wheel.Solids():
        wheel = merge(sew(wheel.Faces(), 0.002))
    fork = turn(fill(turn(body(fi))))
    case = merge(sew(body(0).Faces(), 0.002))
    fixed = cq.Compound.makeCompound(
        [case] + [body(i) for i in range(1, 10) if i not in (wi, fi)]
    )
    for suffix, part, solids, faces, volume in [
        ("W", wheel, 1, 98, 410862.54),
        ("F", fork, 1, 414, 131364.29 if side == "A" else 131344.59),
        ("", fixed, 8, 1272, 728254.50),
    ]:
        key = "MK5n" + side + suffix
        if (
            len(part.Solids()) != solids
            or len(part.Faces()) != faces
            or not part.isValid()
            or abs(part.Volume() - volume) > 1.0
        ):
            raise ValueError(f"{key} failed supplier geometry validation")
        tmp = stage / (key + ".brep.tmp")
        part.exportBrep(str(tmp))
        tmp.replace(stage / (key + ".brep"))
        (stage / (key + ".pkl")).unlink(missing_ok=True)
        print(f"{key}: {solids} solids, {faces} faces", flush=True)


def load(vendor, stage):
    here = Path(__file__).resolve().parent
    stage = Path(stage)
    stage.mkdir(parents=True, exist_ok=True)
    deps = Path(os.environ.get("SDS_XT_DEPS", here / "xt_deps")).resolve()
    if not (deps / "parasolid_kit").is_dir():
        raise RuntimeError(
            "Install isolated XT conversion dependencies as described in import_mk5n.py"
        )
    files = []
    for side, digest in SHA.items():
        src = Path(vendor).resolve() / f"MK5n-{side}.x_t"
        if hashlib.sha256(src.read_bytes()).hexdigest() != digest:
            raise ValueError(f"Unexpected supplier revision for {src.name}")
        files.append(str(src))
    with TemporaryDirectory(dir=stage.parent) as tmp:
        subprocess.run(
            [sys.executable, "-S", str(here / "convert_xt.py"), *files],
            env={**os.environ, "PYTHONPATH": str(deps)},
            check=True,
            cwd=tmp,
        )
        for side in SHA:
            assemble(side, Path(tmp), stage)


if __name__ == "__main__":
    load(Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else Path("cache"))
