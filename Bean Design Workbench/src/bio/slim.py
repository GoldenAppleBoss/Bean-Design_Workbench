"""BioBean 6.5, 6.6 and 6.7. Rebuild the working rollers and remove redundant belt paths.
Pass --coverage for 6.6 or --floor for 6.7. Run with Python 3.12 and cadquery-ocp 7.8.1.1. The input is the released 6.4
assembly. No manufacturing model is reconstructed from a triangle mesh.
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
dist.mkdir(exist_ok=True, parents=True)
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("base", nargs="?", type=Path, default=dist)
parser.add_argument(
    "--coverage",
    action="store_true",
    help="Restore outer lift bands and matching roller seats",
)
parser.add_argument(
    "--floor",
    action="store_true",
    help="Restore full lower index and rear meter support",
)
args = parser.parse_args()
base = args.base
floor = args.floor
coverage = args.coverage or floor
version = "6.7" if floor else "6.6" if coverage else "6.5"
prefix = "floor" if floor else "coverage" if coverage else "slim"


def load(p):
    return json.loads(p.read_bytes())


def encode(a):
    return json.dumps(a, separators=(",", ":"), allow_nan=False).encode() + b"\n"


doc = json.loads(gzip.decompress((base / "biobean6.4.bin").read_bytes()))
delta = load(root / "src/play/pinch-delta.json")
mass = load(root / "src/play/pinch-mass.json")
by_id = {int(p[0]): p for p in doc["parts"]}
index = load(base / "BioBean-v6.4.step.json")
assert index["sha256"] == doc["source"] == delta["source"]
retire = {4609, 4610, 4611} if coverage else {4609, 4610, 4611, 4624, 4626}
meter = {6003, 6004, 6005, 6012, 6013, 6014, 6036, 6037, 6038, 6045, 6046, 6047}
# Each restored lower belt includes its driving and return pulleys.
# Keep the original AP214 definitions, shaft positions and BOM identities.
if floor:
    meter.difference_update({6036, 6037, 6038, 6045, 6046, 6047})
outboard = {*range(5004, 5008), *range(5016, 5020)} | meter
if not floor:
    outboard.update({5020, 5021, 5022, 5026, 5027, 5028})
old = io.BytesIO()
for path, size in index["files"]:
    data = (base / path).read_bytes()
    assert len(data) == size
    old.write(data)
old.seek(0)
with gzip.GzipFile(fileobj=old) as f:
    # Retain only the portions of the robot that change.
    chunks = [
        (0, 4096),
        (324000000, 332000000),
        (355000000, 394000000),
        (496000000, index["length"]),
    ]
    here = 0
    before = hashlib.sha256()
    windows = []
    for a, b in chunks:
        while here < a:
            piece = f.read(min(4 << 20, a - here))
            assert piece
            before.update(piece)
            here += len(piece)
        chunk = f.read(b - a)
        windows.append(chunk)
        before.update(chunk)
        here = b
    assert not f.read(1) and before.hexdigest() == index["sha256"]
header, mag, cassette, tail = windows
start = tail.index(b"#11000001 =")
end = b"ENDSEC;\nEND-ISO-10303-21;\n"
assert tail.endswith(end)
temp = tempfile.TemporaryDirectory()
file = Path(temp.name) / "rollers.step"


def solids(body):
    it = TopExp_Explorer(body, TopAbs_SOLID)
    while it.More():
        yield it.Current()
        it.Next()


def read_step(data, count):
    file.write_bytes(data)
    rd = STEPControl_Reader()
    assert rd.ReadFile(str(file)) == IFSelect_RetDone
    assert rd.TransferRoots() == count
    return rd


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
    axes = [((329, 0, 333.5), (0, 1, 0), -155), ((0, 0, 0), (0, 0, 1), -90)]
    for center, d, angle in reversed(axes) if back else axes:
        tr = gp_Trsf()
        tr.SetRotation(
            gp_Ax1(gp_Pnt(*center), gp_Dir(*d)), math.radians(-angle if back else angle)
        )
        shape = BRepBuilderAPI_Transform(shape, tr, True).Shape()
    return shape


from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse


def cut(a, b):
    return BRepAlgoAPI_Cut(a, b).Shape()


def fuse(a, b):
    return BRepAlgoAPI_Fuse(a, b).Shape()


def prism(points, vector):
    wire = BRepBuilderAPI_MakePolygon()
    for p in points:
        wire.Add(gp_Pnt(*p))
    wire.Close()
    return BRepPrimAPI_MakePrism(
        BRepBuilderAPI_MakeFace(wire.Wire()).Face(), gp_Vec(*vector)
    ).Shape()


def hex_cut(s, x, z):
    return cut(
        s,
        prism(
            [
                (
                    x
                    + 6.39
                    / math.cos(math.pi / 6)
                    * math.cos(i * math.pi / 3 + math.pi / 6),
                    -205,
                    z
                    + 6.39
                    / math.cos(math.pi / 6)
                    * math.sin(i * math.pi / 3 + math.pi / 6),
                )
                for i in range(6)
            ],
            (0, 410, 0),
        ),
    )


from OCP.BRepPrimAPI import BRepPrimAPI_MakeCone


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


# The 38 late additions to 6.4 were independent stowed B-reps.
roots = tail[start : tail.index(b"#10000000 =", start)]
assert [int(x) for x in re.findall(rb"PRODUCT\('1833-26o-(\d+)", roots)] == list(
    range(4601, 4639)
)
reader = read_step(header.split(b"DATA;")[0] + b"DATA;\n" + roots + end, 38)
writer = STEPControl_Writer()


def land(x, z, a, b, seat, slots):
    # A radial shoulder of 1 mm constrains the web on each side of a
    # 0.5 mm axial running gap. The center seat clears both rear seats.
    part = tube(a, b, 22.199, seat, x, z)
    for lo, hi in slots:
        rim = tube(lo, hi, 23.199, 21.8, x, z)
        part = fuse(part, rim)
    return part


def rebuild(i):
    if i == 4602:
        x, _, z = doc["axes"]["Lead"][0]
        part = tube(-202, 202, 22.199, 15, x, z)
        lands = (
            [(-202, -146.5), (-83.5, -31.5), (31.5, 83.5), (146.5, 202)]
            if coverage
            else [(-202, -31.5), (31.5, 202)]
        )
        for lo, hi in lands:
            axis = gp_Ax2(gp_Pnt(x, lo, z), gp_Dir(0, 1, 0))
            cone = BRepPrimAPI_MakeCone(
                axis, 24.199 + 0.2 * lo / 404, 24.199 + 0.2 * hi / 404, hi - lo
            ).Shape()
            part = fuse(part, cut(cone, tube(lo - 1, hi + 1, 21, 0, x, z)))
        return part
    if i == 4606:
        x, _, z = doc["axes"]["Elbow"][0]
        # Bond the drive sleeve to the existing keyed CF barrel.
        rims = [(-82, -80.5), (-33.5, -31.5), (31.5, 33.5), (80.5, 82)]
        if coverage:
            # Shared shoulders separate each outer web from the bend run.
            rims = [
                (-148, -146.5),
                (-83.5, -80.5),
                *rims[1:3],
                (80.5, 83.5),
                (146.5, 148),
            ]
        return land(x, z, -200, 187, 15, rims)
    if i in (4628, 4630):
        y = -57 if i == 4628 else 57
        x, z = 329, 333.5
        return hex_cut(
            land(x, z, y - 24, y + 24, 0, [(y - 24, y - 23.5), (y + 23.5, y + 24)]),
            x,
            z,
        )
    if i == 4622:
        # Clearance for the cylindrical retaining compound. Keep the original
        # axial seating faces and nominal 10 mm OD of the through shaft.
        x, _, z = doc["axes"]["Lower transfer"][0]
        return cut(turn(reader.Shape(i - 4600), True), tube(212, 222, 5.025, 0, x, z))
    return turn(reader.Shape(i - 4600), True)


def moment(g, p):
    m = p.MatrixOfInertia()
    return [
        g,
        *p.CentreOfMass().Coord(),
        *[m.Value(j, j) / p.Mass() for j in (1, 2, 3)],
        m.Value(1, 3) / p.Mass(),
    ]


from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib

items = []
mm = []
new = {4602: 0.095, 4606: 0.20, 4622: 2.7, 4628: 0.65, 4630: 0.65}
for i in range(4601, 4639):
    if i in retire:
        continue
    body = rebuild(i)
    valid(body)
    bb = Bnd_Box()
    BRepBndLib.AddOptimal_s(body, bb)
    for ident, other, box in items:
        if not bb.IsOut(box) and (i in new or ident in new):
            cross = props(BRepAlgoAPI_Common(body, other).Shape()).Mass()
            assert abs(cross) < 0.001, (i, ident, cross)
    items.append((i, body, bb))
    assert writer.Transfer(turn(body), STEPControl_AsIs) == IFSelect_RetDone
assert writer.Write(str(file)) == IFSelect_RetDone
raw = file.read_bytes()
check = read_step(raw, len(items))
doc["mesh"] = doc["mesh"][:326]
for j, (i, body, _) in enumerate(items, 1):
    p = by_id[i]
    solid = turn(check.Shape(j), True)
    valid(solid)
    v = props(solid)
    assert abs(v.Mass() - props(body).Mass()) < 0.002
    if i in new:
        p[9] = round(v.Mass() * new[i] * 0.001, 3)
        doc["mesh"].append(mesh(solid))
    else:
        doc["mesh"].append(delta["mesh"][i - 4601])
    p[3] = len(doc["mesh"]) - 1
    mm.append(moment(p[9], v))
    if i == 4606:
        p[5] = "Microcellular PU, 200 kg/m3"
    note = {
        4602: "Lead tire, single 63 mm wide groove. Bond to the CFRP tube.",
        4606: "Bonded PU drive sleeve, three working lanes. Check creep and loaded tracking.",
        4622: "10.05 mm bore on 10 mm shaft. Bond after cleaning. Validate retention before service.",
        4625: "62 x 2 mm center belt. Installed pitch length 565.77 mm. Check supplier stretch and tracking.",
        4627: "46 x 2 mm shared traction drive. Match to opposite belt. Test pretension and slip.",
        4629: "46 x 2 mm shared traction drive. Match to opposite belt. Test pretension and slip.",
        4628: "Shouldered hex drive drum, 47 mm clear seat. Check matched belt tension.",
        4630: "Shouldered hex drive drum, 47 mm clear seat. Check matched belt tension.",
    }.get(i)
    if coverage:
        if i == 4602:
            note = "Three 63 mm grooves at -115, 0 and 115 mm. Bond lands to the CFRP barrel."
        if i == 4606:
            note = (
                "Five-lane elbow with shared shoulders. Confirm tracking at both edges."
            )
        if i in (4624, 4625, 4626):
            note = "Matched 62 x 2 mm lift web. Installed pitch length 565.77 mm. Measure stretch and tracking."
    if note:
        doc["review"][str(i)] = [note, p[5], "", ""]
# Keep the 6.4 fixed and moving inertia corrections, replacing only its
# intake solids. Subtract the outboard fixed magazine parts at their actual
# centers. A bounding box estimate is used for their local yaw terms.
mm.extend(mass[38:])
for i in sorted(outboard):
    part = by_id[i]
    x, y, z = part[8][3::4]
    if i in meter:
        if part[1] == "Rear meter belt":
            a, c = [by_id[n][8][3::4] for n in (i - 2, i - 1)]
            x, z = (a[0] + c[0]) / 2, (a[2] + c[2]) / 2
            yaw = (a[0] - c[0]) ** 2 / 8 + 300
        else:
            yaw = 250
        mm.append([-part[9], x, y, z, 0, 0, yaw, 0, "Pitch"])
        continue
    if i in (5007, 5019, 5022, 5028):
        a, c = (
            ((55.4427, 359.9611), (329, 333.5))
            if i < 5020
            else ((27.9, 166.3), (288.598, 163.391))
        )
        x, z = (a[0] + c[0]) / 2, (a[1] + c[1]) / 2
        yaw = (a[0] - c[0]) ** 2 / 8 + 300
    else:
        yaw = 250
    mm.append([-part[9], x, y, z, 0, 0, yaw, 0, "Base"])
# Build a byte-range edit list. Keep the large vendor definitions verbatim.
# The deleted magazine occurrences all share definitions with surviving ones.
edits = []


def change(w, a, b, s=b""):
    o = chunks[w][0]
    assert a >= 0 and b > a
    edits.append((o + a, o + b, s))


for m in re.finditer(b"BioBean v6.4", header):
    change(0, *m.span(), f"BioBean v{version}".encode())


def drop_placement(w, key, stop):
    m = re.search(rb",\s*#" + str(key).encode() + rb"(?=\D)", windows[w][:stop])
    assert m, key
    change(w, *m.span())


for i in retire:
    drop_placement(0, 10000000 + 6 * (i - 4601), header.index(b"),#47"))


def marker(n):
    return mag.index(f"#{n} = ".encode())


for i in sorted(outboard - meter):
    axis = 4680405 + 4 * (i - 5001)
    drop_placement(1, axis, marker(4680405))
    change(1, marker(axis), marker(axis + 4))
    m = re.search(
        rb"#(\d+) = NEXT_ASSEMBLY_USAGE_OCCURRENCE\('[^']+',\s*'1833-26o-"
        + str(i).encode()
        + rb" [^;]*?#4680399,#(\d+),\$\);",
        mag,
    )
    assert m
    k = int(m[1])
    assert f",#{axis});".encode() in mag[marker(k - 4) : m.start()]
    assert mag.count(b",#4680399,#" + m[2] + b",$);") > 1
    change(1, marker(k - 4), m.end() + 1)
# Give every shared definition the identity of an installed instance.
for old_id, survivor in (
    (5004, 5008),
    (5005, 5009),
    (5006, 5010),
    (5007, 5011),
    (5021, 5024),
    (5022, 5025),
):
    if old_id not in outboard:
        continue
    token = f"1833-26o-{old_id}".encode()
    matches = list(re.finditer(token, mag))
    assert len(matches) == 3, (old_id, len(matches))
    for m in matches[:2]:
        change(1, *m.span(), f"1833-26o-{survivor}".encode())


def at(n):
    return cassette.index(f"#{n} = ".encode())


for i in sorted(meter):
    axis = 5145175 + 4 * (i - 6001)
    drop_placement(2, axis, at(5145175))
    change(2, at(axis), at(axis + 4))
    m = re.search(
        rb"#(\d+) = NEXT_ASSEMBLY_USAGE_OCCURRENCE\('[^']+',\s*'1833-26o-"
        + str(i).encode()
        + rb" [^;]*?#5145169,#(\d+),\$\);",
        cassette,
    )
    assert m
    k = int(m[1])
    assert f",#{axis});".encode() in cassette[at(k - 4) : m.start()]
    assert cassette.count(b",#5145169,#" + m[2] + b",$);") > 2
    change(2, at(k - 4), m.end() + 1)
for i in (6005, 6038):
    if i not in meter:
        continue
    matches = list(re.finditer(f"1833-26o-{i}".encode(), cassette))
    assert len(matches) == 3
    for m in matches[:2]:
        change(2, *m.span(), f"1833-26o-{i+3}".encode())
text = raw.decode().split("DATA;")[1].split("ENDSEC;")[0]
heads = re.findall(r"#(\d+) = SHAPE_DEFINITION_REPRESENTATION\(#(\d+),#(\d+)\)", text)
assert len(heads) == len(items)
links = []
places = []
for (_, shape, rep), (i, _, _) in zip(heads, items):
    prod = int(shape) + 3
    label = f"1833-26o-{i} " + by_id[i][1]
    text, n = re.subn(
        rf"#{prod} = PRODUCT\(.*?\);",
        f"#{prod} = PRODUCT('{label}','{label}','',(#" + str(prod + 1) + "));",
        text,
        flags=re.S,
    )
    assert n == 1
    a = 10000000 + 6 * (i - 4601)
    places.append(f"#{a}")
    links.extend(
        [
            f"#{a} = AXIS2_PLACEMENT_3D('',#12,#13,#14);",
            f"#{a+1} = CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#{a+2},#{a+4});",
            f"#{a+2} = ( REPRESENTATION_RELATIONSHIP('','',#{11000000+int(rep)},#10) REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#{a+3}) SHAPE_REPRESENTATION_RELATIONSHIP() );",
            f"#{a+3} = ITEM_DEFINED_TRANSFORMATION('','',#{11000001+int(rep)},#{a});",
            f"#{a+4} = PRODUCT_DEFINITION_SHAPE('Placement','',#{a+5});",
            f"#{a+5} = NEXT_ASSEMBLY_USAGE_OCCURRENCE('1833-26o-{i}','','',#5,#{11000001+int(shape)},$);",
        ]
    )
extra = re.sub(r"#(\d+)", lambda m: "#" + str(int(m[1]) + 11000000), text)
replacement = (extra + "\n".join(links) + "\n").encode() + end
sample = header.split(b"#53 =")[0]
sample = (
    sample[: sample.index(b"#15,#19")]
    + ",".join(places).encode()
    + sample[sample.index(b"),#47") :]
)
assembly = read_step(sample + replacement, 1)
assert len(list(solids(assembly.OneShape()))) == len(items)
change(3, start, len(tail), replacement)
# Verify old and new byte counts and generate the exact hash without a
# half-gigabyte temporary file. The browser uses these same slice boundaries.
old.seek(0)
digest = hashlib.sha256()
length = 0
cursor = 0
patch = bytearray()
splices = []
with gzip.GzipFile(fileobj=old) as f:
    for a, b, data in sorted(edits):
        assert cursor <= a < b
        while cursor < a:
            piece = f.read(min(4 << 20, a - cursor))
            assert piece
            digest.update(piece)
            cursor += len(piece)
            length += len(piece)
        prior = f.read(b - a)
        assert len(prior) == b - a
        splices.append([a, b, len(data), hashlib.sha256(prior).hexdigest()])
        patch.extend(data)
        digest.update(data)
        length += len(data)
        cursor = b
    assert not f.read(1)
doc["source"] = digest.hexdigest()
doc["parts"] = [p for p in doc["parts"] if int(p[0]) not in retire | outboard]
for i in retire | outboard:
    doc["review"].pop(str(i), None)
assert len(doc["parts"]) == 1817 + 2 * coverage + 12 * floor
assert len(doc["mesh"]) == 359 + 2 * coverage
with (base / "biobean6.4.csv").open(encoding="utf-8-sig") as f:
    bom = list(csv.reader(f))
assert sum(int(row[12]) for row in bom[1:]) == 2227
bom = [bom[0]] + [row for row in bom[1:] if int(row[0][-4:]) not in retire | outboard]
for row in bom[1:]:
    key = row[0][-4:]
    if 4601 <= int(key) <= 4638:
        p = by_id[int(key)]
        row[3:5] = [p[3], p[5]]
        row[7] = p[9]
        row[11] = doc["review"][key][0]
doc["solids"] = sum(int(row[12]) for row in bom[1:])
assert doc["solids"] == 2168 + 2 * coverage + 28 * floor
assert len(bom) == len(doc["parts"]) + 1
delta.update(
    source=doc["source"],
    solids=doc["solids"],
    mesh=doc["mesh"][326:],
    parts=doc["parts"][1784 + 12 * floor :],
)
delta["remove"] = sorted(delta["remove"] + list(map(str, outboard)))
delta["review"] = {k: doc["review"][k] for k in delta["review"] if k in doc["review"]}
from collections import Counter

totals = Counter(
    (row[2], row[8], row[1], row[4]) for row in bom[1:] if row[8] == "Custom"
)
custom = [
    next(csv.reader((base / "biobean6.4-custom.csv").read_text().splitlines()))
] + [[*k, v] for k, v in sorted(totals.items())]
for suffix, table in [("", bom), ("-custom", custom)]:
    with (dist / (f"biobean{version}" + suffix + ".csv")).open(
        "w", newline="", encoding="utf8"
    ) as f:
        csv.writer(f, lineterminator="\n").writerows(table)
name = f"biobean{version}-step/000.bin"
block = gzip.compress(patch, 5, mtime=0)
(dist / name).parent.mkdir(exist_ok=True)
(dist / name).write_bytes(block)
manifest = dict(
    files=[[name, len(block)]],
    parent="BioBean-v6.4.step.json",
    baseSha256=index["sha256"],
    splices=splices,
    length=length,
    sha256=doc["source"],
)
(dist / f"BioBean-v{version}.step.json").write_bytes(encode(manifest))
(root / f"src/play/{prefix}-delta.json").write_bytes(encode(delta))
(root / f"src/play/{prefix}-mass.json").write_bytes(encode(mm))
(dist / f"biobean{version}.bin").write_bytes(gzip.compress(encode(doc), 5, mtime=0))
print(
    "STEP",
    length,
    doc["source"],
    "placements",
    len(bom) - 1,
    "solids",
    doc["solids"],
    "custom rows",
    len(custom),
)
print(
    "grams",
    sum(float(row[7]) for row in bom[1:]),
    "change",
    sum(p[0] for p in mm) - sum(p[0] for p in mass),
)
