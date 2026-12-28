"""Generate the BioBean 6.3 four-roller intake and publish the full stowed assembly.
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
    axes = [((329, 0, 333.5), (0, 1, 0), -136), ((0, 0, 0), (0, 0, 1), -90)]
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
l, r = 85.0, 270.0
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
assert abs(math.dist(points[0], points[1]) - 270) < 1e-5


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
    if i == 0:
        axis = gp_Ax2(gp_Pnt(x, a, z), gp_Dir(0, 1, 0))
        tread = cut(
            BRepPrimAPI_MakeCone(axis, 24.099, 24.299, b - a).Shape(),
            tube(a - 1, b + 1, 15, 0, x, z),
        )
    else:
        tread = tube(a, b, 22.5, 15, x, z)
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
    "270-5M-09 side belt",
    belt(P, (X, Z), pitch, 194, 0.6, 1.5),
    "Timing belt envelope",
    1.2,
    "#25292f",
)
# Lower transfer roller on a bonded steel shaft, 10 x 19 x 5 bearings.
B = (499.933134, 46.0)
D = (455.0, 46 + math.sqrt(102**2 - (B[0] - 455) ** 2))
stations.append("Lower transfer")
doc["axes"][stations[-1]] = [[D[0], 0, D[1]], "y", "pickup", -1]


def lower(name, lo, hi, r, bore, material, density, color, joint="Lower transfer"):
    add(name, tube(lo, hi, r, bore, *D), material, density, color, joint)


lower("Lower transfer shaft", -216, 221, 5, 3, "Steel", 7.85, "#a8afb7")
lower("Lower transfer core", -180, 180, 12.7, 11.7, "6061", 2.7, "#c3cad2")
lower("Lower transfer tread", -180, 180, 18.5, 12.7, "Elastomer", 1.05, "#e0e3e6")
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
# 92T 3M belt, equal 24T pulleys. Existing input stub has a tapped end.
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
    "Lower 276-3M-06 belt",
    belt(B, D, pr, 216.7, 0.5, 1, 6),
    "Timing belt envelope",
    1.2,
    "#242629",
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


# Rotate only the retained Lift occurrences about the global hinge.
# The other components under the same STEP parent include stationary motors.
def restow(block, starts):
    angle = math.radians(160 - 136)
    c, s = math.cos(angle), math.sin(angle)
    edits = []
    for k in starts:
        assert f"#{k} = AXIS2_PLACEMENT_3D".encode() in block
        for j in (1, 2, 3):
            a = block.index(f"#{k+j} = ".encode())
            a = block.index(b"(", block.index(b"(", a) + 1) + 1
            b = block.index(b")", a)
            x, y, z = map(float, block[a:b].split(b","))
            if j == 1 and str(4001 + (k - 3272846) // 4) in shift:
                t = math.radians(-136)
                p = (
                    x,
                    -329 - (X - 329) * math.cos(t) - (Z - 333.5) * math.sin(t),
                    333.5 - (X - 329) * math.sin(t) + (Z - 333.5) * math.cos(t),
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
    if edge:
        entries = [(8003, 7143053, 7145722)]
    for j, (ident, start, stop) in enumerate(entries, 8 if edge else 0):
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
            s = max(pieces, key=lambda q: props(q).CentreOfMass().X())
        elif ident == 4058:
            s = local(belt((A, H), (X, Z), 60 / math.pi, y, 0.7, 1.1), y)
            doc["review"]["4058"] = [
                "132T HTD 5M, 9 mm wide, 270 mm centers. Pitch envelope.",
                "660-5M-09",
                "",
                "",
            ]
        elif ident in (4064, 4100):
            profile = [
                (308.3, 333.5),
                (311, 344),
                (319, 352),
                (329, 354.2),
                (501, 336),
                (515, 330),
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
                (439, 154),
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
            holes = [P, (X, Z), (A, H), (499.933134, 46)]
            if ident == 4064:
                holes.append((531.202018, 71.958939))
            for u, v in holes:
                s = drill(s, u, v, 11.1125)
            for u, v in anchors + [
                (507, 145),
                (561, 96),
                (580, 112),
                (568, 234),
                (431, 316),
                (362, 327),
            ]:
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
            if ident == 4142:
                # Clear the outboard tread lock while retaining the full
                # belt and pulley enclosure at the inboard end.
                s = cut(
                    s,
                    prism(
                        [
                            (x, z, 10)
                            for x, z in [(360, 334), (429, 334), (429, 360), (360, 360)]
                        ],
                        (0, 0, 25),
                    ),
                )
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
        p[9] = round(
            p[9]
            + (props(s).Mass() - old)
            * [1.2, 2.7, 2.7, 1.2, 1.2, 1.11, 1.2, 1.11, 1.2][j]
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
            if int(p[0]) >= 4601 and int(p[0]) <= 4623 or p[0] == "4058"
        },
    )
    delta["plates"] = {
        p[3]: doc["mesh"][p[3]] for p in delta["changed"] if p[0] not in shift
    }
    (root / "src/play/relay-delta.json").write_bytes(
        (json.dumps(delta, separators=(",", ":")) + "\n").encode()
    )
    (dist / "biobean6.3.bin").write_bytes(
        gzip.compress(json.dumps(doc, separators=(",", ":")).encode(), 5, mtime=0)
    )
    (root / "src/play/relay-mass.json").write_bytes(
        (json.dumps(mass, indent=1) + "\n").encode()
    )


if "--publish" not in sys.argv:
    print("Dry run. Use --publish to replace the complete v6.3 asset set.")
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
    header = first.replace(b"BioBean v5.6", b"BioBean v6.3")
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
    block = src.read(167000000)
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
folder = dist / "biobean6.3-step"
folder.mkdir(exist_ok=True)
files = []
archive.seek(0)
with archive as stream:
    while block := stream.read(2400000):
        path = folder / ("%03d.bin" % len(files))
        path.write_bytes(block)
        files.append([path.relative_to(dist).as_posix(), len(block)])
(dist / "BioBean-v6.3.step.json").write_bytes(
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
            if row[0].endswith("-4058"):
                row[9:] = [
                    "660-5M-09",
                    "132T 5 mm pitch, 9 mm wide",
                    "270 mm centers",
                    1,
                ] + [""] * 6
        bom.extend(rows)
    with (dist / ("biobean6.3" + suffix + ".csv")).open(
        "w", newline="", encoding="utf8"
    ) as f:
        csv.writer(f, lineterminator="\n").writerows(bom)
print("Published", length, len(files), doc["source"])
