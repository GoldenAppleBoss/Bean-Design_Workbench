"""Validate the flat sheet, WCP spacers and bumper stack in a fresh build.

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


def extent(item, axis):
    vertices = mesh[item[3]][0]
    m = item[8]
    along = vertices @ (m[:3,:3].T @ axis) + axis @ m[:3,3]
    return np.array([along.min(), along.max()])


@lru_cache(None)
def vertical_rail_holes(k):
    # Check which walls are actually drilled. A hole through the top tube
    # wall must exist only at a swerve module station.
    body = cq.Shape.importBrep(f"brep/{k}.brep")
    centers = []
    for f in body.Faces():
        if f.geomType() != "CYLINDER":
            continue
        cylinder = BRepAdaptor_Surface(f.wrapped).Cylinder()
        if abs(cylinder.Radius() - 2.55) < 1e-5 and abs(cylinder.Axis().Direction().Y()) > .99999:
            x, y, z = f.Center().toTuple()
            centers.append((round(x, 4), round(y, 5), round(z, 4)))
    return sorted(centers)


def check():
    pan = one(select("Flat bellypan • 6061"))
    assert len(select("Drilled 2 × 1 rail")) == 4
    assert len(select("Rail crush tube")) == 16
    assert len(select("Frame thin lock nut")) == 56
    assert len(select("Permanent deck clamp")) == 40
    assert len(select("Backer captive through bolt")) == 16
    assert len(select("Bumper corner splice • tapped")) == 4
    assert len(select("Corner splice SHCS")) == 16
    up = np.array([0., 0., 1.])
    assert pan[5] == "6061"
    assert np.allclose(extent(pan, up), [42.8625, 44.45], atol=1e-5)
    projections = []
    for n in [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)]:
        axis = np.array(n, dtype=float)
        cross = np.array([abs(n[1]), abs(n[0]), 0.0])

        def at(r, u, z):
            return axis * r + cross * u + np.array([0, 0, z])

        rail = member("Drilled 2 × 1 rail", at(342.9, 0, 69.85))
        board = one(
            [i for i in select("Bumper backer") if np.allclose(i[8][:3, 0], axis)]
        )
        stations = [round(38.1 * j, 4) for j in range(-4, 5)]
        if n[0]:
            stations = [-177.8, *stations, 177.8]
        module = [-241.3, -203.2, 203.2, 241.3]
        expected = [(x, -24.60625, 0) for x in stations + module]
        expected.extend((x, 24.60625, 0) for x in module)
        assert vertical_rail_holes(rail[3]) == sorted(expected), rail[0]
        assert np.isclose(extent(rail, up)[0], 44.45)
        for u in stations:
            bore(pan, at(342.9, u, 43.65625), up, 2.55)
            bore(rail, at(342.9, u, 45.24375), up, 2.55)
            extra = 1.5875 if n[0] and abs(u)==76.2 else 0.
            if extra:
                angle=next(i for i in select("Battery support angle") if props[i[3]][1][1]*u>0)
                bore(angle,at(342.9,u,42),up,2.55)
            bolt = member("Permanent deck clamp", at(342.9, u, 42.8625 - extra - .8 - 31.193))
            assert np.allclose(bolt[8][:3, 2], up)
            assert origin[bolt[0]][0] == "0266"
            for name, sku, z, thick in [
                ("Frame washer", "0197", 42.0625 - extra, .8),
                ("Frame washer", "0197", 46.0375, .8),
                ("Frame thin lock nut", "0326", 46.8375, 4.7498),
            ]:
                part = member(name, at(342.9, u, z + thick / 2))
                assert origin[part[0]][0] == sku
                assert np.allclose(extent(part, up), [z, z + thick], atol=.001)
            projections.append(extent(bolt, up)[1] - 51.5873)
        for u, z in [(-101.6, 57.15), (101.6, 57.15), (-63.5, 82.55), (63.5, 82.55)]:
            bore(rail, at(342.9, u, z), n, 2.4892)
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
            member("Frame washer", at(329.8, u, z))
            member("Frame thin lock nut", at(327.0251, u, z))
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
    assert len(projections) == 40 and min(projections) > 2 * 25.4 / 32
    projection = 50.8 - (15.875 - 8.2 + 8.0625 + 25.4 + 2 * 0.8 + 4.7498)
    assert projection > 2 * 25.4 / 32
    print("Single 1.5875 mm flat 6061 sheet, Z 42.8625 to 44.45. Modeled mass %.2f g." % (mass(pan) * 1000))
    print("40 independent lower-wall pan clamps, 16 sleeved bumper joints and 16 corner screws passed.")
    print("Pan screw minimum projection %.3f mm. Bumper screw projection %.3f mm." % (min(projections), projection))
    print("Nominal CAD checks only. Verify thread engagement, nut locking and sheet stiffness under load.")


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

    def drawing(name, center, angle, scale, cut=None, drives=False):
        ren.RemoveAllViewProps()
        for i in items:
            if (i[2] != 1 and i[1] not in ("Battery support angle","Stringer clamp","Stringer washer","Stringer lock nut","Battery bay mount") and not (drives and i[2] == 2)) or i[5] in (
                "Bumper foam",
                "Fabric",
            ):
                continue
            M = i[8]
            a, b = mesh[i[3]]
            verts = a @ M[:3, :3].T + M[:3, 3]
            if cut is not None:
                lo, hi = verts.min(0), verts.max(0)
                if lo[0] > 382 or hi[0] < 320 or lo[1] > cut or hi[1] < cut:
                    continue
            points = v.vtkPoints()
            points.SetData(tv(verts, deep=True))
            faces = v.vtkCellArray()
            faces.SetData(3, ti(b.astype(np.int64).flatten(), deep=True))
            pd = v.vtkPolyData()
            pd.SetPoints(points)
            pd.SetPolys(faces)
            mapper = v.vtkPolyDataMapper()
            if cut is not None and i[1] not in ("Backer captive through bolt", "Permanent deck clamp"):
                plane = v.vtkPlane()
                plane.SetOrigin(0.0, cut, 0.0)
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
                "Flat bellypan • 6061": "A2B0BE",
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
    drawing("joint", (302, 1, 58), (-0.95, -0.51, -0.68), 176)
    drawing("corner", (300, 300, 71), (-0.55, -1, 1.04), 130)
    drawing("section", (351.15, 101.6, 59.9), (0.09, -1, 0.14), 26.3, cut=101.6)
    drawing("pan-section", (342.9, 0, 48), (0.06, -1, 0.08), 18.0, cut=0.0)


if __name__ == "__main__":
    check()
    if "--views" in sys.argv:
        views()
