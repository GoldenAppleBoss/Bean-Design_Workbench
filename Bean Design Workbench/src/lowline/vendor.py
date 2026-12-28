"""Rebuild the Lowline browser kit and import rigid product geometry into STEP.

Units for load_part are mm. The design stage uses inches. Local +Z is the
output shaft, wheel axis, bolt head, bearing flange or stock extrusion axis.
Swerve coordinates start at tyre tangency. The module points to the rear-right
corner and rotates by 90 degrees for each successive corner. The two Krakens
are included, with an X44 on steering. The CAD from each vendor remains in
the private project cache.
"""

import argparse
import base64
import hashlib
import json
from functools import lru_cache
from pathlib import Path
import numpy as np
from OCP.BRep import BRep_Builder
from OCP.BRepAlgoAPI import BRepAlgoAPI_Common, BRepAlgoAPI_Cut
from OCP.BRepBuilderAPI import (
    BRepBuilderAPI_Transform,
    BRepBuilderAPI_MakeFace,
    BRepBuilderAPI_MakePolygon,
)
from OCP.BRepPrimAPI import BRepPrimAPI_MakeBox, BRepPrimAPI_MakePrism
from OCP.BRepTools import BRepTools
from OCP.gp import gp_Trsf, gp_Pnt, gp_Vec
from OCP.TopoDS import TopoDS_Shape, TopoDS_Compound
from OCP.TopExp import TopExp_Explorer
from OCP.TopAbs import TopAbs_SOLID

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
MM = 25.4
I = np.eye(3)
UP = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]])  # source Y is up
CUT = np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]])
SHAFT = np.array([[0, 1, 0], [0, 0, 1], [1, 0, 0]])
DARK, AL, GREY, BLUE = 0x272E35, 0xC1CAD1, 0x687783, 0x2662A8


def rot(deg):
    a = np.radians(deg)
    c, s = round(float(np.cos(a)), 12), round(float(np.sin(a)), 12)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


# Translation in mm after rotation. No rescaling or reflection.
# Final number limits only the tessellation sent to the interactive viewport.
ITEMS = {
    "X44": ("0941", I, 0, DARK, 22000),
    "X60": ("0940H", I, -31.241, DARK, 26000),
    "X60winch": ("0940H", I, -31.241, DARK, 22000),
    "pxIn": ("PXin", I, 76.2, GREY, 15000),
    "pxOut": ("PXout", I, 0, GREY, 16000),
    "px4": ("1474", I, 0, GREY, 13500),
    "pxBolt": ("0269", UP @ UP, 0.9306, DARK, 1150),
    "swerve": ("1702", UP, 98.425, GREY, 56000),
    "moduleBolt": ("0260", I, 2.5654, DARK, 850),
    "bearing": ("2057", I, 3.57124, AL, 2200),
    "collar": ("0799", rot(30), 0, GREY, 1900),
    "pulley18": ("0563", I, 0, AL, 4300),
    "pinion8": ("1006", I, 0, GREY, 0),
    "spur32": ("0707", I, 0, AL, 0),
    "flex2": ("1284", I, 0, 0x404040, 0),
    "flex3": ("1299", I, 0, 0x404040, 0),
    "hex": ("2144", SHAFT, 0, AL, 900),
    "rail": ("0921", CUT, 0, AL, 300),
    "tube": ("1271", CUT, 0, AL, 700),
    "hub": ("1238", I, -1.5875, AL, 1400),
    "battery": ("1492", UP, -10.541, DARK, 3700),
    "pdh": ("PDH", rot(90) @ UP, -19.84375, DARK, 8200),
    "rio": ("am-3000a", I, -7.7025, GREY, 15500),
    "radio": ("2212", I, [-1.1, 0, -16.1], BLUE, 5400),
    "breaker": ("am-0282", UP, -16.2485, GREY, 4000),
    "camera": ("LL4", I, [-83.5276, -8.255, -21.2], DARK, 8400),
    "tof": ("REV-31-1505", I, [0, -8.3, 0], DARK, 2600),
    "pigeon": ("Pigeon 2", I, [0, -0.9525, -0.4956], DARK, 3500),
    "servoHub": ("REV-11-1855", UP, [0, 1.10605, -5.1414], DARK, 16000),
    "gateServo": ("REV-41-3336", UP, [0, -43.55, 0], DARK, 11400),
    "washer": ("0197", UP, 0, AL, 300),
    "locknut": ("0326", UP, 0, GREY, 900),
    "bolt": ("0266", UP @ UP, 31.193, DARK, 600),
}
SPECIAL = {
    "0269": "#10-32 x 2 inch socket head cap screw for WCP-1483",
    "1284": '2" OD × 1/2" straight flex wheel, 30A, 1/2" hex stretch',
    "2144": '.500" OD × .314" ID rounded hex stock (36"), 7075-T6',
    "1299": '3" OD × 1" straight flex wheel, 30A, 1/2" hex',
    "0563": '18T × 9 mm HTD 5 mm aluminum pulley, 1/2" hex',
    "1006": "8T steel spur gear, 20 DP, 10T center distance, 8 mm SplineXS bore",
}
EXTRA = {
    "Pigeon 2": (
        "Pigeon 2",
        "CTRE Pigeon 2 inertial sensor",
        "https://raw.githubusercontent.com/CrossTheRoadElec/Device-CADs/master/PIGEON_2_CAD/Pigeon%202.STEP",
    ),
    "REV-41-3336": (
        "REV-41-3336",
        "REV Smart Robot Servo V2 UltraSpeed",
        "https://www.revrobotics.com/content/cad/REV-41-3336.STEP",
    ),
    "REV-11-1855": (
        "REV-11-1855",
        "REV Servo Hub",
        "https://www.revrobotics.com/content/cad/REV-11-1855.STEP",
    ),
}
# Nominal uncut stock lengths in inches.
STOCK = {"hex": 36.0, "tube": 47.0, "rail": 47.0}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def assemble(shapes):
    b = BRep_Builder()
    c = TopoDS_Compound()
    b.MakeCompound(c)
    for s in shapes:
        b.Add(c, s)
    return c


