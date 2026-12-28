"""Generate the BioBean 6.4 four-roller intake and publish the full stowed assembly.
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
    axes = [((329, 0, 333.5), (0, 1, 0), -155), ((0, 0, 0), (0, 0, 1), -90)]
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
# Two fixed pitch lengths locate the rear (black) roller by trilateration.
P = (329.0, 333.5)
l, r = 185.0, 210.0
dx, dz = A - P[0], H - P[1]
sep = math.hypot(dx, dz)
along = (sep * sep + l * l - r * r) / (2 * sep)
rise = math.sqrt(l * l - along * along)
X = P[0] + (dx * along - dz * rise) / sep
Z = P[1] + (dz * along + dx * rise) / sep
points = [(A, H), (X, Z), P]
stations = ["Lead", "Elbow", "Hinge input"]
oldX, _, oldZ = doc["axes"]["Elbow"][0]
doc["axes"]["Elbow"][0] = [X, 0, Z]
shift = {"4002", "4056", "4066", "4067", "4102", "4103"}
for p in doc["parts"]:
    if p[0] in shift:
        p[8][3], p[8][11] = X, Z
assert abs(math.dist(points[0], points[1]) - 210) < 1e-5


def shaft(a, b, d, h=0):
    return tube(a, b, d, h, X, Z)


def belt(a, b, pitch, y, inside, outside, width=9):
    d = math.dist(a, b)

    def band(rad, w):
        dx, dz = (b[0] - a[0]) / d, (b[1] - a[1]) / d
        path = [
            (u + dz * t * rad, y - w / 2, v - dx * t * rad)
            for (u, v), t in [(a, 1), (b, 1), (b, -1), (a, -1)]
        ]
        web = prism(path, (0, w, 0))
        for u, v in [a, b]:
            web = fuse(web, tube(y - w / 2, y + w / 2, rad, 0, u, v))
        return web

    return cut(band(pitch + outside, width), band(pitch - inside, width + 2))


bodies = []


def add(name, shape, material, density, color, spin=""):
    valid(shape)
    from OCP.Bnd import Bnd_Box
    from OCP.BRepBndLib import BRepBndLib

    def bounds(q):
        box = Bnd_Box()
        BRepBndLib.AddOptimal_s(q, box)
        return box

    bb = bounds(shape)
    for label, other, *_ in bodies:
        if bb.IsOut(bounds(other)):
            continue
        assert abs(props(BRepAlgoAPI_Common(shape, other).Shape()).Mass()) < 0.001, (
            name,
            label,
        )
    bodies.append((name, shape, material, density, color, spin))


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

for i, (x, z) in enumerate(points[:2]):
    joint = stations[i]
    a, b = (-202, 202) if not i else (-200, 187)
    add(
        joint + " hollow barrel",
        tube(a, b, 15, 14.5, x, z),
        "CFRP",
        1.55,
        "#363939",
        joint,
    )
    tread = tube(a, b, 22.199, 15, x, z)
    if not i:
        # Flush foam lands between the three belts. Slight taper on exposed foam.
        for lo, hi in [(-202, -146.5), (-83.5, -31.5), (31.5, 83.5), (146.5, 202)]:
            axis = gp_Ax2(gp_Pnt(x, lo, z), gp_Dir(0, 1, 0))
            cone = BRepPrimAPI_MakeCone(
                axis, 24.199 + 0.2 * lo / 404, 24.199 + 0.2 * hi / 404, hi - lo
            ).Shape()
            tread = fuse(tread, cut(cone, tube(lo - 1, hi + 1, 21, 0, x, z)))
    add(
        joint + " full-width tread",
        tread,
        "Microcellular foam",
        0.095,
        "#363c44" if i else "#e3e5e6",
        joint,
    )
    for lo in [a, b - 16]:
        add(
            joint + " hex insert",
            hex_cut(tube(lo, lo + 16, 14.5, 0, x, z), x, z),
            "PA6-CF",
            1.11,
            "#85898b",
            joint,
        )
pitch = 50 / math.pi
for i in [1, 2]:
    x, z = points[i]

    def ring(l, h, r):
        return tube(l, h, r, 0, x, z)

    s = fuse(
        fuse(ring(187.5, 200.5, pitch - 0.6), ring(187.5, 189, pitch + 2.4)),
        ring(199, 200.5, pitch + 2.4),
    )
    add(
        stations[i] + " 20T 5M drive",
        hex_cut(s, x, z),
        "PA6-CF",
        1.11,
        "#9ba6b1",
        stations[i],
    )
add(
    "470-5M-09 side belt",
    belt(P, (X, Z), pitch, 194, 0.6, 1.5),
    "Timing belt envelope",
    1.2,
    "#25292f",
)
# Lower transfer roller on a bonded steel shaft, 10 x 19 x 5 bearings.
B = (499.933134, 46.0)
D = (454.0, 46 + math.sqrt(79.5**2 - (B[0] - 454) ** 2))
stations.append("Lower transfer")
doc["axes"][stations[-1]] = [[D[0], 0, D[1]], "y", "pickup", -1]


def lower(name, lo, hi, r, bore, material, density, color, joint="Lower transfer"):
    add(name, tube(lo, hi, r, bore, *D), material, density, color, joint)


lower("Lower transfer shaft", -216, 221, 5, 3, "7075-T6", 2.81, "#a8afb7")
lower("Lower transfer core", -180, 180, 12.7, 11.7, "6061", 2.7, "#c3cad2")
lower(
    "Lower transfer tread", -180, 180, 17.5, 12.7, "Cellular urethane", 0.35, "#e0e3e6"
)
for side in [-1, 1]:
    lower(
        "Bonded transfer hub", side * 165, side * 180, 11.7, 5, "6061", 2.7, "#abb4bf"
    )
    lower(
        "Transfer bearing envelope",
        side * 206,
        side * 211,
        9.5,
        5,
        "Steel",
        5.8,
        "#9299a2",
        "",
    )
lower("Transfer retaining collar", -215.8, -211.2, 8, 5, "6061", 2.7, "#9ea4ab")
lower("Transfer spacer", 211.1, 212.6, 7, 5, "6061", 2.7, "#9ea4ab")
# 77T 3M belt, equal 24T pulleys. Existing input stub has a tapped end.
pr = 36 / math.pi
for point, bore, joint in [(B, 0, "Sleeve lift"), (D, 5, "Lower transfer")]:

    def flange(a, b, r):
        return tube(a, b, r, bore, *point)

    pulley = fuse(
        fuse(flange(213.45, 219.95, pr - 0.5), flange(212.7, 213.45, pr + 1.6)),
        flange(219.95, 220.7, pr + 1.6),
    )
    if point == B:
        # Match the clocking of the existing rounded 1/2-inch hex stub.
        vertices = [math.radians(-5 + 60 * i) for i in range(6)]
        R = 6.44 / math.cos(math.pi / 6)
        pulley = cut(
            pulley,
            prism(
                [
                    (B[0] + R * math.cos(a), 212, B[1] + R * math.sin(a))
                    for a in vertices
                ],
                (0, 10, 0),
            ),
        )
    add("Lower 24T 3M pulley", pulley, "6061", 2.7, "#aab2ba", joint)
add(
    "Lower 231-3M-06 belt",
    belt(B, D, pr, 216.7, 0.5, 1, 6),
    "Timing belt envelope",
    1.2,
    "#242629",
)
# Three wide front traction bands and two staggered return bands.
for y in (-115, 0, 115):
    add(
        "Lift traction band",
        belt((A, H), (X, Z), 23.199, y, 1, 1, 62),
        "PU-coated fabric",
        0.8,
        "#414951",
    )
for y in (-57, 57):
    add(
        "Index transfer band",
        belt((X, Z), P, 23.199, y, 1, 1, 46),
        "PU-coated fabric",
        0.8,
        "#414951",
    )
    add(
        "Transfer band drum",
        hex_cut(tube(y - 24, y + 24, 22.199, 0, *P), *P),
        "PA6-CF (light infill)",
        0.65,
        "#989ea7",
        "Hinge input",
    )
# Dead axles carry two bushed free-running tubes over the bumper.
for x, z in [(426, 162), (395, 164)]:
    add("Receiver dead axle", tube(-210.55, 210.55, 4, 2, x, z), "6061", 2.7, "#a5a8ae")
    add("Receiver idler", tube(-199, 199, 12, 11, x, z), "CFRP", 1.55, "#ced1d4")
    for d in [-1, 1]:
        add(
            "Receiver flanged bushing",
            fuse(
                tube(d * 188, d * 199, 11, 4.05, x, z),
                tube(d * 199, d * 207, 11.5, 4.05, x, z),
            ),
            "Acetal",
            1.41,
            "#282d36",
        )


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


# Rear corners are stationary extensions of the existing magazine webs.
# The front liner travels with the arm. Keep a running joint between them.
guide_ids = {"4131", "4137"}
web_ids = {"5029", "5085"}
mounts = [(507, 145), (443, 217), (474, 247)]
layout = json.loads((root / "src/play/pinch-liner.json").read_text())
relocated = {}
for part in doc["parts"]:
    x, y, z = part[8][3::4]
    if part[6] != "Lift" or (x, z) not in [(561, 96), (580, 112)]:
        continue
    u, v = mounts[1 if x == 561 else 2]
    relocated[part[0]] = (u, v)
    part[8][3], part[8][11] = u, v
    for m, i, k in [(-part[9], x, z), (part[9], u, v)]:
        mass.append([m, i, y, k, 0, 0, 0, 0])
assert len(relocated) == 12


def guide_plate(side):
    # Keep the three insert stacks but distribute them along the new plate.
    # The inboard working face is a parallel throat and a short flared tip.
    end, knee, tip, half, opening = (
        layout[k] for k in ("end", "knee", "tip", "half", "open")
    )

    def plan(points):
        return prism([(x, side * y, 0) for x, y in points], (0, 0, 350))

    face = [(end, half), (knee, half), (tip, opening)]
    # Offset the flare normal to its working surface, including at the bend.
    slope = (opening - half) / (tip - knee)
    flare = 1.6 * math.hypot(1, slope)
    wall = plan(
        face
        + [
            (tip, opening + flare),
            (knee - (flare - 1.6) / slope, half + 1.6),
            (end, half + 1.6),
        ]
    )
    profile = layout["floor"] + layout["roof"][::-1]
    wall = BRepAlgoAPI_Common(
        wall, prism([(x, -240, z) for x, z in profile], (0, 480, 0))
    ).Shape()

    # Continuous 1.6 mm skin, stiffened on the non-contact side.
    # The ribs bridge the rear overhang and tie the insert seats together.
    def rib(a, b):
        dx, dz = b[0] - a[0], b[1] - a[1]
        scale = 0.8 / math.hypot(dx, dz)
        return prism(
            [
                (x, side * (half + 1), z)
                for x, z in [
                    (u + dz * scale * d, v - dx * scale * d)
                    for (u, v), d in [(a, 1), (b, 1), (b, -1), (a, -1)]
                ]
            ],
            (0, side * 7, 0),
        )

    for a, b in [
        ((357, 294), mounts[2]),
        ((359, 235), mounts[1]),
        (mounts[1], mounts[0]),
        (mounts[2], mounts[0]),
    ]:
        wall = fuse(wall, rib(a, b))
    for x, z in mounts:
        boss = tube(side * half, side * 207.4125, 5.75, 0, x, z)
        wall = fuse(wall, boss)
        # Open-backed socket bore continues beyond the 8 mm brass insert.
        wall = cut(wall, tube(side * (half + 3), side * 209, 3.175, 0, x, z))
    return wall


def record_guide(shape, g):
    p = props(shape)
    i = p.MatrixOfInertia()
    mass.append(
        [
            g,
            *p.CentreOfMass().Coord(),
            *[i.Value(j, j) / p.Mass() for j in (1, 2, 3)],
            i.Value(1, 3) / p.Mass(),
        ]
    )


def patch_webs(block):
    n, h, _, tail0 = split(write(shaft(0, 1, 1)))
    for j, (ident, start, stop) in enumerate(
        [("5029", 4798389, 4824880), ("5085", 4926078, 4959959)]
    ):
        part = next(a for a in doc["parts"] if a[0] == ident)
        y = part[8][7]
        a = block.index(f"#{start} = CLOSED_SHELL".encode())
        b = block.index(f"#{stop} = ( GEOMETRIC".encode(), a)
        head = h.replace(f"BREP('',#{n});", f"BREP('',#{start});")
        old = read(head + block[a:b].decode() + tail0)
        valid(old)
        # Leave the entry sensor aperture and its mounting holes untouched.
        edge = [(300, 178), (302, 205)]
        if y > 0:
            edge.extend([(302, 213), (317, 213), (317, 283), (308, 283)])
        web = layout["web"]
        edge.extend(
            [(309, 300), (web - 4, 300), (web, 296), (web, 181), (web - 3, 178)]
        )
        tab = prism([(x, z, -1.5875) for x, z in edge], (0, 0, 3.175))
        new = fuse(old, tab)
        valid(new)
        k, head, body, tail = split(write(new))
        frag = re.sub(
            r"#(\d+)",
            lambda m: "#"
            + str(start if int(m[1]) == k else 13200000 + j * 100000 + int(m[1])),
            body,
        )
        final = read(
            head.replace(f"BREP('',#{k});", f"BREP('',#{start});") + frag + tail
        )
        valid(final)
        assert abs(props(final).Mass() - props(new).Mass()) < 0.001
        extra = cut(final, old)
        added_g = round(props(extra).Mass() * 0.0027, 3)
        assert 25 < added_g < 60, added_g
        record(extra, added_g, y)
        mass[-1].append("Base")
        part[9] = round(part[9] + added_g, 3)
        doc["mesh"][part[3]] = mesh(final)
        doc["play"].pop(str(part[3]), None)
        doc["review"][ident][
            0
        ] = "Fixed handoff cheek, 3.175 mm 6061. Preserve the sensor openings and 3 mm running joint."
        block = block[:a] + frag.encode() + block[b:]
    return block


# Rotate only the retained Lift occurrences about the global hinge.
# The other components under the same STEP parent include stationary motors.
def restow(block, starts):
    angle = math.radians(160 - 155)
    c, s = math.cos(angle), math.sin(angle)
    edits = []
    for k in starts:
        assert f"#{k} = AXIS2_PLACEMENT_3D".encode() in block
        for j in (1, 2, 3):
            a = block.index(f"#{k+j} = ".encode())
            a = block.index(b"(", block.index(b"(", a) + 1) + 1
            b = block.index(b")", a)
            x, y, z = map(float, block[a:b].split(b","))
            tag = str(4001 + (k - 3272846) // 4)
            if j == 1 and (tag in shift or tag in relocated):
                cx, cz = relocated.get(tag, (X, Z))
                t = math.radians(-155)
                p = (
                    x,
                    -329 - (cx - 329) * math.cos(t) - (cz - 333.5) * math.sin(t),
                    333.5 - (cx - 329) * math.sin(t) + (cz - 333.5) * math.cos(t),
                )
                edits.append((a, b, ",".join(f"{v:.12f}" for v in p).encode()))
                continue
            oy, oz = (-329, 333.5) if j == 1 else (0, 0)
            p = (x, oy + (y - oy) * c - (z - oz) * s, oz + (y - oy) * s + (z - oz) * c)
            edits.append((a, b, ",".join(f"{v:.12f}" for v in p).encode()))
    for a, b, v in sorted(edits, reverse=True):
        block = block[:a] + v + block[b:]
    return block


def modify(window, edge=False):
    global changes
    n, h, _, tail0 = split(write(shaft(0, 1, 1)))
    entries = [
        (4058, 3468887, 3476708),
        (4064, 3507261, 3547446),
        (4100, 3656275, 3692314),
        (4141, 3698244, 3712811),
        (4142, 3712831, 3741010),
        (4143, 3741030, 3755261),
        (4159, 3755552, 3783653),
        (4160, 3783673, 3797904),
    ]
    entries.extend([(4131, 3695430, 3696699), (4137, 3696940, 3698209)])
    if edge:
        entries = [(8003, 7143053, 7145722)]
    for j, (ident, start, stop) in enumerate(entries, 10 if edge else 0):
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
        if p[0] in guide_ids:
            record_guide(s, -p[9])
        else:
            record(s, -p[9], y)
        old = props(s).Mass()
        # Pair of shouldered cheeks, rounded lower lobes with a relieved
        # throat. Preserve the existing pivot, guide and receiver fasteners.
        outline = [
            (385, 311),
            (389, 323),
            (401, 334),
            (426, 334),
            (511, 338),
            (522, 334),
            (650, 196),
            (656, 181),
            (656, 151),
            (652, 139),
            (644, 130),
            (630, 123),
            (614, 108),
            (602, 96),
            (556, 56),
            (542, 46),
            (524, 30),
            (513, 22),
            (501, 19),
            (488, 22),
            (478, 31),
            (472, 47),
            (470, 85),
            (458, 155),
            (405, 265),
        ]
        # Keep the transmission return around the lower belt. Relieve
        # the outer cheeks and idler return between the two lower lobes.
        if ident == 4142:
            outline[:5] = [(385, 311), (389, 327), (399, 337), (414, 341), (511, 338)]
        outline[4:6] = [(509, 357), (531, 352)]
        if ident in (4143, 4159, 4160):
            outline = (
                outline[:12]
                + [
                    (617, 125),
                    (605, 132),
                    (594, 139),
                    (580, 142),
                    (563, 140),
                    (547, 132),
                    (534, 118),
                    (527, 103),
                    (525, 85),
                    (527, 55),
                    (525, 36),
                ]
                + outline[17:]
            )
            if ident == 4159:
                outline = (
                    outline[:12]
                    + [
                        (609, 122),
                        (597, 116),
                        (580, 101),
                        (564, 85),
                        (550, 84),
                        (537, 78),
                        (528, 67),
                        (525, 54),
                        (525, 36),
                    ]
                    + outline[23:]
                )
        if ident in (4159, 4160):
            outline = outline[:-4] + [
                (475, 36),
                (440, 86),
                (438, 110),
                (438, 152),
                (405, 265),
            ]
        # Pull back the transmission cover clear of the tread lock.
        if ident in (4142, 4143):
            outline[:4] = [(440, 314), (443, 327), (452, 338), (466, 344)]
            outline[-1] = (449, 265)
        anchors = [
            (513.1624057, 246.8658015),
            (502.844544, 90.2052074),
            (580.301985, 155.4),
        ]

        def plate(path, w):
            return prism([(x, z, -w / 2) for x, z in path], (0, 0, w))

        def drill(q, u, v, d):
            return cut(q, local(tube(y - 40, y + 40, d, 0, u, v), y))

        if edge:
            other = next(a for a in doc["parts"] if a[0] == "8008")
            record(s, -other[9], other[8][7])
            s = drill(s, X, Z, 14.5)
            # Keep only the section secured by the two existing rivets.
            it = TopExp_Explorer(s, TopAbs_SOLID)
            pieces = []
            while it.More():
                pieces.append(it.Current())
                it.Next()
            s = max(pieces, key=lambda q: props(q).Mass())
        elif p[0] in guide_ids:
            s = guide_plate(-1 if ident == 4131 else 1)
            doc["review"][p[0]][
                0
            ] = "PA6-CF receiver liner. Ribbed 1.6 mm skin, 3 insert bosses and rear-set taper."
        elif ident == 4058:
            s = local(belt((A, H), (X, Z), 60 / math.pi, y, 0.7, 1.1), y)
            doc["review"]["4058"] = [
                "108T HTD 5M, 9 mm wide, 210 mm centers. Pitch envelope.",
                "540-5M-09",
                "",
                "",
            ]
        elif ident in (4064, 4100):
            profile = [
                (308.3, 333.5),
                (311, 344),
                (319, 352),
                (329, 354.2),
                (510, 351),
                (531, 345),
                (644, 190),
                (648, 179),
                (648, 146),
                (639, 136),
                (598, 117),
                (565, 84),
                (519, 44),
                (511, 30),
                (500, 27),
                (488, 31),
                (481, 44),
                (439, 111),
                (438, 151),
                (395, 151),
                (386, 157),
                (386, 171),
                (395, 179),
                (425, 181),
                (427, 225),
                (390, 286),
                (349, 307),
                (313, 320),
            ]
            if ident == 4100:
                profile = (
                    profile[:10]
                    + [
                        (588, 109),
                        (578, 100),
                        (566, 87),
                        (552, 86),
                        (542, 82),
                        (531, 70),
                        (525, 56),
                    ]
                    + profile[13:]
                )
            s = plate(profile, 3.175)
            s = drill(s, *D, 9.52)
            for u, v in [(426, 162), (395, 164)]:
                s = drill(s, u, v, 4.08)
            holes = [P, (X, Z), (A, H), (499.933134, 46)]
            if ident == 4064:
                holes.append((531.202018, 71.958939))
            for u, v in holes:
                s = drill(s, u, v, 11.1125)
            for u, v in anchors + mounts + [(568, 234), (431, 316), (362, 327)]:
                s = drill(s, u, v, 2.49)
            for u in (500, 534):
                s = drill(s, u, 306.7360922, 2.3)
            if ident == 4064:
                for u in (-1, 1):
                    for v in (-1, 1):
                        s = drill(s, 329 + u * 11.45513, 333.5 + v * 11.45513, 2.425)
            p[4] = "#c3cad2"
        elif ident in (4142, 4159):
            w = 45.275 if ident == 4142 else 9.775
            inset = []
            for i, (u, v) in enumerate(outline):
                prev, nxt = outline[i - 1], outline[(i + 1) % len(outline)]
                step = 1.1 / math.dist(prev, nxt)
                inset.append(
                    (u + (nxt[1] - prev[1]) * step, v - (nxt[0] - prev[0]) * step)
                )
            s = cut(plate(outline, w), plate(inset, w + 1))

        else:
            s = plate(outline, 1 if ident == 4141 else 1.6)
            for u, v in anchors:
                s = drill(s, u, v, 6 if ident == 4141 else 2.6)
            if ident == 4141:
                for u, v in [(A, H), (X, Z), (499.933134, 46), (531.202018, 71.958939)]:
                    s = drill(s, u, v, 14)
            else:
                p[4] = "#c0c8d0"
                for u, v in [(A, H), (X, Z), (499.933134, 46)]:
                    s = drill(s, u, v, 3)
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
        if p[0] in guide_ids:
            p[9] = round(props(s).Mass() * 0.00111, 3)
            record_guide(s, p[9])
        else:
            p[9] = round(
                p[9]
                + (props(s).Mass() - old)
                * [1.2, 2.7, 2.7, 1.2, 1.2, 1.11, 1.2, 1.11, 0, 0, 1.2][j]
                * 0.001,
                3,
            )
            record(s, p[9], y)
        if edge:
            other[9] = p[9]
            record(s, p[9], other[8][7])
            return window[:a] + fragment.encode() + window[b:]
        changes.append((a, b, fragment.encode()))
    for lo, hi in [
        (3289156, 3414129),
        (3605633, 3656060),
        (3692440, 3692445),
        (3583489, 3583494),
        (3605557, 3605562),
        (3605563, 3605573),
        (3656060, 3656266),
        (3692355, 3692380),
        (3692445, 3695421),
        (3696921, 3696931),
    ]:
        changes.append(
            (window.index(f"#{lo} =".encode()), window.index(f"#{hi} =".encode()), b"")
        )
    for a, b, frag in sorted(changes, reverse=True):
        window = window[:a] + frag + window[b:]
    main = [
        3272846 + 4 * (i - 4001) for i in range(4001, 4176) if str(i) not in removed
    ]
    # Slice at an entity boundary beyond the placement table.
    u = window.index(b"#3272845 =")
    v = window.index(b"#3273782 =")
    return window[:u] + restow(window[u:v], main + [3273642, 3273762]) + window[v:]


removed = {str(i) for i in range(4010, 4055)} | {
    "4097",
    "4124",
    "4107",
    "4081",
    "4082",
    "4083",
    "4084",
    "4098",
    "4099",
    "4108",
    "4109",
    "4110",
    "4111",
    "4125",
    "4126",
    "4127",
    "4128",
    "4129",
    "4130",
    "4135",
    "4136",
}
for p in doc["parts"]:
    if p[0] in shift:
        for sign, x, z in [(-1, oldX, oldZ), (1, X, Z)]:
            mass.append([sign * p[9], x, p[8][7], z, 0, 0, 0, 0])
    if p[0] not in removed:
        continue
    doc["review"].pop(p[0], None)
    x, y, z = p[8][3::4]
    if p[1] in ("Rise belt", "Bend belt"):
        a, b = (points[0], (oldX, oldZ)) if p[1] == "Rise belt" else ((oldX, oldZ), P)
        x, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        dx, dz = (b[0] - a[0]), (b[1] - a[1])
        mass.append(
            [
                -p[9],
                x,
                y,
                z,
                dz * dz / 8 + 300,
                190**2 / 8 + 450,
                dx * dx / 8 + 300,
                -dx * dz / 8,
            ]
        )
    else:
        mass.append([-p[9], x, y, z, 130, 235, 130, 0])
doc["parts"] = [p for p in doc["parts"] if p[0] not in removed]
doc["solids"] -= 30 * 3 + 15 + 3 + 18
for k in (72, 73, 74, 75, 90, 91, 94, 95, 96, 97):
    assert not any(p[3] == k for p in doc["parts"])
    doc["mesh"][k] = None
    doc["play"].pop(str(k), None)


def save():
    delta = dict(
        base=base_source,
        source=doc["source"],
        solids=doc["solids"],
        axes={k: doc["axes"][k] for k in stations},
        remove=sorted(removed),
        empty=[72, 73, 74, 75, 90, 91, 94, 95, 96, 97],
        parts=doc["parts"][1810:],
        mesh=doc["mesh"][326:],
        changed=[
            p
            for p in doc["parts"]
            if p[0] in shift
            or p[0] in guide_ids | web_ids
            or p[0] in relocated
            or p[0]
            in [
                "4058",
                "4064",
                "4100",
                "4141",
                "4142",
                "4143",
                "4159",
                "4160",
                "8003",
                "8008",
            ]
        ],
        review={
            p[0]: doc["review"][p[0]]
            for p in doc["parts"]
            if int(p[0]) >= 4601
            and int(p[0]) <= 4638
            or p[0] == "4058"
            or p[0] in guide_ids | web_ids
        },
    )
    delta["plates"] = {
        p[3]: doc["mesh"][p[3]]
        for p in delta["changed"]
        if p[0] not in shift and p[0] not in relocated
    }
    (root / "src/play/pinch-delta.json").write_bytes(
        (json.dumps(delta, separators=(",", ":")) + "\n").encode()
    )
    (dist / "biobean6.4.bin").write_bytes(
        gzip.compress(json.dumps(doc, separators=(",", ":")).encode(), 5, mtime=0)
    )
    (root / "src/play/pinch-mass.json").write_bytes(
        (json.dumps(mass, indent=1) + "\n").encode()
    )


if "--publish" not in sys.argv:
    print("Dry run. Use --publish to replace the complete v6.4 asset set.")
    if "--preview" in sys.argv:
        index = json.loads((dist / "BioBean-v5.6.step.json").read_text())
        base = io.BytesIO(b"".join((dist / p).read_bytes() for p, n in index["files"]))
        with gzip.open(base, "rb") as src:
            src.seek(240004096)
            modify(src.read(40000000))
        save()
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
    header = first.replace(b"BioBean v5.6", b"BioBean v6.4")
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
    block = src.read(240000000)
    original.update(block)
    emit(block)
    block = src.read(40000000)
    original.update(block)
    emit(modify(block))
    block = src.read(64000000)
    original.update(block)
    emit(block)
    block = src.read(2000000)
    original.update(block)
    emit(restow(block, [4680425, 4680441, 4680457, 4680473]))
    block = src.read(24000000)
    original.update(block)
    emit(patch_webs(block))
    block = src.read(143000000)
    original.update(block)
    emit(block)
    pending = src.read()
    original.update(pending)
    pending = modify(pending, True)
    pending = restow(pending, [7142651, 7142655, 7142659, 7142671, 7142675, 7142679])
    assert original.hexdigest() == index["sha256"]
    assert pending.endswith(end)

    # Retire presentation groups pointing at the deleted B-reps.
    def clean(m):
        v = int(m[1])
        if 3289156 <= v < 3414129 or 3605633 <= v < 3656266 or 3692455 <= v < 3695421:
            # Shared colors can be referenced by other product groups.
            return b"".join(re.findall(rb"#\d+ = COLOUR_RGB\([^;]*;\n", m[0]))
        return m[0]

    emit(
        re.sub(
            rb"#\d+ = MECHANICAL_DESIGN_GEOMETRIC_PRESENTATION_REPRESENTATION[^;]*?\),\s*#(\d+)\s*\);.*?(?=#\d+ = MECHANICAL_DESIGN_GEOMETRIC_PRESENTATION_REPRESENTATION|\Z)",
            clean,
            pending[: -len(end)],
            flags=re.S,
        )
    )
    emit(tail)
doc["source"] = digest.hexdigest()
save()
folder = dist / "biobean6.4-step"
folder.mkdir(exist_ok=True)
files = []
archive.seek(0)
with archive as stream:
    while block := stream.read(2400000):
        path = folder / ("%03d.bin" % len(files))
        path.write_bytes(block)
        files.append([path.relative_to(dist).as_posix(), len(block)])
(dist / "BioBean-v6.4.step.json").write_bytes(
    json.dumps(dict(files=files, length=length, sha256=doc["source"])).encode()
)
for suffix in ["", "-custom"]:
    with (dist / ("biobean5.6" + suffix + ".csv")).open(encoding="utf-8-sig") as f:
        bom = list(csv.reader(f))
    if suffix:
        from collections import Counter

        bom = [
            row
            for row in bom
            if row[2]
            not in (
                "Shoe saddle",
                "Passive squaring rail",
                "Ramp cross spacer",
                "Replaceable inlet shoe",
            )
            and not row[2].startswith(("Rise ", "Bend "))
        ]
        totals = Counter((r[1], r[4]) for r in rows)
        bom.extend(["Slapdown", "Custom", n, m, q] for (n, m), q in totals.items())
    else:
        bom = [row for row in bom if row[0][-4:] not in removed]
        for row in bom[1:]:
            if row[0][-4:] in (
                "4058",
                "4064",
                "4100",
                "4141",
                "4142",
                "4143",
                "4159",
                "4160",
                "8003",
                "8008",
            ):
                row[7] = str(next(p[9] for p in doc["parts"] if p[0] == row[0][-4:]))
            if row[0][-4:] in guide_ids | web_ids:
                key = row[0][-4:]
                row[7] = str(next(p[9] for p in doc["parts"] if p[0] == key))
                row[11] = doc["review"][key][0]
            if row[0].endswith("-4058"):
                row[9:] = [
                    "540-5M-09",
                    "108T 5 mm pitch, 9 mm wide",
                    "210 mm centers",
                    1,
                ] + [""] * 6
        bom.extend(rows)
    with (dist / ("biobean6.4" + suffix + ".csv")).open(
        "w", newline="", encoding="utf8"
    ) as f:
        csv.writer(f, lineterminator="\n").writerows(bom)
print("Published", length, len(files), doc["source"])
