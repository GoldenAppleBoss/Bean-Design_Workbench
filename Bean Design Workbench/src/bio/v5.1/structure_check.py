"""Validate the formed deck, WCP spacers and bumper stack in a fresh build.

Run python structure_check.py after build.py. The checks use the BRep cylindrical
seats and component transforms. The printed projections are nominal, in mm.
Use --views to render the bare mounting structure and a bolted cutaway.
"""

from state import *
from pathlib import Path
from OCP.BRepAdaptor import BRepAdaptor_Surface

origin = json.loads(Path("provenance.json").read_text())["origin"]
base = [i for i in items if i[2] in (1, 3)]


def select(name):
    return [i for i in base if i[1] == name]


def one(rows):
    assert len(rows) == 1, [r[0] for r in rows]
    return rows[0]


def member(name, p):
    return one([r for r in select(name) if np.linalg.norm(r[8][:3, 3] - p) < 0.001])


@lru_cache(None)
def bores(k):
    solid = cq.Shape.importBrep(f"brep/{k}.brep")
    assert solid.isValid() and len(solid.Solids()) == 1, k
    result = []
    for f in solid.Faces():
        if f.geomType() == "CYLINDER":
            c = BRepAdaptor_Surface(f.wrapped).Cylinder()
            result.append(
                (
                    c.Radius(),
                    np.array(c.Location().Coord()),
                    np.array(c.Axis().Direction().Coord()),
                )
            )
    return result


def bore(item, center, axis, radius):
    matrix = item[8]
    normal = matrix[:3, :3].T @ np.array(axis)
    local = matrix[:3, :3].T @ (center - matrix[:3, 3])
    assert any(
        abs(R - radius) < 1e-5
        and abs(normal @ A) > 0.999999
        and np.linalg.norm(np.cross(normal, P - local)) < 0.001
        for R, P, A in bores(item[3])
    ), (item[0], center, radius)


def check():
    pan = one(select("Cross pan • integral bent flanges"))
    assert len(select("Drilled 2 × 1 rail")) == 4
    assert len(select("Rail crush tube")) == 16
    assert len(select("Frame thin lock nut")) == 28
    assert len(select("Permanent deck clamp")) == 12
    assert len(select("Backer captive through bolt")) == 16
    assert len(select("Bumper corner splice • tapped")) == 4
    assert len(select("Corner splice SHCS")) == 16
    for n in [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)]:
        axis = np.array(n, dtype=float)
        cross = np.array([abs(n[1]), abs(n[0]), 0.0])

        def at(r, u, z):
            return axis * r + cross * u + np.array([0, 0, z])

        rail = member("Drilled 2 × 1 rail", at(342.9, 0, 69.85))
        board = one(
            [i for i in select("Bumper backer") if np.allclose(i[8][:3, 0], axis)]
        )
        outer = 177.8 if n[0] else 152.4
        for u, z in [
            (-outer, 57.15),
            (outer, 57.15),
            (0, 57.15),
            (-101.6, 57.15),
            (101.6, 57.15),
            (-63.5, 82.55),
            (63.5, 82.55),
        ]:
            bore(pan, at(328.6125, u, z), n, 2.4892)
            bore(rail, at(342.9, u, z), n, 2.4892)
            if u == 0 or abs(u) == outer:
                bolt = member("Permanent deck clamp", at(328.6125 - 0.8 - 31.193, u, z))
                assert np.allclose(bolt[8][:3, 2], axis)
                member("Frame thin lock nut", at(331.7875 + 0.8 + 2.3749, u, z))
                member("Frame washer", at(328.2125, u, z))
                member("Frame washer", at(332.1875, u, z))
                assert origin[bolt[0]][0] == "0266"
                continue
            sleeve = member("Rail crush tube", at(342.9, u, z))
            assert origin[sleeve[0]][0] == "0226"
            bore(sleeve, at(342.9, u, z), n, 2.4892)
            bore(board, at(372, u, z), n, 2.60)
            bore(board, at(372, u, z), n, 5.4)
            spreader = one(
                [
                    t
                    for t in select("Backer load spreader")
                    if np.allclose(t[8][:3, 3], at(359.63125, 0, 0))
                    and (np.array(props[t[3]][1])[0] * u > 0)
                ]
            )
            bore(spreader, at(359.63125, u, z), n, 2.55)
            bolt = member("Backer captive through bolt", at(374.7029, u, z))
            assert origin[bolt[0]][0] == "0259" and np.allclose(bolt[8][:3, 2], axis)
            member("Frame washer", at(371.7375, u, z))
            member("Frame washer", at(328.2125, u, z))
            member("Frame thin lock nut", at(325.4376, u, z))
        for u in (-330.2, 330.2):
            for z in (54, 112):
                bore(board, at(372, u, z), n, 2.60)
                bolt = member(
                    "Corner splice SHCS", at(379.5375 - 9.45 + 0.8 + 31.193, u, z)
                )
                assert np.allclose(bolt[8][:3, 2], -axis)
                target = at(359.63125, u, z)
                bracket = min(
                    select("Bumper corner splice • tapped"),
                    key=lambda b: np.linalg.norm(
                        b[8][:3, :3] @ np.asarray(props[b[3]][1]) - target
                    ),
                )
                bore(bracket, target, n, 2.413)
    for x, y in [(40, 104), (97, 63.5)]:
        for s in (-1, 1):
            for t in (-1, 1):
                bore(pan, np.array([s * x, t * y, 27]), (0, 0, 1), 2.55)
    projection = 50.8 - (15.875 - 8.2 + 8.0625 + 25.4 + 1.5875 + 2 * 0.8 + 4.7498)
    assert projection > 2 * 25.4 / 32
    print(
        "One pan solid, 28 matched rail stations, 12 independent clamps, 16 sleeved through joints,",
        "16 corner screws and eight battery stations passed.",
    )
    print(
        "Through-bolt projection beyond nut",
        round(projection, 4),
        "mm,",
        round(projection * 32 / 25.4, 2),
        "pitches. Nominal, excluding tolerances.",
    )