@lru_cache(None)
def read_brep(file, digest):
    p = Path(file)
    if sha(p) != digest:
        raise ValueError(f"Changed supplier solid cache {p.name}")
    shape = TopoDS_Shape()
    if not BRepTools.Read_s(shape, str(p), BRep_Builder()):
        raise ValueError(p)
    return shape


def move(s, R, t):
    m = gp_Trsf()
    m.SetValues(*map(float, np.column_stack([np.asarray(R), np.asarray(t)]).ravel()))
    return BRepBuilderAPI_Transform(s, m, False).Shape()


@lru_cache(None)
def installed_stretch_wheel(file, digest):
    # Use the installed contact boundary for this elastomer only. The supplier
    # file describes the relaxed 3/8-inch opening of a 1/2 hex stretch wheel.
    # This is a CAD fit representation, not material removal on a real wheel.
    wire = BRepBuilderAPI_MakePolygon()
    radius = MM * 0.5 / np.sqrt(3)
    for a in np.radians(np.arange(30, 390, 60)):
        wire.Add(gp_Pnt(radius * np.cos(a), radius * np.sin(a), -MM))
    wire.Close()
    tool = BRepPrimAPI_MakePrism(
        BRepBuilderAPI_MakeFace(wire.Wire()).Face(), gp_Vec(0, 0, 2 * MM)
    ).Shape()
    op = BRepAlgoAPI_Cut(read_brep(file, digest), tool)
    op.Build()
    if not op.IsDone() or op.Shape().IsNull():
        raise ValueError("Could not represent the WCP-1284 fitted to 1/2 hex")
    return op.Shape()


def split_shaft(shape, x, z, deg):
    block = BRepPrimAPI_MakeBox(gp_Pnt(x - 8, 33.91, z - 8), 16, 36, 16).Shape()
    hub = BRepAlgoAPI_Cut(shape, block).Shape()
    shaft = BRepAlgoAPI_Common(shape, block).Shape()
    C = np.array([x, 0, z])
    R = UP.T @ rot(-deg) @ UP
    return assemble([hub, move(shaft, R, C - R @ C)])


@lru_cache(None)
def winch_motor(file, digest):
    # Isolate the output spline on a round shoulder beyond the bearing.
    # Leave the housing's pair of #10 mounting taps at 0 and 180 degrees.
    motor = read_brep(file, digest)
    block = BRepPrimAPI_MakeBox(gp_Pnt(-7, -7, 36.63), 14, 14, 35).Shape()
    shell = BRepAlgoAPI_Cut(motor, block).Shape()
    shaft = BRepAlgoAPI_Common(motor, block).Shape()
    return assemble([shell, move(shaft, rot(0.2515), [0, 0, 0])])


