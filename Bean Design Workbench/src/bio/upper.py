"""Generate the BioBean 5.7 close-coupled roller and publish the full stowed assembly.
Python 3.12, cadquery-ocp-novtk 7.9.3.1.1. Pass --publish after clearance checks.
"""

from pathlib import Path
import csv, gzip, hashlib, json, math, re, sys, tempfile
from OCP.gp import gp_Pnt, gp_Vec, gp_Dir, gp_Ax2, gp_Ax1, gp_Trsf
from OCP.BRepBuilderAPI import (
    BRepBuilderAPI_MakePolygon,
    BRepBuilderAPI_MakeFace,
    BRepBuilderAPI_Transform,
)
from OCP.BRepPrimAPI import BRepPrimAPI_MakePrism, BRepPrimAPI_MakeCylinder
from OCP.BRepAlgoAPI import BRepAlgoAPI_Cut, BRepAlgoAPI_Common
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepGProp import BRepGProp
from OCP.GProp import GProp_GProps
from OCP.STEPControl import STEPControl_Reader, STEPControl_Writer, STEPControl_AsIs
from OCP.IFSelect import IFSelect_RetDone
from OCP.TopAbs import TopAbs_SOLID, TopAbs_FACE, TopAbs_REVERSED
from OCP.TopExp import TopExp_Explorer
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.BRep import BRep_Tool
from OCP.TopoDS import TopoDS
from OCP.TopLoc import TopLoc_Location

root = Path(__file__).resolve().parents[2]
dist = root / "dist/play"
doc = json.loads(gzip.decompress((dist / "biobean5.6.bin").read_bytes()))


def prism(points, vector):
    wire = BRepBuilderAPI_MakePolygon()
    for p in points:
        wire.Add(gp_Pnt(*p))
    wire.Close()
    return BRepPrimAPI_MakePrism(
        BRepBuilderAPI_MakeFace(wire.Wire()).Face(), gp_Vec(*vector)
    ).Shape()


def tube(lo, hi, r, bore=0, x=629.301985, z=153.4):
    axis = gp_Ax2(gp_Pnt(x, min(lo, hi), z), gp_Dir(0, 1, 0))

    def cyl(a):
        return BRepPrimAPI_MakeCylinder(axis, a, abs(hi - lo)).Shape()

    return BRepAlgoAPI_Cut(cyl(r), cyl(bore)).Shape() if bore else cyl(r)


def props(shape):
    p = GProp_GProps()
    BRepGProp.VolumeProperties_s(shape, p)
    return p


def valid(body):
    assert BRepCheck_Analyzer(body).IsValid()
    it = TopExp_Explorer(body, TopAbs_SOLID)
    assert it.More()
    it.Next()
    assert not it.More()


def turn(shape, back=False):
    axes = [((329, 0, 333.5), (0, 1, 0), -160), ((0, 0, 0), (0, 0, 1), -90)]
    for center, d, angle in reversed(axes) if back else axes:
        tr = gp_Trsf()
        tr.SetRotation(
            gp_Ax1(gp_Pnt(*center), gp_Dir(*d)), math.radians(-angle if back else angle)
        )
        shape = BRepBuilderAPI_Transform(shape, tr, True).Shape()
    return shape


# The driven 1/2-inch hex Lead axle carries the ten Rise pulleys. Each
# spool has a narrow integral web in the free space between flanges.
# Counterbores clear pulley flanges and outboard skates by >=0.60 mm.
bodies = []
x0, _, z0 = doc["axes"]["Lead"][0]
lanes = sorted(
    row[8][7] for row in doc["parts"] if row[7] == "Lead" and row[1].startswith("Rise ")
)
assert len(lanes) == 10
for left, right in zip([None] + lanes, lanes + [None]):
    lo = -202 if left is None else left + 8.1
    hi = 202 if right is None else right - 8.1
    a = -190.65 if left is None else left + 11.12
    b = 190.65 if right is None else right - 11.12
    mid = (a + b) / 2
    web = min(3.6, b - a - 0.8)
    assert web > 3 and lo < mid - web / 2 < mid + web / 2 < hi
    shape = tube(lo, hi, 24.199)
    for u, v in [(lo - 1, mid - web / 2), (mid + web / 2, hi + 1)]:
        shape = BRepAlgoAPI_Cut(shape, tube(u, v, 21.65)).Shape()
    # Across flats in the XZ plane. Keep the flats parallel to the
    # original shaft and provide 0.10 mm nominal clearance per face.
    r = 6.45 / math.cos(math.pi / 6)
    angles = [math.pi / 6 + i * math.pi / 3 for i in range(6)]
    bore = prism(
        [(x0 + r * math.cos(t), lo - 1, z0 + r * math.sin(t)) for t in angles],
        (0, hi - lo + 2, 0),
    )
    shape = BRepAlgoAPI_Cut(shape, bore).Shape()
    valid(shape)
    bodies.append(("Upper roller section", shape, "TPU", 1.16, "#16a49d", "Lead"))


