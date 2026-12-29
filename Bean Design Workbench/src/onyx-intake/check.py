import vtk
from vtk.util.numpy_support import numpy_to_vtk, numpy_to_vtkIdTypeArray


def poly(v, t):
    pts = vtk.vtkPoints()
    pts.SetData(numpy_to_vtk(v, deep=True))
    cells = vtk.vtkCellArray()
    cells.SetCells(
        len(t) // 3,
        numpy_to_vtkIdTypeArray(
            np.c_[np.full(len(t) // 3, 3), np.array(t).reshape(-1, 3)]
            .astype(np.int64)
            .flatten(),
            deep=True,
        ),
    )
    mesh = vtk.vtkPolyData()
    mesh.SetPoints(pts)
    mesh.SetPolys(cells)
    return mesh


import numpy as np, json, gzip, sys, math
from pathlib import Path

d = json.loads(
    gzip.decompress((Path(sys.argv[1]) / "src/crystal/onyx-r9.bin").read_bytes())
)


def rot(a):
    r = np.eye(3)
    for i, t in enumerate(a):
        b = (i + 1) % 3
        c = (i + 2) % 3
        r[[b, c]] = (
            np.array([[math.cos(t), -math.sin(t)], [math.sin(t), math.cos(t)]])
            @ r[[b, c]]
        )
    return r


still = []
moving = []
other = {}
for id, n, k, m, color, p, a, mat, sy in d["items"]:
    v, t = d["mesh"][m]
    v = np.array(v).reshape(-1, 3) * 0.001 @ rot(a).T + p
    b = np.r_[v.min(0), v.max(0)]
    if id.startswith("DR-"):
        assert b[0] >= -13 and b[1] >= -14.25 and b[4] <= 14.25 and b[3] <= 18.1, (
            id,
            b,
        )
    if k in ("Tray", "Roll0", "Roll1", "Relay", "Bridge1"):
        moving.append((id, v, t))
    elif k == "GearB":
        other[id] = (v, t, k)
        still.append((id, b[:3], b[3:], poly(v, t)))
    elif (
        k
        in (
            "Frame",
            "TrayInput",
            "TrayIdler",
            "Bridge2",
            "GearA",
            "GearB",
            "Return",
            "Roll2",
        )
        and b[0] < 0
        and b[2] < 32
    ):
        still.append((id, b[:3], b[3:], poly(v, t)))
lo = np.array([r[1] for r in still])
hi = np.array([r[2] for r in still])
center = d["links"]["Tray"]["center"]
seen = set()
for u in np.linspace(0, 2.43, 48):
    hits = set()
    xmin = 0
    for i, w, t in moving:
        v = (w - center) @ rot([0, -u, 0]).T + center
        a = v.min(0)
        b = v.max(0)
        xmin = min(xmin, a[0])
        obj = None
        for idx in np.where(((a + 0.004 < hi) & (b - 0.004 > lo)).all(axis=1))[0]:
            key, l, h, V = still[idx]
            if (i, key) in seen:
                continue
            if key in other:
                w2, t2, k2 = other[key]
                c = d["links"][k2]["center"]
                V = poly((w2 - c) @ rot([0, u, 0]).T + c, t2)
            if obj is None:
                obj = poly(v, t)
            x = vtk.vtkCollisionDetectionFilter()
            for j, m in enumerate([obj, V]):
                x.SetInputData(j, m)
                x.SetTransform(j, vtk.vtkTransform())
            x.SetCollisionModeToFirstContact()
            x.Update()
            if x.GetNumberOfContacts():
                hits.add((i, key))
    seen.update(hits)
    if hits or u in [0, 2.43]:
        print(round(u, 3), round(xmin, 3), sorted(hits), flush=True)
assert not seen, seen
