"""Rebuild the Crystal Caverns match proxy from the STEP-derived Onyx mesh.
Python 3, NumPy, SciPy, VTK 9.3. Preserve each placement, pivot and material.
"""

import gzip, json
from pathlib import Path
import numpy as np
import vtk
from vtk.util.numpy_support import numpy_to_vtk, numpy_to_vtkIdTypeArray, vtk_to_numpy


def hull(p):
    # A disconnected fastener or breaker can lose an entire end during
    # edge collapse. Keep support points, including all six axial extrema.
    from scipy.spatial import ConvexHull

    directions = np.indices((3, 3, 3)).reshape(3, -1).T - 1
    v = np.unique(p[(p @ directions.T).argmax(0)], axis=0)
    if np.linalg.matrix_rank(v - v[0]) < 3:
        return None
    h = ConvexHull(v)
    f = h.simplices.copy()
    a, b, c = v[f].transpose(1, 0, 2)
    flip = (np.cross(b - a, c - a) * h.equations[:, :3]).sum(1) < 0
    f[flip] = f[flip, ::-1]
    return [v.ravel().tolist(), f.ravel().tolist()]


def facet(raw):
    points, faces = raw
    p = np.asarray(points, dtype=float).reshape(-1, 3)
    f = np.asarray(faces, dtype=np.int64).reshape(-1, 3)
    size = np.ptp(p, axis=0).max()
    target = int(
        np.interp(
            size,
            [0, 500, 1000, 2500, 5000, 12000, 30000],
            [12, 24, 52, 100, 200, 420, 750],
        )
    )
    if len(f) <= target:
        return raw
    vertices = vtk.vtkPoints()
    vertices.SetData(numpy_to_vtk(p, deep=True))
    cells = vtk.vtkCellArray()
    cells.SetData(3, numpy_to_vtkIdTypeArray(f.ravel(), deep=True))
    poly = vtk.vtkPolyData()
    poly.SetPoints(vertices)
    poly.SetPolys(cells)
    weld = vtk.vtkCleanPolyData()
    weld.SetInputData(poly)
    weld.ConvertPolysToLinesOff()
    weld.ConvertLinesToPointsOff()
    dec = vtk.vtkQuadricDecimation()
    dec.SetInputConnection(weld.GetOutputPort())
    dec.VolumePreservationOn()
    dec.SetTargetReduction(1 - target / len(f))
    dec.Update()
    out = dec.GetOutput()
    if not out.GetNumberOfPolys():
        return hull(p) or raw
    v = vtk_to_numpy(out.GetPoints().GetData()).astype(float)
    idx = vtk_to_numpy(out.GetPolys().GetConnectivityArray()).reshape(-1, 3)
    span = np.ptp(v, axis=0)
    if (
        not np.isfinite(v).all()
        or np.any(span < 0.85 * np.ptp(p, axis=0))
        or len(idx) > 3 * target
    ):
        return hull(p) or raw
    v = p.min(0) + (v - v.min(0)) * np.ptp(p, axis=0) / np.where(span > 0, span, 1)
    assert idx.max() < len(v) and idx.min() >= 0
    return [v.round(2).ravel().tolist(), idx.ravel().tolist()]


root = Path(__file__).resolve().parent
data = json.loads(gzip.decompress((root / "onyx-r9.bin").read_bytes()))
proxy = {k: data[k] for k in ["items", "home", "links", "followers", "chain25", "name"]}
proxy["mesh"] = [facet(row) for row in data["mesh"]]


def triangles(d):
    return sum(len(d["mesh"][i[3]][1]) // 3 for i in d["items"])


print(triangles(data), triangles(proxy))
out = gzip.compress(
    json.dumps(proxy, separators=(",", ":"), allow_nan=False).encode(),
    compresslevel=6,
    mtime=0,
)
print(len(out))
(root.parent / "play" / "onyx-match.bin").write_bytes(out)
