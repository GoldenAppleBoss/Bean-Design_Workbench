"""Generate the BioBean 5.9 continuous roller and publish the full stowed assembly.
Python 3.12, cadquery-ocp-novtk 7.9.3.1.1. Pass --publish after clearance checks.
"""

from pathlib import Path
import io, csv, gzip, hashlib, json, math, re, sys, tempfile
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
base_source = doc["source"]


def prism(points, vector):
    wire = BRepBuilderAPI_MakePolygon()
    for p in points:
        wire.Add(gp_Pnt(*p))
    wire.Close()
    return BRepPrimAPI_MakePrism(
        BRepBuilderAPI_MakeFace(wire.Wire()).Face(), gp_Vec(*vector)
    ).Shape()


def tube(lo, hi, r, bore=0, x=679.301985, z=159.4):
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


# Direct, open 3M stage on the free end of the existing Lead hex.
# Pitch-line length = straight spans plus the two contact arcs.
from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse


def cut(a, b):
    return BRepAlgoAPI_Cut(a, b).Shape()


def fuse(a, b):
    return BRepAlgoAPI_Fuse(a, b).Shape()


A, H = 629.301985, 153.4
R, r = [n * 3 / (2 * math.pi) for n in (24, 15)]
C = 51
for _ in range(10):
    theta = math.asin((R - r) / C)
    C += (162 - 2 * C * math.cos(theta) - math.pi * (R + r) - 2 * theta * (R - r)) / (
        2 * math.cos(theta)
    )
X, Z = A + math.sqrt(C * C - 36), 159.4
print("Center distance, front X, wrap", C, X, 180 - 2 * math.degrees(theta))


def shaft(a, b, d, h=0):
    return tube(a, b, d, h, X, Z)


def loop(y, w, extra):
    # A tangent web joins the pulley cylinders. Its end faces are radial chords.
    phi = math.atan2(Z - H, X - A)
    path = []
    for x, z, radius, s in [(A, H, R, 1), (X, Z, r, 1), (X, Z, r, -1), (A, H, R, -1)]:
        u = phi + s * (math.pi / 2 - theta)
        path.append(
            (x + (radius + extra) * math.cos(u), y, z + (radius + extra) * math.sin(u))
        )
    return fuse(
        fuse(prism(path, (0, w, 0)), tube(y, y + w, R + extra, 0, A, H)),
        shaft(y, y + w, r + extra),
    )


bodies = []


def add(name, shape, material, density, color, spin=""):
    valid(shape)
    for label, other, *_ in bodies:
        assert abs(props(BRepAlgoAPI_Common(shape, other).Shape()).Mass()) < 0.001, (
            name,
            label,
        )
    bodies.append((name, shape, material, density, color, spin))


silver = "#b9c4ce"
dark = "#343e4c"
add(
    "Continuous upper tread",
    shaft(-202, 202, 22.5, 15),
    "Microcellular foam",
    0.095,
    "#159f94",
    "Drum",
)
add("Torque tube", shaft(-202, 202, 15, 14.5), "CFRP", 1.55, dark, "Drum")
for s in [-1, 1]:

    def end(a, b, d, h=0):
        return shaft(s * a, s * b, d, h)

    add("Bonded live plug", end(187, 202, 14.5, 4), "PA6-CF", 1.11, dark, "Drum")
    add(
        "Live stub",
        end(187, 222 if s > 0 else 212.4, 4, 2),
        "7075",
        2.81,
        silver,
        "Drum",
    )
    add("Shoulder spacer", end(202, 205.5875, 5.45, 4), "6061", 2.7, silver, "Drum")
    add(
        "688 inner ring",
        end(205.5875, 210.5875, 5.5, 4),
        "Bearing envelope",
        5.4,
        "#858b95",
        "Drum",
    )
    add(
        "688 outer ring",
        end(205.5875, 210.5875, 8, 5.5),
        "Bearing envelope",
        5.4,
        silver,
    )
add("Stub retainer", shaft(-212.4, -210.5875, 5.45, 4), "7075", 2.81, dark, "Drum")
add("Pulley shoulder", shaft(210.5875, 212.4, 5.45, 4), "7075", 2.81, silver, "Drum")


