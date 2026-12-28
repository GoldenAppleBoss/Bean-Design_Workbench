"""Generate the BioBean 6 continuous roller and publish the full stowed assembly.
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

# Upper roller bank. No working belts over the game piece.
# Station 6 is also the independent magazine's free return shaft.
stations = ["Lead", "Rise A", "Rise B", "Elbow", "Crest A", "Crest B", "Hinge input"]


def center(name):
    x, _, z = doc["axes"][name][0]
    return x, z


for i in (0, 3):
    a, b = center(stations[i]), center(stations[i + 3])
    for offset, d in enumerate([62.5, 127.5], 1):
        x, z = [u + (v - u) * d / 190 for u, v in zip(a, b)]
        doc["axes"][stations[i + offset]] = [[x, 0, z], "y", "pickup", 1]
# The smaller transfer roller drops toward the Seed path and clears the
# upper index when folded. Its adjacent belt spans are 66 and 62.5.
phi = math.atan2(center("Elbow")[1] - 333.5, center("Elbow")[0] - 329) - math.acos(
    (127.5**2 + 62.5**2 - 66**2) / (2 * 127.5 * 62.5)
)
doc["axes"]["Crest B"][0] = [
    329 + 62.5 * math.cos(phi),
    0,
    333.5 + 62.5 * math.sin(phi),
]
points = [center(name) for name in stations]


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


for i, (x, z) in enumerate(points[:-1]):
    joint = stations[i]
    radius = 24.199 if not i else 16.5 if i == 5 else 24.1

    def piece(a, b, d, h=0):
        return tube(a, b, d, h, x, z)

    add(joint + " hollow barrel", piece(-187, 187, 15, 14.5), "CFRP", 1.55, dark, joint)
    if i != 3:
        if i == 0:
            from OCP.BRepPrimAPI import BRepPrimAPI_MakeCone

            axis = gp_Ax2(gp_Pnt(x, -187, z), gp_Dir(0, 1, 0))
            tread = cut(
                BRepPrimAPI_MakeCone(axis, radius - 0.1, radius + 0.1, 374).Shape(),
                piece(-188, 188, 15),
            )
        else:
            tread = piece(-187, 187, radius, 15)
        add(
            joint + " full-width tread",
            tread,
            "Microcellular foam",
            0.095,
            "#343b42" if i else "#c0c7cf",
            joint,
        )
    for side in (-1, 1):

        def axial(a, b, d, h=0):
            return piece(side * a, side * b, d, h)

        if i in (0, 3):
            add(
                joint + " hex insert",
                hex_cut(axial(171, 187, 14.5), x, z),
                "PA6-CF",
                1.11,
                dark,
                joint,
            )
        else:
            add(
                joint + " end plug",
                axial(171, 187, 14.5, 4),
                "PA6-CF",
                1.11,
                dark,
                joint,
            )
            add(joint + " stub", axial(171, 210.58, 4, 2), "7075", 2.81, silver, joint)
            add(
                joint + " inner race",
                axial(205.5875, 210.5875, 5.5, 4),
                "Bearing envelope",
                5.4,
                dark,
                joint,
            )
            add(
                joint + " outer race",
                axial(205.5875, 210.5875, 8, 5.5),
                "Bearing envelope",
                5.4,
                silver,
            )
            add(
                joint + " journal shoulder",
                axial(201, 205.5875, 5.45, 4),
                "6061",
                2.7,
                silver,
                joint,
            )
# Alternating flanged pulleys on the outer shoulders. The old right
# elbow-to-lead drive powers both ends of the sloping bank.
pitch = 50 / math.pi
links2 = [(0, 1, 1), (2, 3, -1), (3, 4, 1), (4, 5, -1), (5, 6, 1)]
for i, j, sgn in links2:
    a, b = points[i], points[j]
    d = math.dist(a, b)
    module, loop_pitch = (3, 72) if i == 4 else (5, 100)
    pitch = loop_pitch / (2 * math.pi)
    teeth = round((2 * d + loop_pitch) / module)
    assert abs(teeth * module - 2 * d - loop_pitch) < 0.0001
    for k in [i, j]:
        x, z = points[k]

        def ring(l, h, r):
            return tube(sgn * l, sgn * h, r, 0, x, z)

        s = fuse(
            fuse(ring(187.5, 200.5, pitch - 0.6), ring(187.5, 189, pitch + 2.4)),
            ring(199, 200.5, pitch + 2.4),
        )
        if k % 3 == 0:
            s = hex_cut(s, x, z)
        else:
            s = cut(s, ring(186, 201, 4))
        add(
            stations[k] + (" 24T 3M drive" if i == 4 else " 20T 5M drive"),
            s,
            "PA6-CF",
            1.11,
            "#9ba6b1",
            stations[k],
        )
    y = 194 * sgn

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

    add(
        str(teeth * module) + "-" + str(module) + "M-09 side belt",
        cut(band(pitch + 1.5, 9), band(pitch - 0.6, 11)),
        "Timing belt envelope",
        1.2,
        "#25292f",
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
            oy, oz = (-329, 333.5) if j == 1 else (0, 0)
            p = (x, oy + (y - oy) * c - (z - oz) * s, oz + (y - oy) * s + (z - oz) * c)
            edits.append((a, b, ",".join(f"{v:.12f}" for v in p).encode()))
    for a, b, v in sorted(edits, reverse=True):
        block = block[:a] + v + block[b:]
    return block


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
            for i in (1, 2, 4, 5):
                x, z = points[i]
                s = fuse(
                    s,
                    local(
                        tube(y - 1.5875, y + 1.5875, 13.2 if i == 5 else 12, 0, x, z), y
                    ),
                )
                s = cut(s, local(tube(y - 3, y + 3, 8.025, 0, x, z), y))
            from OCP.ShapeUpgrade import ShapeUpgrade_UnifySameDomain

            unify = ShapeUpgrade_UnifySameDomain(s, True, True, False)
            unify.Build()
            s = unify.Shape()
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
    for lo, hi in [(3289156, 3414129), (3605633, 3656060), (3692440, 3692445)]:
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


removed = {str(i) for i in range(4010, 4055)} | {"4097", "4124", "4105"}
for p in doc["parts"]:
    if p[0] not in removed:
        continue
    doc["review"].pop(p[0], None)
    x, y, z = p[8][3::4]
    if p[1] in ("Rise belt", "Bend belt"):
        a, b = (points[0], points[3]) if p[1] == "Rise belt" else (points[3], points[6])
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
doc["solids"] -= 30 * 3 + 15 + 2 + 2
for k in (72, 73, 74, 75, 90):
    assert not any(p[3] == k for p in doc["parts"])
    doc["mesh"][k] = None
    doc["play"].pop(str(k), None)


def save():
    delta = dict(
        base=base_source,
        source=doc["source"],
        solids=doc["solids"],
        axes={k: doc["axes"][k] for k in stations + ["Drum"]},
        remove=sorted(removed),
        empty=[72, 73, 74, 75, 90],
        parts=doc["parts"][1828:],
        mesh=doc["mesh"][326:],
        changed=[p for p in doc["parts"] if p[0] in ["4064", "4100", "4159", "4160"]],
        review={p[0]: doc["review"][p[0]] for p in doc["parts"][1828:]},
    )
    delta["plates"] = {p[3]: doc["mesh"][p[3]] for p in delta["changed"]}
    (root / "src/play/rollers-delta.json").write_bytes(
        (json.dumps(delta, separators=(",", ":")) + "\n").encode()
    )
    (dist / "biobean6.bin").write_bytes(
        gzip.compress(json.dumps(doc, separators=(",", ":")).encode(), 5, mtime=0)
    )
    (root / "src/play/rollers-mass.json").write_bytes(
        (json.dumps(mass, indent=1) + "\n").encode()
    )


if "--publish" not in sys.argv:
    print("Dry run. Use --publish to replace the complete v6 asset set.")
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
    header = first.replace(b"BioBean v5.6", b"BioBean v6")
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
    pending = restow(pending, [7142651, 7142655, 7142659, 7142671, 7142675, 7142679])
    assert original.hexdigest() == index["sha256"]
    assert pending.endswith(end)

    # Retire presentation groups pointing at the deleted B-reps.
    def clean(m):
        v = int(m[1])
        if 3289156 <= v < 3414129 or 3605633 <= v < 3656060:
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
folder = dist / "biobean6-step"
folder.mkdir(exist_ok=True)
files = []
archive.seek(0)
with archive as stream:
    while block := stream.read(2400000):
        path = folder / ("%03d.bin" % len(files))
        path.write_bytes(block)
        files.append([path.relative_to(dist).as_posix(), len(block)])
(dist / "BioBean-v6.step.json").write_bytes(
    json.dumps(dict(files=files, length=length, sha256=doc["source"])).encode()
)
for suffix in ["", "-custom"]:
    with (dist / ("biobean5.6" + suffix + ".csv")).open(encoding="utf-8-sig") as f:
        bom = list(csv.reader(f))
    if suffix:
        from collections import Counter

        bom = [row for row in bom if row[2] not in ("Rise • 24T HTD", "Bend • 24T HTD")]
        totals = Counter((r[1], r[4]) for r in rows)
        bom.extend(["Slapdown", "Custom", n, m, q] for (n, m), q in totals.items())
    else:
        bom = [row for row in bom if row[0][-4:] not in removed]
        for row in bom[1:]:
            if row[0][-4:] in ("4064", "4100", "4159", "4160"):
                row[7] = str(next(p[9] for p in doc["parts"] if p[0] == row[0][-4:]))
        bom.extend(rows)
    with (dist / ("biobean6" + suffix + ".csv")).open(
        "w", newline="", encoding="utf8"
    ) as f:
        csv.writer(f, lineterminator="\n").writerows(bom)
print("Published", length, len(files), doc["source"])