def views():
    # These views isolate the geometry in the shipped assembly. The small cut
    # uses the real threaded bolt and sections the other parts at its axis.
    import vtk as v
    from vtk.util.numpy_support import numpy_to_vtk as tv, numpy_to_vtkIdTypeArray as ti

    ren = v.vtkRenderer()
    window = v.vtkRenderWindow()
    window.SetOffScreenRendering(True)
    window.AddRenderer(ren)
    window.SetSize(1500, 1050)
    window.SetMultiSamples(4)
    ren.SetBackground(0.80, 0.85, 0.9)
    ren.SetBackground2(0.96, 0.98, 1)
    ren.GradientBackgroundOn()

    def drawing(name, center, angle, scale, cut=False, drives=False):
        ren.RemoveAllViewProps()
        for i in items:
            if (i[2] != 1 and not (drives and i[2] == 2)) or i[5] in (
                "Bumper foam",
                "Fabric",
            ):
                continue
            M = i[8]
            a, b = mesh[i[3]]
            verts = a @ M[:3, :3].T + M[:3, 3]
            if cut:
                lo, hi = verts.min(0), verts.max(0)
                if lo[0] > 382 or hi[0] < 320 or lo[1] > 101.6 or hi[1] < 101.6:
                    continue
            points = v.vtkPoints()
            points.SetData(tv(verts, deep=True))
            faces = v.vtkCellArray()
            faces.SetData(3, ti(b.astype(np.int64).flatten(), deep=True))
            pd = v.vtkPolyData()
            pd.SetPoints(points)
            pd.SetPolys(faces)
            mapper = v.vtkPolyDataMapper()
            if cut and i[1] != "Backer captive through bolt":
                plane = v.vtkPlane()
                plane.SetOrigin(0.0, 101.6, 0.0)
                plane.SetNormal(0.0, 1.0, 0.0)
                planes = v.vtkPlaneCollection()
                planes.AddItem(plane)
                clean = v.vtkCleanPolyData()
                clean.SetAbsoluteTolerance(0.0005)
                clean.ToleranceIsAbsoluteOn()
                clean.SetInputData(pd)
                clip = v.vtkClipClosedSurface()
                clip.SetInputConnection(clean.GetOutputPort())
                clip.SetClippingPlanes(planes)
                clip.GenerateFacesOn()
                clip.Update()
                mapper.SetInputData(clip.GetOutput())
            else:
                mapper.SetInputData(pd)
            actor = v.vtkActor()
            actor.SetMapper(mapper)
            pr = actor.GetProperty()
            pr.SetAmbient(0.32)
            pr.SetDiffuse(0.72)
            pr.SetSpecular(0.16)
            pr.SetSpecularPower(17)
            palette = {
                "Drilled 2 × 1 rail": "306992",
                "Bumper backer": "B98151",
                "Cross pan • integral bent flanges": "A2B0BE",
                "Bumper corner splice • tapped": "007C80",
                "Backer load spreader": "007C80",
                "Rail crush tube": "B0B8C2",
                "Frame thin lock nut": "EB9127",
                "Backer captive through bolt": "EB9127",
                "Permanent deck clamp": "EB9127",
                "Corner splice SHCS": "EB9127",
            }
            color = palette.get(i[1], i[4][1:] if i[2] == 2 else "425363")
            pr.SetColor(*(np.asarray(list(bytes.fromhex(color))) / 255))
            ren.AddActor(actor)
        cam = ren.GetActiveCamera()
        cam.SetParallelProjection(True)
        cam.SetFocalPoint(*center)
        cam.SetPosition(*(np.array(center) + np.array(angle) * 2100))
        cam.SetViewUp(*((0, 1, 0) if angle[2] == -1 else (0, 0, 1)))
        cam.SetParallelScale(scale)
        ren.ResetCameraClippingRange()
        window.Render()
        cap = v.vtkWindowToImageFilter()
        cap.SetInput(window)
        cap.Update()
        png = v.vtkPNGWriter()
        png.SetFileName("structure-" + name + ".png")
        png.SetInputData(cap.GetOutput())
        png.Write()

    drawing("underside", (0, 0, 70), (0, 0, -1), 399, drives=True)
    drawing("frame", (0, 0, 70), (0.72, -1, 1.1), 452, drives=True)
    drawing("joint", (302, 1, 58), (-0.95, -0.51, 0.68), 176)
    drawing("corner", (300, 300, 71), (-0.55, -1, 1.04), 130)
    drawing("section", (351.15, 101.6, 59.9), (0.09, -1, 0.14), 26.3, cut=True)


if __name__ == "__main__":
    check()
    if "--views" in sys.argv:
        views()
