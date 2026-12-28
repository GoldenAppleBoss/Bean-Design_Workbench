"""BioBean v5.6. Trim the original black guide plates in their native frame.
Python 3.12, cadquery-ocp-novtk 7.9.3.1.1. Use --publish to write the release.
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
    # Stay above the B-A truss bottom chord and behind the corner skate.
    region = [(480, 30), (500 - 3 / 0.83, 30), (600, 116), (600, 235), (480, 235)]
    clip = prism([(x, -220, z) for x, z in region], (0, 440, 0))
    tapered = BRepAlgoAPI_Common(part, clip).Shape()
    removed = BRepAlgoAPI_Cut(part, clip).Shape()
    assert abs(volume(tapered, 1) + volume(removed, 1) - original) < 0.001
    return tapered, removed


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


import csv, gzip, hashlib, re, sys, tempfile

root = Path(__file__).resolve().parents[2]
dist = root / "dist/play"
doc = json.loads(gzip.decompress((dist / "biobean5.4.bin").read_bytes()))
tmp = tempfile.TemporaryDirectory()
work = Path(tmp.name)
replacements = []
mass = []
for s, key, start, stop in [
    (-1, "4131", 3695430, 3696699),
    (1, "4137", 3696940, 3698209),
]:
    plate, removed = guide(s)
    part = next(p for p in doc["parts"] if p[0] == key)
    assert part[1] == "Internal Seed liner" and part[8] == [
        1,
        0,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        1,
        0,
    ]
    file = work / (key + ".step")
    writer = STEPControl_Writer()
    assert writer.Transfer(plate, STEPControl_AsIs) == IFSelect_RetDone
    assert writer.Write(str(file)) == IFSelect_RetDone
    text = file.read_text()
    m = re.search(r"MANIFOLD_SOLID_BREP\('',#(\d+)\);", text)
    shell = int(m[1])
    first = text.index(f"#{shell} = CLOSED_SHELL")
    last = text.index(" = ( GEOMETRIC_REPRESENTATION_CONTEXT(3)", first)
    last = text.rindex("#", first, last)
    offset = 8000000 if s < 0 else 9000000

    def number(match):
        n = int(match[1])
        assert n >= shell
        return "#" + str(start if n == shell else offset + n)

    fragment = re.sub(r"#(\d+)", number, text[first:last])
    # Read the exact renumbered B-rep before inserting it into the assembly.
    file.write_text(
        text[:first].replace(f"BREP('',#{shell});", f"BREP('',#{start});")
        + fragment
        + text[last:]
    )
    reader = STEPControl_Reader()
    assert reader.ReadFile(str(file)) == IFSelect_RetDone
    assert reader.TransferRoots() == 1
    solid = reader.OneShape()
    assert abs(volume(solid, 1) - volume(plate, 1)) < 0.001
    k = part[3]
    doc["mesh"][k] = mesh(solid)
    if str(k) in doc["play"]:
        doc["play"][str(k)] = doc["mesh"][k]
    part[9] = round(volume(solid, 1) * 0.00111, 3)
    doc["review"][key][
        0
    ] = "PA6-CF liner trimmed to the lower truss chord. Retains the three original insert positions."
    props = GProp_GProps()
    BRepGProp.VolumeProperties_s(removed, props)
    mass.append(
        [
            round(77.087 - part[9], 3),
            *[round(n, 4) for n in props.CentreOfMass().Coord()],
        ]
    )
    replacements.append((start, stop, fragment.encode()))
print("Removed mass g and center mm", mass, flush=True)
if "--publish" not in sys.argv:
    sys.exit()

# The v5.4 plate definitions use robot-local coordinates. Reuse their
# stowed placements, solid IDs, colors and all six original inserts.
index = json.loads((dist / "BioBean-v5.4.step.json").read_text())
assert index["sha256"] == doc["source"]
base = work / "original.gz"
with base.open("wb") as out:
    for name, size in index["files"]:
        block = (dist / name).read_bytes()
        assert len(block) == size
        out.write(block)
original = hashlib.sha256()
digest = hashlib.sha256()
length = 0
archive = work / "BioBean-v5.6.step.gz"
with gzip.open(base, "rb") as src, gzip.GzipFile(
    str(archive), "wb", compresslevel=5, mtime=0
) as out:

    def emit(data):
        global length
        digest.update(data)
        length += len(data)
        out.write(data)

    def read(n):
        block = src.read(n)
        original.update(block)
        return block

    head = read(4096)
    assert head.count(b"BioBean v5.4") == 2
    emit(head.replace(b"BioBean v5.4", b"BioBean v5.6"))
    # Both definitions are in the same verified window of the base file.
    while src.tell() < 270000000:
        emit(read(min(1048576, 270000000 - src.tell())))
    window = read(1048576)
    for start, stop, data in replacements:
        i = window.index(f"#{start} = CLOSED_SHELL".encode())
        j = window.index(f"#{stop} = ( GEOMETRIC_REPRESENTATION_CONTEXT(3)".encode())
        assert i < j
        window = window[:i] + data + window[j:]
    emit(window)
    while block := read(1048576):
        emit(block)
assert original.hexdigest() == index["sha256"]
doc["source"] = digest.hexdigest()
folder = dist / "biobean5.6-step"
folder.mkdir(exist_ok=True)
files = []
with archive.open("rb") as stream:
    while block := stream.read(2400000):
        path = folder / ("%03d.bin" % len(files))
        path.write_bytes(block)
        files.append([path.relative_to(dist).as_posix(), len(block)])
(dist / "BioBean-v5.6.step.json").write_bytes(
    json.dumps(dict(files=files, length=length, sha256=doc["source"])).encode()
)
(dist / "biobean5.6.bin").write_bytes(
    gzip.compress(json.dumps(doc, separators=(",", ":")).encode(), 5, mtime=0)
)
with (dist / "biobean5.4.csv").open(encoding="utf-8-sig") as f:
    rows = list(csv.reader(f))
for row in rows:
    key = row[0].split("-")[-1]
    if key in ("4131", "4137"):
        row[7] = str(next(p[9] for p in doc["parts"] if p[0] == key))
        row[11] = doc["review"][key][0]
with (dist / "biobean5.6.csv").open("w", newline="", encoding="utf8") as f:
    csv.writer(f, lineterminator="\n").writerows(rows)
(dist / "biobean5.6-custom.csv").write_bytes(
    (dist / "biobean5.4-custom.csv").read_bytes().replace(b"\r\n", b"\n")
)
print("Published", length, len(files), doc["source"])