@lru_cache(None)
def index_px(file, digest, degrees):
    # Clock the freely rotating carrier, preserving the fixed bolt circle.
    it = TopExp_Explorer(read_brep(file, digest), TopAbs_SOLID)
    solids = []
    while it.More():
        solids.append(it.Current())
        it.Next()
    if len(solids) not in (2, 5):
        raise ValueError("Changed PlanetaryX source")
    solids[1] = move(solids[1], rot(degrees), [0, 0, 0])
    return assemble(solids)


@lru_cache(None)
def x44_steer(file, digest, motor_file, motor_digest):
    # Indices are specific to WCP's Bottom Mount member and our verified cache.
    it = TopExp_Explorer(read_brep(file, digest), TopAbs_SOLID)
    solids = []
    while it.More():
        solids.append(it.Current())
        it.Next()
    if len(solids) != 66:
        raise ValueError("Changed X2i fixed assembly")
    # 10T steering pinion -> 38T idler -> 22T/16T -> 88T. Keep the
    # factory 12T drive pinion, both pairs of spacers and both retainers.
    # Split only at round shaft shoulders. Clock each output spline into the
    # unchanged pinion separately from its fixed case and mounting screws.
    motor = move(
        read_brep(motor_file, motor_digest), UP.T @ rot(75), [88.9, 28.575, 6.35]
    )
    steering = split_shaft(motor, 88.9, 6.35, 3.136)
    solids[39] = split_shaft(solids[39], -6.35, -88.9, -2.657)
    delta = UP.T @ rot(75) @ np.array([(2.0 - 1.375) * MM / 2, 0, 0])
    solids[52] = move(solids[52], I, delta)
    solids[54] = move(solids[54], I, -delta)
    return assemble(solids[:30] + [steering] + solids[36:])


def subparts(k, spec):
    part = spec.get(k, spec)
    for entry in part["cache"]:
        load = installed_stretch_wheel if part.get("sku") == "WCP-1284" else read_brep
        if k == "X60winch":
            load = winch_motor
        if k in ("pxIn", "pxOut"):
            body = index_px(entry["file"], entry["sha256"], 3.6 if k == "pxIn" else 7.2)
        elif entry.get("steering"):
            ref = entry["steering"]
            body = x44_steer(entry["file"], entry["sha256"], ref["file"], ref["sha256"])
        else:
            body = load(entry["file"], entry["sha256"])
        yield entry["name"], move(body, part["R"], part["t"])


def load_part(key, spec, length_mm=None):
    """Return the unscaled vendor BREP in mm. Stock is centered and cut on Z."""
    pieces = [shape for _, shape in subparts(key, spec)]
    shape = assemble(pieces) if len(pieces) > 1 else pieces[0]
    if length_mm is None:
        return shape
    if key not in STOCK or not 0 < length_mm <= MM * STOCK[key] + 1e-7:
        raise ValueError(f"Not a valid stock length for {key}: {length_mm}")
    block = BRepPrimAPI_MakeBox(
        gp_Pnt(-60, -60, -length_mm / 2), 120, 120, length_mm
    ).Shape()
    cut = BRepAlgoAPI_Common(shape, block)
    cut.Build()
    if not cut.IsDone() or cut.Shape().IsNull():
        raise ValueError(f"Cut failed {key}")
    return cut.Shape()