def mesh(solid):
    BRepMesh_IncrementalMesh(solid, 0.035, False, 0.14, False).Perform()
    it = TopExp_Explorer(solid, TopAbs_FACE)
    points, indices = [], []
    while it.More():
        face = TopoDS.Face_s(it.Current())
        loc = TopLoc_Location()
        g = BRep_Tool.Triangulation_s(face, loc)
        off = len(points) // 3 - 1
        for i in range(1, g.NbNodes() + 1):
            p = g.Node(i).Transformed(loc.Transformation())
            points.extend(round(v * 100) for v in p.Coord())
        for i in range(1, g.NbTriangles() + 1):
            tri = g.Triangle(i).Get()
            if face.Orientation() == TopAbs_REVERSED:
                tri = tri[::-1]
            indices.extend(off + k for k in tri)
        it.Next()
    return [points, indices]


temp = tempfile.TemporaryDirectory()
file = Path(temp.name) / "drum.step"
w = STEPControl_Writer()
for name, body, *_ in bodies:
    assert w.Transfer(turn(body), STEPControl_AsIs) == IFSelect_RetDone
assert w.Write(str(file)) == IFSelect_RetDone
reader = STEPControl_Reader()
assert reader.ReadFile(str(file)) == IFSelect_RetDone
assert reader.TransferRoots() == len(bodies)
rows = []
mass = []
for j, (name, body, mat, density, color, axis) in enumerate(bodies, 1):
    solid = turn(reader.Shape(j), True)
    valid(solid)
    p = props(solid)
    assert abs(p.Mass() - props(body).Mass()) < 0.001
    g = round(p.Mass() * density * 0.001, 3)
    ident = str(4400 + j)
    index = len(doc["mesh"])
    doc["mesh"].append(mesh(solid))
    doc["parts"].append(
        [
            ident,
            name,
            4,
            index,
            color,
            mat,
            "Lift",
            axis,
            [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
            g,
        ]
    )
    doc["review"][ident] = [
        "Driven by the Lead hex. Check TPU hardness, fit and tread adhesion before fabrication.",
        mat,
        "",
        "",
    ]
    rows.append(
        [
            "1833-26o-" + ident,
            name,
            "Slapdown",
            index,
            mat,
            "Lift",
            axis,
            g,
            "Custom",
            "",
            "",
            "Concept geometry",
            1,
        ]
        + [""] * 6
    )
    # Store the transverse spread of each part for chassis inertia.
    tensor = p.MatrixOfInertia()
    scale = 1 / p.Mass()
    mass.append(
        [
            g,
            *[round(x, 5) for x in p.CentreOfMass().Coord()],
            *[round(tensor.Value(i, i) * scale, 5) for i in (1, 2, 3)],
            round(tensor.Value(1, 3) * scale, 5),
        ]
    )
doc["solids"] += len(rows)
print("Added", len(rows), "solids, grams", sum(x[0] for x in mass), flush=True)


def save():
    (dist / "biobean5.7.bin").write_bytes(
        gzip.compress(json.dumps(doc, separators=(",", ":")).encode(), 5, mtime=0)
    )
    (root / "src/play/upper-mass.json").write_bytes(
        (json.dumps(mass, indent=1) + "\n").encode()
    )


if "--publish" not in sys.argv:
    print("Dry run. Use --publish to replace the complete v5.7 asset set.")
    sys.exit()

# Keep all supplier B-reps and their assembly placements intact. Attach
# each stowed STEP root to the robot with an AP214 identity placement.
text = file.read_text().split("DATA;")[1].split("ENDSEC;")[0]
heads = re.findall(r"#(\d+) = SHAPE_DEFINITION_REPRESENTATION\(#(\d+),#(\d+)\)", text)
assert len(heads) == len(rows)
places = []
links = []
for j, ((_, shape, rep), row) in enumerate(zip(heads, rows)):
    prod = int(shape) + 3
    label = row[0] + " " + row[1]
    text, n = re.subn(
        rf"#{prod} = PRODUCT\(.*?\);",
        f"#{prod} = PRODUCT('{label}','{label}','',(#" + str(prod + 1) + "));",
        text,
        flags=re.S,
    )
    assert n == 1
    a = 10000000 + 6 * j
    places.append(f"#{a}")
    links.extend(
        [
            f"#{a} = AXIS2_PLACEMENT_3D('',#12,#13,#14);",
            f"#{a+1} = CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#{a+2},#{a+4});",
            f"#{a+2} = ( REPRESENTATION_RELATIONSHIP('','',#{11000000+int(rep)},#10) REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#{a+3}) SHAPE_REPRESENTATION_RELATIONSHIP() );",
            f"#{a+3} = ITEM_DEFINED_TRANSFORMATION('','',#{11000001+int(rep)},#{a});",
            f"#{a+4} = PRODUCT_DEFINITION_SHAPE('Placement','',#{a+5});",
            f"#{a+5} = NEXT_ASSEMBLY_USAGE_OCCURRENCE('{row[0]}','','',#5,#{11000001+int(shape)},$);",
        ]
    )
extra = re.sub(r"#(\d+)", lambda m: "#" + str(int(m[1]) + 11000000), text)
end = b"ENDSEC;\nEND-ISO-10303-21;\n"
tail = (extra + "\n".join(links) + "\n").encode() + end
index = json.loads((dist / "BioBean-v5.6.step.json").read_text())
assert index["sha256"] == doc["source"]
base = Path(temp.name) / "original.gz"
with base.open("wb") as f:
    for path, size in index["files"]:
        data = (dist / path).read_bytes()
        assert len(data) == size
        f.write(data)
original = hashlib.sha256()
digest = hashlib.sha256()
length = 0
archive = Path(temp.name) / "BioBean-v5.7.step.gz"
with gzip.open(base, "rb") as src, gzip.GzipFile(
    str(archive), "wb", compresslevel=5, mtime=0
) as out:

    def emit(block):
        global length
        digest.update(block)
        length += len(block)
        out.write(block)

    first = src.read(4096)
    original.update(first)
    assert first.count(b"#43),#47") == 1
    header = first.replace(b"BioBean v5.6", b"BioBean v5.7")
    emit(
        header.replace(b"#43),#47", b"#43,\n" + ",\n".join(places).encode() + b"),#47")
    )
    # Exercise the AP214 parent links independently of the 500 MB of
    # unchanged vendor data. All new shapes must import under ONE root.
    sample = header.split(b"#53 =")[0].replace(
        b"#15,#19,#23,#27,#31,#35,#39,#43", ",".join(places).encode()
    )
    file.write_bytes(sample + tail)
    check = STEPControl_Reader()
    assert check.ReadFile(str(file)) == IFSelect_RetDone
    assert check.TransferRoots() == 1
    it = TopExp_Explorer(check.OneShape(), TopAbs_SOLID)
    count = 0
    while it.More():
        count += 1
        it.Next()
    assert count == len(rows), count
    pending = b""
    while block := src.read(1048576):
        original.update(block)
        emit(pending)
        pending = block
    assert original.hexdigest() == index["sha256"]
    assert pending.endswith(end)
    emit(pending[: -len(end)])
    emit(tail)
doc["source"] = digest.hexdigest()
save()
folder = dist / "biobean5.7-step"
folder.mkdir(exist_ok=True)
files = []
with archive.open("rb") as stream:
    while block := stream.read(2400000):
        path = folder / ("%03d.bin" % len(files))
        path.write_bytes(block)
        files.append([path.relative_to(dist).as_posix(), len(block)])
(dist / "BioBean-v5.7.step.json").write_bytes(
    json.dumps(dict(files=files, length=length, sha256=doc["source"])).encode()
)
for suffix in ["", "-custom"]:
    with (dist / ("biobean5.6" + suffix + ".csv")).open(encoding="utf-8-sig") as f:
        bom = list(csv.reader(f))
    if suffix:
        from collections import Counter

        totals = Counter((r[1], r[4]) for r in rows)
        bom.extend(["Slapdown", "Custom", n, m, q] for (n, m), q in totals.items())
    else:
        bom.extend(rows)
    with (dist / ("biobean5.7" + suffix + ".csv")).open(
        "w", newline="", encoding="utf8"
    ) as f:
        csv.writer(f, lineterminator="\n").writerows(bom)
print("Published", length, len(files), doc["source"])