# Timing envelopes, not cutting profiles. Same plane with 0.25 mm edge float.
def pulley(x, z, pitch):
    return fuse(
        fuse(
            tube(212.4, 221, pitch - 0.4, 0, x, z),
            tube(212.4, 213.4, pitch + 1.6, 0, x, z),
        ),
        tube(219.9, 221, pitch + 1.6, 0, x, z),
    )


hexagon = [
    (
        A + 6.39 / math.cos(math.pi / 6) * math.cos(i * math.pi / 3 + math.pi / 6),
        212,
        H + 6.39 / math.cos(math.pi / 6) * math.sin(i * math.pi / 3 + math.pi / 6),
    )
    for i in range(6)
]
add(
    "Lead 24T 3M hex driver",
    cut(pulley(A, H, R), prism(hexagon, (0, 10, 0))),
    "7075",
    2.81,
    "#cf944d",
    "Lead",
)
add(
    "Nose 15T 3M pulley",
    cut(pulley(X, Z, r), shaft(212, 222, 4)),
    "7075",
    2.81,
    "#cf944d",
    "Drum",
)
add(
    "162-3M-06 nose belt",
    cut(loop(213.65, 6, 1.2), loop(213, 8, -0.4)),
    "Timing belt envelope",
    1.2,
    "#22262d",
)
doc["axes"]["Drum"] = [[X, 0, Z], "y", "pickup", 24 / 15]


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
    ident = str(4600 + j)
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
        "Side drive. Verify timing profile, belt tension, bonded joints and bearing fits before machining.",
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


# Preserve original truss holes and guard attachments. Read and replace the
# four local B-reps in their native X,Z,-Y drawing coordinate systems.
changes = []


def local(s, y):
    tr = gp_Trsf()
    tr.SetValues(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, y)
    return BRepBuilderAPI_Transform(s, tr, True).Shape()


def write(s):
    writer = STEPControl_Writer()
    assert writer.Transfer(s, STEPControl_AsIs) == IFSelect_RetDone
    assert writer.Write(str(file)) == IFSelect_RetDone
    return file.read_text()


def read(txt):
    file.write_text(txt)
    reader = STEPControl_Reader()
    assert reader.ReadFile(str(file)) == IFSelect_RetDone
    assert reader.TransferRoots() == 1
    return reader.OneShape()


def split(txt):
    n = int(re.search(r"MANIFOLD_SOLID_BREP\('',#(\d+)\);", txt)[1])
    start = txt.index(f"#{n} = CLOSED_SHELL")
    stop = txt.rindex(
        "#", start, txt.index(" = ( GEOMETRIC_REPRESENTATION_CONTEXT(3)", start)
    )
    return n, txt[:start], txt[start:stop], txt[stop:]


def record(s, g, y):
    p = props(s)
    x, z, w = p.CentreOfMass().Coord()
    i = p.MatrixOfInertia()
    mass.append(
        [
            g,
            x,
            y - w,
            z,
            i.Value(1, 1) / p.Mass(),
            i.Value(3, 3) / p.Mass(),
            i.Value(2, 2) / p.Mass(),
            i.Value(1, 2) / p.Mass(),
        ]
    )


def modify(window):
    global changes
    n, h, _, tail0 = split(write(shaft(0, 1, 1)))
    for j, (ident, start, stop) in enumerate(
        [
            (4064, 3507261, 3547446),
            (4100, 3656275, 3692314),
            (4159, 3755552, 3783653),
            (4160, 3783673, 3797904),
        ]
    ):
        p = next(a for a in doc["parts"] if a[0] == str(ident))
        y = p[8][7]
        a = window.index(f"#{start} = CLOSED_SHELL".encode())
        b = window.index(f"#{stop} = ( GEOMETRIC".encode(), a)
        s = read(
            h.replace(f"BREP('',#{n});", f"BREP('',#{start});")
            + window[a:b].decode()
            + tail0
        )
        valid(s)
        record(s, -p[9], y)
        old = props(s).Mass()
        if j < 2:
            ext = prism(
                [
                    (x, z, -1.5875)
                    for x, z in [(643.5, 144), (X, 147.4), (X, 171.4), (643.5, 164)]
                ],
                (0, 0, 3.175),
            )
            ext = fuse(ext, local(shaft(y - 1.5875, y + 1.5875, 12), y))
            s = cut(fuse(s, ext), local(shaft(y - 3, y + 3, 8.025), y))
            s = cut(s, local(tube(y - 3, y + 3, 6, 0, (A + X) / 2, 156.4), y))
        elif j == 2:
            s = cut(s, local(loop(212, 10, 3), y))
        else:
            s = fuse(s, local(loop(227.25, 1.6, 4), y))
        valid(s)
        k, head, body, tail1 = split(write(s))

        def number(m):
            i = int(m[1])
            assert i >= k
            return "#" + str(start if i == k else 12000000 + j * 100000 + i)

        fragment = re.sub(r"#(\d+)", number, body)
        s = read(
            head.replace(f"BREP('',#{k});", f"BREP('',#{start});") + fragment + tail1
        )
        valid(s)
        doc["mesh"][p[3]] = mesh(s)
        doc["play"].pop(str(p[3]), None)
        p[9] = round(
            p[9] + (props(s).Mass() - old) * [2.7, 2.7, 1.2, 1.11][j] * 0.001, 3
        )
        record(s, p[9], y)
        changes.append((a, b, fragment.encode()))
    a = window.index(b"#3692345 = CONTEXT_DEPENDENT")
    b = window.index(b"#3692350 = CONTEXT_DEPENDENT")
    assert b"4105 Shaft collar" in window[a:b]
    changes.append((a, b, b""))
    for a, b, frag in sorted(changes, reverse=True):
        window = window[:a] + frag + window[b:]
    return window