def catalog(root):
    cache = root / "bio27/r32/cache"
    reference = json.loads(
        (root / "bio27/r32/sources.json").read_text(encoding="utf-8")
    )
    result = {}
    for k, (code, R, t, col, cap) in ITEMS.items():
        sub = []
        if code in ("PXin", "PXout"):
            path = root / "bio27/vendor/PlanetaryX.STEP"
            desc = (
                "input plate and SplineXS coupling"
                if code == "PXin"
                else "output with 1/2-inch hex socket"
            )
            info = dict(
                sku="WCP-1476",
                description="PlanetaryX " + desc,
                step_url="https://wcproducts.info/files/frc/cad/PlanetaryX.STEP",
                geometry="Supplier base kit, separated from the WCP three-stage assembly. Count once per gearbox.",
            )
        elif code == "1474":
            path = root / "bio27/vendor/WCP-1474.STEP"
            info = dict(
                sku="WCP-1474",
                description="PlanetaryX 4:1 stage",
                step_url="https://wcproducts.info/files/frc/cad/WCP-1474.STEP",
                geometry="Complete supplier cartridge as delivered, consolidated internal detail.",
            )
        elif code in EXTRA:
            sku, desc, url = EXTRA[code]
            path = root / "LowUpgrade/vendor-source" / (code + ".STEP")
            info = dict(
                sku=sku, description=desc, step_url=url, geometry="Full supplier STEP."
            )
        elif code in SPECIAL:
            stem = "WCP-" + code + (".STEP" if code == "2144" else ".step")
            relative = (
                "LowUpgrade/vendor-source" if code != "1299" else "OnyxAudit/R14/vendor"
            )
            path = root / relative / stem
            info = dict(
                sku="WCP-" + code,
                description=SPECIAL[code],
                step_url="https://wcproducts.info/files/frc/cad/" + stem,
                geometry="Full supplier STEP.",
            )
        else:
            info = reference[code]
            path = (
                root
                / ("bio26" if code == "1702" else "bio27")
                / "vendor"
                / info["local_file"]
            )
        digest = sha(path)
        if "sha256" in info and info["sha256"] != digest:
            raise ValueError(f"STEP changed: {path.name}")
        for alias, c in (
            [("fixed", "1702"), ("fork", "1702F"), ("wheel", "1702W")]
            if code == "1702"
            else [("part", code)]
        ):
            packed = (
                cache
                if code not in SPECIAL and code not in EXTRA
                else root / "LowUpgrade/vendor-source"
            ) / (c + ".brep")
            sub.append(dict(name=alias, file=str(packed), sha256=sha(packed)))
        row = dict(
            sku=info["sku"],
            name=info["description"],
            source=info["step_url"],
            sha256=digest,
            geometry=info["geometry"],
            color=col,
            R=R.tolist(),
            t=t if isinstance(t, list) else [0, 0, t],
            path=str(path),
            cache=sub,
            cap=cap,
        )
        if code == "1702":
            row["cache"][0]["steering"] = result["X44"]["cache"][0].copy()
            row["geometry"] = (
                "X2i bottom mount with vendor X60 drive (repaired shell), WCP-0941 X44 steering and both steering screws shifted onto the factory 1.375-inch bolt circle. Gear material specified separately. Fork and wheel steered 45° for an axle along Y."
            )
            row["steerSource"] = result["X44"]["source"]
        if k in STOCK:
            row["stockInches"] = STOCK[k]
            row["geometry"] = "Supplier extrusion, centered and cut to length."
        if k == "gateServo":
            row["geometry"] = (
                "Supplier exterior. Origin at the output spline tip. Servo case extends toward negative Z."
            )
        if k == "X60winch":
            row[
                "geometry"
            ] += " Output spline clocked independently at the cylindrical shaft shoulder for PlanetaryX engagement."
        if code == "1284":
            row["geometry"] = (
                "Supplier STEP with 1/2-inch hex stretch fit represented in the installed state. Retain the supplied relaxed bore on the physical wheel."
            )
        if info.get("supplier_onshape_url"):
            row["onshape"] = info["supplier_onshape_url"]
        result[k] = row
    return result


