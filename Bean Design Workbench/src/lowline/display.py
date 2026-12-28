"""Tessellate the same custom local solids used by export.py, including all cuts."""

import base64
import hashlib
import json
from pathlib import Path
import numpy as np
from OCP.BRep import BRep_Tool
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
from OCP.TopExp import TopExp_Explorer
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS


def section(shape):
    # Keep face-local vertices separate so a fillet shades smoothly while
    # the corners of the adjacent flat stock stay sharp.
    BRepMesh_IncrementalMesh(shape, 0.055, False, 0.24, False)
    pts, indices = [], []
    ex = TopExp_Explorer(shape, TopAbs_FACE)
    while ex.More():
        face = TopoDS.Face_s(ex.Current())
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(face, loc)
        if tri is None:
            raise ValueError("Untessellated CAD face")
        t = loc.Transformation()
        k = len(pts) - 1
        pts.extend(
            tri.Node(i).Transformed(t).Coord() for i in range(1, tri.NbNodes() + 1)
        )
        flip = face.Orientation() == TopAbs_REVERSED
        for j in range(1, tri.NbTriangles() + 1):
            a, b, c = tri.Triangle(j).Get()
            indices.extend((a + k, c + k, b + k) if flip else (a + k, b + k, c + k))
        ex.Next()
    if len(pts) >= 65536 or not indices:
        raise ValueError("Invalid mesh size")
    vertices = (np.array(pts) / 25.4).astype("<f4").tobytes()
    faces = np.array(indices, dtype="<u2").tobytes()
    return vertices, faces


def pack(model, positions, shapes):
    by_id, group, lookup = {}, [], {}
    for name, (key, _) in positions.items():
        v, f = section(shapes[key])
        digest = hashlib.sha256(v + f).digest()
        if digest not in lookup:
            lookup[digest] = len(group)
            group.append([base64.b64encode(a).decode("ascii") for a in (v, f)])
        by_id[name] = lookup[digest]
    data = json.dumps(dict(byId=by_id, mesh=group), separators=(",", ":"))
    out = Path(model).parent / "low-fabricated-h.js"
    out.write_text(
        "globalThis.LowFabricated=" + data + "\n", encoding="ascii", newline="\n"
    )
    print(
        len(by_id),
        "custom placements,",
        len(group),
        "display meshes,",
        len(data),
        "bytes",
    )