doc["parts"] = [p for p in doc["parts"] if p[0] != "4105"]
doc["review"].pop("4105", None)
doc["solids"] -= 2
mass.append([-8.62, A, 215.45, H, 55, 100, 55, 0])


def save():
    delta = dict(
        base=base_source,
        source=doc["source"],
        solids=doc["solids"],
        axis=doc["axes"]["Drum"],
        parts=doc["parts"][1875:],
        mesh=doc["mesh"][326:],
        changed=[p for p in doc["parts"] if p[0] in ["4064", "4100", "4159", "4160"]],
        review={p[0]: doc["review"][p[0]] for p in doc["parts"][1875:]},
    )
    delta["plates"] = {p[3]: doc["mesh"][p[3]] for p in delta["changed"]}
    (root / "src/play/side-delta.json").write_bytes(
        (json.dumps(delta, separators=(",", ":")) + "\n").encode()
    )
    (dist / "biobean5.9.bin").write_bytes(
        gzip.compress(json.dumps(doc, separators=(",", ":")).encode(), 5, mtime=0)
    )
    (root / "src/play/side-mass.json").write_bytes(
        (json.dumps(mass, indent=1) + "\n").encode()
    )


if "--publish" not in sys.argv:
    print("Dry run. Use --publish to replace the complete v5.9 asset set.")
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
base = io.BytesIO()
for path, size in index["files"]:
    data = (dist / path).read_bytes()
    assert len(data) == size
    base.write(data)
base.seek(0)
original = hashlib.sha256()
digest = hashlib.sha256()
length = 0
archive = io.BytesIO()
with gzip.open(base, "rb") as src, gzip.GzipFile(
    fileobj=archive, mode="wb", compresslevel=5, mtime=0
) as out:

    def emit(block):
        global length
        digest.update(block)
        length += len(block)
        out.write(block)

    first = src.read(4096)
    original.update(first)
    assert first.count(b"#43),#47") == 1
    header = first.replace(b"BioBean v5.6", b"BioBean v5.9")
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
    block = src.read(250000000)
    original.update(block)
    emit(block)
    block = src.read(30000000)
    original.update(block)
    emit(modify(block))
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
folder = dist / "biobean5.9-step"
folder.mkdir(exist_ok=True)
files = []
archive.seek(0)
with archive as stream:
    while block := stream.read(2400000):
        path = folder / ("%03d.bin" % len(files))
        path.write_bytes(block)
        files.append([path.relative_to(dist).as_posix(), len(block)])
(dist / "BioBean-v5.9.step.json").write_bytes(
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
        bom = [row for row in bom if not row[0].endswith("-4105")]
        for row in bom[1:]:
            if row[0][-4:] in ("4064", "4100", "4159", "4160"):
                row[7] = str(next(p[9] for p in doc["parts"] if p[0] == row[0][-4:]))
        bom.extend(rows)
    with (dist / ("biobean5.9" + suffix + ".csv")).open(
        "w", newline="", encoding="utf8"
    ) as f:
        csv.writer(f, lineterminator="\n").writerows(bom)
print("Published", length, len(files), doc["source"])