def mesh(shape, cap, tread=False, plate=False):
    import fast_simplification as simp
    from OCP.BRep import BRep_Tool
    from OCP.BRepMesh import BRepMesh_IncrementalMesh
    from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
    from OCP.TopExp import TopExp_Explorer
    from OCP.TopLoc import TopLoc_Location
    from OCP.TopoDS import TopoDS

    # The compliant wheel spokes include tiny repeated details. Decimation
    # collapses the OD before those details disappear, so tessellate directly.
    BRepMesh_IncrementalMesh(
        shape, 0.13 if cap else 0.19, False, 0.33 if cap else 0.65, True
    )
    vertices, faces = [], []
    ex = TopExp_Explorer(shape, TopAbs_FACE)
    while ex.More():
        f = TopoDS.Face_s(ex.Current())
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(f, loc)
        if tri and tri.NbTriangles():
            T = loc.Transformation()
            offset = len(vertices) - 1
            vertices.extend(
                tri.Node(j).Transformed(T).Coord() for j in range(1, 1 + tri.NbNodes())
            )
            reverse = f.Orientation() == TopAbs_REVERSED
            for j in range(1, tri.NbTriangles() + 1):
                a, b, c = tri.Triangle(j).Get()
                if reverse:
                    b, c = c, b
                faces.append((a + offset, b + offset, c + offset))
        ex.Next()
    points, remap = np.unique(
        np.asarray(vertices).round(5), axis=0, return_inverse=True
    )
    faces = remap.reshape(-1)[np.array(faces)].astype(np.int32)
    lo, hi = points.min(axis=0), points.max(axis=0)
    count = len(faces)
    if cap and count > cap:
        if tread or plate:
            # Preserve the tyre patch and the X2i mounting plate perimeter.
            # A global simplifier can flatten or inflate these key envelopes.
            from OCP.TopAbs import TopAbs_SOLID

            shells = TopExp_Explorer(shape, TopAbs_SOLID)
            pieces = []
            while shells.More():
                pieces.append(shells.Current())
                shells.Next()
            assert len(pieces) == (12 if tread else 64)
            preserve = pieces.pop(10 if tread else 2)

            def unpack(m):
                get = lambda k: np.frombuffer(
                    base64.b64decode(m[k]), dtype="<u2"
                ).reshape(-1, 3)
                pos = (
                    np.array(m["lo"]) + (np.array(m["hi"]) - m["lo"]) * get("v") / 65535
                ) * MM
                return pos, get("i").astype(np.int32)

            p1, i1 = unpack(mesh(assemble(pieces), cap))
            p2, i2 = unpack(mesh(preserve, 0))
            if tread:
                assert abs(np.max(np.hypot(p2[:, 0], p2[:, 2] - 50.8)) - 50.8) < 0.01
            points = np.concatenate((p1, p2))
            faces = np.concatenate((i1, i2 + len(p1)))
        else:
            points, faces = simp.simplify(points, faces, target_count=cap, agg=6)
    # Keep the drawing envelope. This LOD never enters a BREP export or fit check.
    points = np.clip(points, lo, hi)
    assert len(points) < 65536 and len(faces) > 0
    toU16 = lambda a: base64.b64encode(a.astype("<u2").tobytes()).decode("ascii")
    tuples = lambda a: (a / MM).round(7).tolist()
    return dict(
        lo=tuples(lo),
        hi=tuples(hi),
        original=count,
        triangles=len(faces),
        v=toU16(np.rint(65535 * (points - lo) / np.maximum(hi - lo, 1e-10))),
        i=toU16(faces),
    )


def bake(root, selected):
    private = root / "LowUpgrade"
    stage = private / "vendor-source"
    data = catalog(root)
    public = {}
    for k, spec in data.items():
        payload = []
        for name, s in subparts(k, data):
            cap = {"wheel": 12000, "fork": 16000}.get(name, spec["cap"])
            filename = stage / (k + "-" + name + ".json")
            tag = hashlib.sha256(
                json.dumps(
                    [spec["R"], spec["t"], [e["sha256"] for e in spec["cache"]], cap]
                ).encode()
            ).hexdigest()
            if name == "wheel":
                tag += "-tread"
            if spec["sku"] == "WCP-1284":
                tag += "-installed"
            if k in ("pxIn", "pxOut", "X60winch"):
                tag += "-indexed-25T-15T-B"
            if name == "fixed":
                tag += "-X44-10T-12T-split-" + spec["cache"][0]["steering"]["sha256"]
            if filename.is_file() and k not in selected and "all" not in selected:
                tmp = json.loads(filename.read_text())
                if tmp["tag"] == tag:
                    payload.append(tmp)
                    continue
            result = dict(
                name=name,
                tag=tag,
                **mesh(s, cap, tread=name == "wheel", plate=name == "fixed"),
            )
            print(
                k,
                name,
                result["original"],
                result["triangles"],
                result["lo"],
                result["hi"],
                flush=True,
            )
            filename.write_text(json.dumps(result, separators=(",", ":")))
            payload.append(result)
        spec["bounds"] = [
            np.min([x["lo"] for x in payload], axis=0).tolist(),
            np.max([x["hi"] for x in payload], axis=0).tolist(),
        ]
        spec["size"] = (np.subtract(*spec["bounds"][::-1])).round(6).tolist()
        public[k] = {
            field: value
            for field, value in spec.items()
            if field not in {"cache", "path", "cap"}
        }
        public[k]["parts"] = [
            {field: value for field, value in x.items() if field != "tag"}
            for x in payload
        ]
    (private / "vendor.json").write_text(json.dumps(data, indent=1), encoding="utf-8")
    dest = HERE.parents[1] / "dist/assets/lowline/low-vendor.js"
    view = (HERE / "vendor-view.js").read_text(encoding="utf-8")
    dest.write_text(
        view.replace("/*{{vendor}}*/{}", json.dumps(public, separators=(",", ":"))),
        encoding="utf-8",
        newline="\n",
    )
    print(dest, dest.stat().st_size)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--refresh", nargs="*", default=[])
    args = parser.parse_args()
    bake(args.root.resolve(), args.refresh)
