"""Check three supplier placements on the same frame. Units mm."""

import sys, json, math
from pathlib import Path
import numpy as np
import fcl
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS
from OCP.BRep import BRep_Tool
from OCP.TopExp import TopExp_Explorer
from export import definitions
from sds import ROOT, U, placement, module


def surface(o):
    BRepMesh_IncrementalMesh(o, 0.12, False, 0.27, True)
    pts, faces = [], []
    ex = TopExp_Explorer(o, TopAbs_FACE)
    while ex.More():
        face = TopoDS.Face_s(ex.Current())
        loc = TopLoc_Location()
        t = BRep_Tool.Triangulation_s(face, loc)
        if t:
            mat = loc.Transformation()
            base = len(pts) - 1
            pts.extend(
                t.Node(j).Transformed(mat).Coord() for j in range(1, 1 + t.NbNodes())
            )
            for j in range(1, 1 + t.NbTriangles()):
                a, b, c = t.Triangle(j).Get()
                faces.append(
                    (a + base, c + base, b + base)
                    if face.Orientation() == TopAbs_REVERSED
                    else (a + base, b + base, c + base)
                )
        ex.Next()
    points = np.array(pts)
    geom = fcl.BVHModel()
    geom.beginModel(len(pts), len(faces))
    geom.addSubModel(points, np.array(faces))
    geom.endModel()
    return geom, points.min(axis=0), points.max(axis=0)


def distance(a, b):
    return fcl.distance(a, b, fcl.DistanceRequest(), fcl.DistanceResult())


def screen(path, chosen=False):
    m = json.loads(Path(path).read_bytes())

    # Compare module options with the same rail landing faces. Bolt pitch
    # and rail trim are checked separately against the selected STEP.
    def keep(p):
        if p.get("vendor") in [
            "rail",
            "swerve",
            "moduleBolt",
            "mk5nA",
            "mk5nB",
        ] or p.get("pivot"):
            return False
        x, y, z = np.array(p["center"]) / U
        dx, dy, dz = np.array(p["size"]) / (2 * U)
        return abs(x) + dx > 4.4 and abs(y) + dy > 4.4 and z - dz < 6.4

    neighbours = [p for p in m["parts"] if keep(p)]
    spec = json.loads((ROOT / "LowUpgrade/vendor.json").read_bytes())
    loc, geo = definitions(neighbours, spec)
    fixed = {}
    for name, (key, tr) in loc.items():
        shape, lo, hi = surface(geo[key].Moved(tr))
        fixed[name] = (fcl.CollisionObject(shape), lo, hi)
    print(len(fixed), "surrounding pieces", flush=True)
    cases = {}
    for style in ("X", "Y", "I"):
        meshes = {}
        for x, y in [(1, 1), (1, -1), (-1, 1), (-1, -1)]:
            key, R, t = placement(x, y, style)
            corner = ("L" if y > 0 else "R") + ("F" if x > 0 else "R")
            if chosen:
                active = next(p for p in m["parts"] if p["id"] == corner + "mod")
                if active["vendor"] != key or not np.array_equal(active["rotation"], R):
                    continue
                assert np.allclose(active["center"], t)
            if key not in meshes:
                meshes[key] = {k: surface(o) for k, o in module(key).items()}
            overlaps = []
            nearest = []
            for name, (obj, l, h) in meshes[key].items():
                lo = np.minimum(R @ l, R @ h) + t
                hi = np.maximum(R @ l, R @ h) + t
                live = fcl.CollisionObject(obj, fcl.Transform(R.astype(float), t))
                for k, (target, a, b) in fixed.items():
                    if max(np.max(a - hi), np.max(lo - b)) > 12:
                        continue
                    if k.startswith("b0") and "skin" in k:
                        continue  # bumper at outer frame planes
                    if fcl.collide(
                        live, target, fcl.CollisionRequest(), fcl.CollisionResult()
                    ):
                        overlaps.append([name, k])
                    elif name in ("drive", "steering"):
                        d = distance(live, target)
                        if d > 0:
                            nearest.append([round(d, 4), name, k])
            cases[corner + "-" + style] = dict(
                vendor=key, overlaps=overlaps, nearest_mm=sorted(nearest)[:5]
            )
            print(corner, style, overlaps, sorted(nearest)[:1], flush=True)
    return cases


if __name__ == "__main__":
    result = screen(sys.argv[1], "--installed" in sys.argv)
    Path(sys.argv[2]).write_bytes((json.dumps(result, indent=1) + "\n").encode())
