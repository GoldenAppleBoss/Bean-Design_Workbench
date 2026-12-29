"""BioBean 5.4 replacement liners 4131 and 4137. Robot coordinates in mm.
Run with Python 3.12 and cadquery-ocp-novtk 7.9.3.1.1.
"""

from pathlib import Path
from OCP.gp import gp_Pnt, gp_Vec, gp_Dir, gp_Ax2
from OCP.BRepBuilderAPI import BRepBuilderAPI_MakePolygon, BRepBuilderAPI_MakeFace
from OCP.BRepPrimAPI import BRepPrimAPI_MakePrism, BRepPrimAPI_MakeCylinder
from OCP.BRepAlgoAPI import BRepAlgoAPI_Cut, BRepAlgoAPI_Common, BRepAlgoAPI_Fuse
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepGProp import BRepGProp
from OCP.GProp import GProp_GProps
from OCP.STEPControl import STEPControl_Reader, STEPControl_Writer, STEPControl_AsIs
from OCP.IFSelect import IFSelect_RetDone
from OCP.TopAbs import TopAbs_SOLID
from OCP.TopExp import TopExp_Explorer


def prism(points, direction):
    wire = BRepBuilderAPI_MakePolygon()
    for p in points:
        wire.Add(gp_Pnt(*p))
    wire.Close()
    return BRepPrimAPI_MakePrism(
        BRepBuilderAPI_MakeFace(wire.Wire()).Face(), gp_Vec(*direction)
    ).Shape()


def volume(body, count):
    assert BRepCheck_Analyzer(body).IsValid()
    it = TopExp_Explorer(body, TopAbs_SOLID)
    n = 0
    while it.More():
        n += 1
        it.Next()
    assert n == count
    props = GProp_GProps()
    BRepGProp.VolumeProperties_s(body, props)
    return props.Mass()


def guide(s):
    # Keep v5.4/flow.py's tapped insert seats, truss offset and shoe relief.
    def vertical(path):
        return prism([(x, s * y, 0) for x, y in path], (0, 0, 235))

    wall = [(490, 153.5), (530, 153.5), (615, 202)]
    plate = vertical(wall + [(615, 206), (529, 157.5), (490, 157.5)])
    trim = [
        (490, 98),
        (510, 64),
        (526, 57),
        (615, 46),
        (615, 114),
        (530, 185),
        (490, 225),
    ]
    part = BRepAlgoAPI_Common(
        plate, prism([(x, -220, z) for x, z in trim], (0, 440, 0))
    ).Shape()
    rear = vertical(wall + [(615, 211), (490, 211)])
    for x, z in [(507, 145), (561, 96), (580, 112)]:

        def boss(y, h, r):
            axis = gp_Ax2(gp_Pnt(x, s * y, z), gp_Dir(0, -s, 0))
            return BRepPrimAPI_MakeCylinder(axis, r, h).Shape()

        pad = BRepAlgoAPI_Common(boss(207.4125, 62, 6.25), rear).Shape()
        part = BRepAlgoAPI_Fuse(part, pad).Shape()
        part = BRepAlgoAPI_Cut(part, boss(207.5125, 8.1, 3.175)).Shape()
    original = volume(part, 1)
    assert abs(original * 0.00111 - 77.087) < 0.02, original
    # Stagger the two tangent points. A rolled return presents a smooth
    # contact in a glancing hit and stiffens the free edge of the leaf.
    import math

    run = 150 if s > 0 else 134
    c, d = run / math.hypot(run, 83), 83 / math.hypot(run, 83)
    x, y = 615 + run, 285
    r, t = 9, 3
    cx, cy = x - r * d, y + r * c

    def local(u, v):
        return (cx + c * u - d * v, cy + d * u + c * v)

    axis = gp_Ax2(gp_Pnt(cx, s * cy, 50), gp_Dir(0, 0, 1))
    tube = BRepAlgoAPI_Cut(
        BRepPrimAPI_MakeCylinder(axis, r, 48).Shape(),
        BRepPrimAPI_MakeCylinder(axis, r - t, 48).Shape(),
    ).Shape()
    curl = BRepAlgoAPI_Common(
        tube,
        vertical([local(u, v) for u, v in [(0, -10), (11, -10), (11, 10), (0, 10)]]),
    ).Shape()
    leaf = vertical([(615, 202), (x, y), local(0, t - r), (615, 202 + t / c)])
    # Broad root, relieved waist, full height at the rounded nose.
    outline = [
        (615, 46),
        (628, 46),
        (665, 55),
        (x - 30, 50),
        (x + 2, 50),
        (x + 2, 98),
        (x - 30, 98),
        (665, 93),
        (628, 109),
        (615, 109),
    ]
    leaf = BRepAlgoAPI_Common(
        leaf, prism([(a, -310, b) for a, b in outline], (0, 620, 0))
    ).Shape()
    lip = BRepAlgoAPI_Fuse(leaf, curl).Shape()
    props = GProp_GProps()
    BRepGProp.VolumeProperties_s(lip, props)
    print(
        "side, added g, centroid mm, max X",
        s,
        volume(lip, 1) * 0.00111,
        props.CentreOfMass().Coord(),
        cx + r,
    )
    part = BRepAlgoAPI_Fuse(part, lip).Shape()
    assert abs(volume(part, 1) - original - volume(lip, 1)) < 0.001
    return part


target = Path(__file__).resolve().parents[2] / "dist/play/BioBean-wide-liners.step"
writer = STEPControl_Writer()
total = 0
for side in (-1, 1):
    body = guide(side)
    total += volume(body, 1)
    assert writer.Transfer(body, STEPControl_AsIs) == IFSelect_RetDone
assert writer.Write(str(target)) == IFSelect_RetDone
target.write_bytes(
    b"\n".join(line.rstrip() for line in target.read_bytes().splitlines()) + b"\n"
)
reader = STEPControl_Reader()
assert reader.ReadFile(str(target)) == IFSelect_RetDone
assert reader.TransferRoots() == 2
assert abs(volume(reader.OneShape(), 2) - total) < 0.01
print(
    "Two valid liners after STEP round-trip, average grams per liner",
    total * 0.00111 / 2,
)

# Use the exported solids directly for both the inspector and match mesh.
import json
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.BRep import BRep_Tool
from OCP.TopoDS import TopoDS
from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
from OCP.TopLoc import TopLoc_Location


def mesh(solid):
    BRepMesh_IncrementalMesh(solid, 0.08, False, 0.24, False).Perform()
    it = TopExp_Explorer(solid, TopAbs_FACE)
    points, indices = [], []
    while it.More():
        face = TopoDS.Face_s(it.Current())
        loc = TopLoc_Location()
        geom = BRep_Tool.Triangulation_s(face, loc)
        offset = len(points) // 3 - 1
        for i in range(1, geom.NbNodes() + 1):
            pt = geom.Node(i).Transformed(loc.Transformation())
            points.extend(round(v * 100) for v in pt.Coord())
        for i in range(1, geom.NbTriangles() + 1):
            tri = geom.Triangle(i).Get()
            if face.Orientation() == TopAbs_REVERSED:
                tri = tri[::-1]
            indices.extend(offset + k for k in tri)
        it.Next()
    return [points, indices]


parts = {}
for i in (1, 2):
    shape = reader.Shape(i)
    points, indices = mesh(shape)
    parts["4131" if points[1] < 0 else "4137"] = [points, indices]
assert len(parts) == 2
out = Path(__file__).resolve().parents[1] / "play/bio-liners.json"
out.write_text(json.dumps(parts, separators=(",", ":")) + "\n", newline="\n")
