"""Emit one stowed Lowline assembly from the same CAD used by the inspector.

Usage (in the CAD venv)
    python export.py model.json Lowline.step vendor.json

The JSON uses mm and XYZ angles in degrees. Stock wall, bore, hex AF, hole
offset and slot dimensions follow the legacy Lowline inch convention.
Vendor transforms are right-handed local-to-world matrices. A vendor part
is a single reusable XCAF definition, never a faceted viewer mesh.
"""

import argparse
import gzip
import hashlib
import io
import json
import math
from pathlib import Path

from OCP.Bnd import Bnd_Box
from OCP.BRep import BRep_Builder
from OCP.BRepAlgoAPI import BRepAlgoAPI_Cut, BRepAlgoAPI_Fuse
from OCP.BRepBndLib import BRepBndLib
from OCP.BRepBuilderAPI import BRepBuilderAPI_MakeFace, BRepBuilderAPI_MakePolygon
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepPrimAPI import (
    BRepPrimAPI_MakeBox,
    BRepPrimAPI_MakeCylinder,
    BRepPrimAPI_MakePrism,
)
from OCP.gp import gp_Ax1, gp_Ax2, gp_Dir, gp_Pnt, gp_Trsf, gp_Vec
from OCP.IFSelect import IFSelect_RetDone
from OCP.Quantity import Quantity_Color, Quantity_TOC_sRGB
from OCP.STEPCAFControl import STEPCAFControl_Writer
from OCP.STEPControl import STEPControl_AsIs, STEPControl_Reader
from OCP.TCollection import TCollection_ExtendedString as S
from OCP.TDataStd import TDataStd_Name
from OCP.TDocStd import TDocStd_Document
from OCP.TopAbs import TopAbs_SOLID
from OCP.TopExp import TopExp_Explorer
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS_Compound
from OCP.XCAFDoc import XCAFDoc_ColorGen, XCAFDoc_DocumentTool

IN = 25.4
AXES = [(1, 0, 0), (0, 1, 0), (0, 0, 1)]
AXIS = {"roller": 1, "post": 2, "wheel": 0}


def box(size, at=(0, 0, 0)):
    if min(size) <= 0:
        raise ValueError(f"Invalid cut dimensions {size}")
    p = gp_Pnt(*(x - s / 2 for x, s in zip(at, size)))
    return BRepPrimAPI_MakeBox(p, *size).Shape()


def cylinder(axis, diameter, length, at=(0, 0, 0)):
    v = AXES[axis]
    p = gp_Pnt(*(a - u * length / 2 for a, u in zip(at, v)))
    return BRepPrimAPI_MakeCylinder(gp_Ax2(p, gp_Dir(*v)), diameter / 2, length).Shape()


def hex_prism(af, length, axis=1):
    points = BRepBuilderAPI_MakePolygon()
    for i in range(6):
        # Match the WCP-0914 stock flats normal to X on the local Y axle.
        a = math.pi * (i / 3 + 1 / 6)
        p = [af * math.cos(a) / math.sqrt(3), af * math.sin(a) / math.sqrt(3)]
        p.insert(axis, -length / 2)
        points.Add(gp_Pnt(*p))
    points.Close()
    face = BRepBuilderAPI_MakeFace(points.Wire()).Face()
    return BRepPrimAPI_MakePrism(
        face, gp_Vec(*(length * v for v in AXES[axis]))
    ).Shape()


def subtract(body, tool):
    cut = BRepAlgoAPI_Cut(body, tool)
    if not cut.IsDone() or cut.Shape().IsNull():
        raise ValueError("Boolean cut failed")
    return cut.Shape()


def transform(b):
    xyz = b["center"]
    tr = gp_Trsf()
    if "rotation" in b:
        rows = b["rotation"]
        if len(rows) != 3 or any(len(row) != 3 for row in rows):
            raise ValueError("Rotation must be a 3 by 3 matrix")
        for i in range(3):
            for j in range(3):
                dot = sum(a * c for a, c in zip(rows[i], rows[j]))
                if abs(dot - (i == j)) > 1e-4:
                    raise ValueError("Rotation is not orthonormal")
        tr.SetValues(*(v for row, p in zip(rows, xyz) for v in (*row, p)))
        if tr.IsNegative():
            raise ValueError("Mirrored vendor placement would change handedness")
        tr.SetScaleFactor(1.0)
    else:
        for axis, angle in zip(AXES, b.get("angles", [0, 0, 0])):
            if angle:
                rot = gp_Trsf()
                rot.SetRotation(gp_Ax1(gp_Pnt(), gp_Dir(*axis)), math.radians(angle))
                tr.Multiply(rot)
    tr.SetTranslationPart(gp_Vec(*xyz))
    return TopLoc_Location(tr)


def default_bore(b, dia):
    """Original Summit radial allocations for bodies without explicit bores."""
    label = b["label"].lower()
    if "tire " in label or "inertia collar" in label:
        return 2.55
    if "grip tube" in label:
        return dia / IN - 0.21
    if "drum core" in label:
        return 0.625
    if "keyed plug" in label:
        return 0.375 if "crest" in label else 0.5
    if "tread" in label:
        return 2.63
    if " hub" in label:
        return 0.5
    if any(
        term in label
        for term in (
            "bearing",
            "tracking",
            "pulley",
            "flange",
            "shaft lock",
            "· driver",
            "· driven",
            "drum",
            "kicker",
        )
    ):
        if b["role"] == "score":
            return 0.625
        return 0.375 if b["role"] == "transfer" and "kick" not in label else 0.5
    return 0.0


def custom(b):
    if b.get("loop"):
        from belt_loop import build

        return build(b)
    if b.get("interfaceCAD"):
        from interface import build

        return build(b)
    shape, size, label = b["shape"], b["size"], b["label"].lower()
    x, y, z = size
    if b.get("hex"):
        o = hex_prism(IN * b["hex"], y)
        if b.get("turnedOD"):
            from OCP.BRepAlgoAPI import BRepAlgoAPI_Common

            # The 12-point WCP-2057 aperture clips unrelieved hex tips.
            o = BRepAlgoAPI_Common(o, cylinder(1, IN * b["turnedOD"], y + 2)).Shape()
        if b.get("bore"):
            o = subtract(o, cylinder(1, IN * b["bore"], y + 2))
        socket = b.get("splineSocket")
        if socket:
            side, depth = socket["end"], socket["depth"] * IN
            if side not in (-1, 1) or not 0 < depth < y:
                raise ValueError("Invalid splined end socket")
            profile = BRepBuilderAPI_MakePolygon()
            for u, v in socket["xz"]:
                profile.Add(gp_Pnt(u * IN, side * (y / 2 + 1), v * IN))
            profile.Close()
            face = BRepBuilderAPI_MakeFace(profile.Wire()).Face()
            o = subtract(
                o,
                BRepPrimAPI_MakePrism(face, gp_Vec(0, -side * (depth + 1), 0)).Shape(),
            )
        return o
    if shape in AXIS and not b.get("web"):
        axis = AXIS[shape]
        dia, span = size[(axis + 1) % 3], size[axis]
        o = cylinder(axis, dia, span)
        for u, v, diameter in b.get("holesZ", []):
            o = subtract(o, cylinder(2, diameter * IN, z + 2, [u * IN, v * IN, 0]))
        if b.get("hexBore"):
            return subtract(o, hex_prism(b["hexBore"] * IN, span + 2, axis))
        if b.get("splineYZ"):
            if axis != 0:
                raise ValueError("Expected spline normal to X")
            path = BRepBuilderAPI_MakePolygon()
            for u, v in b["splineYZ"]:
                path.Add(gp_Pnt(-span / 2 - 1, u * IN, v * IN))
            path.Close()
            broach = BRepPrimAPI_MakePrism(
                BRepBuilderAPI_MakeFace(path.Wire()).Face(), gp_Vec(span + 2, 0, 0)
            ).Shape()
            return subtract(o, broach)
        bore = b.get("bore", default_bore(b, dia)) * IN
        if bore >= dia and "bore" in b:
            raise ValueError("Bore meets or exceeds outside diameter")
        if 0 < bore < dia:
            o = subtract(o, cylinder(axis, bore, span + 2))
        return o
    if shape != "box" and not b.get("web"):
        raise ValueError(f"Unknown primitive {shape}")
    if b.get("web"):
        # Waterjet cheek in the local XZ plane. Vertices and holes in inches.
        polygon = BRepBuilderAPI_MakePolygon()
        for u, v in b["web"]:
            polygon.Add(gp_Pnt(u * IN, -y / 2, v * IN))
        polygon.Close()
        o = BRepPrimAPI_MakePrism(
            BRepBuilderAPI_MakeFace(polygon.Wire()).Face(), gp_Vec(0, y, 0)
        ).Shape()
    else:
        o = box(size)
    for u, v, diameter in b.get("holesZ", []):
        o = subtract(o, cylinder(2, diameter * IN, z + 2, [u * IN, v * IN, 0]))
    for u, v, diameter in b.get("holesY", []):
        o = subtract(o, cylinder(1, diameter * IN, y + 2, [u * IN, 0, v * IN]))
    if b.get("hexBore"):
        o = subtract(o, hex_prism(b["hexBore"] * IN, y + 2))
    if b.get("eye"):
        for sign in [-1, 1] if b["eye"] == "both" else [1]:
            center = (sign * x / 2, 0, 0)
            boss = cylinder(1, b.get("eyeOD", 1.18) * IN, y, center)
            joint = BRepAlgoAPI_Fuse(o, boss)
            if not joint.IsDone():
                raise ValueError("End boss failed")
            joint.SimplifyResult()
            opening = b.get("eyeStart" if sign < 0 else "eyeEnd", 0.875)
            o = joint.Shape()
            if opening:
                o = subtract(o, cylinder(1, opening * IN, y + 2, center))
    orientation = next(
        (i for i, key in enumerate(("wallX", "wallY", "wall")) if b.get(key)), None
    )
    if orientation is not None or "perimeter tube" in label or "upper beam" in label:
        if orientation is None:
            orientation, t = (0 if x > y else 1), 1.3
        else:
            t = IN * b[("wallX", "wallY", "wall")[orientation]]
        inner = [s - 2 * t for s in size]
        inner[orientation] = size[orientation] + 2
        o = subtract(o, box(inner))
    if b.get("holes") is not None or b.get("punched"):
        along = 0 if x > y else 1
        half = size[along] / (2 * IN)
        offsets = b.get("holes")
        if offsets is None:
            # Keep the end mounting stations symmetric on a non-integer cut.
            phase = (half - 0.25) % 1
            offsets = sorted(
                {
                    sign * (i + phase)
                    for i in range(math.floor(half - 0.25) + 1)
                    for sign in (-1, 1)
                }
            )
        for pos in sorted(set(offsets)):
            if abs(pos) + 0.098 > half + 1e-7:
                raise ValueError(f"Hole outside stock at {pos} in")
            p = [0.0, 0.0, 0.0]
            p[along] = pos * IN
            o = subtract(o, cylinder(2, 0.196 * IN, z + 2, p))
    if "guide wall 1" in label:
        for zz in [-0.334, 0.226]:
            o = subtract(o, box([0.34 * IN, 8, 0.061 * IN], [-0.32 * IN, 0, zz * IN]))
    if b.get("boreX"):
        o = subtract(o, cylinder(0, b["boreX"] * IN, x + 2))
    if b.get("bore"):
        o = subtract(
            o, cylinder(1, b["bore"] * IN, y + 2, [b.get("offset", 0) * IN, 0, 0])
        )
    return o


def count(shape):
    it = TopExp_Explorer(shape, TopAbs_SOLID)
    n = 0
    while it.More():
        n += 1
        it.Next()
    return n


def bounds(shape):
    b = Bnd_Box()
    BRepBndLib.AddOptimal_s(shape, b, False, False)
    return list(b.Get())


def group(st, name):
    compound = TopoDS_Compound()
    BRep_Builder().MakeCompound(compound)
    label = st.AddShape(compound, True, False)
    TDataStd_Name.Set_s(label, S(name))
    return label


def vendor_body(b, spec):
    from vendor import load_part

    key = b["vendor"]
    length = (
        b.get("length_mm", max(b["size"])) if key in {"rail", "tube", "hex"} else None
    )
    kwargs = {} if length is None else {"length_mm": length}
    if key.startswith("mk5"):
        from sds import module
        from vendor import assemble

        return assemble(list(module(key).values()))
    o = load_part(key, spec, **kwargs)
    if key == "rail":
        if b.get("cornerTrim"):
            # Bevel the inward edge at both ends of the 2x1 tube.
            # X is the narrow dimension in the vendor frame.
            for end in [-1, 1]:
                from OCP.gp import gp_Vec

                s = b["innerEdge"]
                q = BRepBuilderAPI_MakePolygon()
                for u, v in [(0.51, 0.51), (0.51, -0.21), (-0.21, 0.51)]:
                    q.Add(gp_Pnt(s * u * IN, -1.2 * IN, end * (length / 2 + v * IN)))
                q.Close()
                tool = BRepPrimAPI_MakePrism(
                    BRepBuilderAPI_MakeFace(q.Wire()).Face(), gp_Vec(0, 2.4 * IN, 0)
                ).Shape()
                o = subtract(o, tool)
        for pos in sorted(set(b.get("holes", []))):
            if abs(pos) * IN + 0.098 * IN > length / 2 + 1e-6:
                raise ValueError(f"Hole outside stock at {pos} in")
            # Vendor local axes X = 1 inch, Y = 2 inch, Z = stock length.
            o = subtract(
                o,
                cylinder(
                    1,
                    (
                        0.205
                        if b.get("cornerTrim") and abs(pos) in (6.875, 8.375)
                        else 0.196
                    )
                    * IN,
                    2 * IN + 2,
                    [0.0, 0.0, pos * IN],
                ),
            )
    return o


def definitions(parts, spec):
    made = {}
    geometry = {}
    for b in parts:
        name = b["id"]
        if name in made:
            raise ValueError(f"Duplicate part id {name}")
        try:
            loc = transform(b)
            if b.get("vendor"):
                key = b["vendor"]
                length = (
                    b.get("length_mm", max(b["size"]))
                    if key in {"rail", "tube", "hex"}
                    else None
                )
                signature = (
                    "vendor",
                    key,
                    length,
                    tuple(b.get("holes", [])),
                    b.get("innerEdge"),
                )
                if signature not in geometry:
                    geometry[signature] = vendor_body(b, spec)
            else:
                signature = ("custom", name)
                o = custom(b)
                if b.get("slot"):
                    x, y, width, depth = [v * IN for v in b["slot"]]
                    tool = box((width, depth, 160), (x, y, b["center"][2]))
                    o = subtract(o, tool.Moved(loc.Inverted()))
                geometry[signature] = o
            made[name] = (signature, loc)
        except Exception as exc:
            raise ValueError(f"{name} {b['label']} could not be built: {exc}") from exc
    # Keep the lip and sensor relief cuts in the two original inner lane plates.
    for plate, lip, sensor in [("t215", "t216", "c219"), ("t251", "t252", "c255")]:
        if plate not in made:
            continue
        k, loc = made[plate]
        if k[0] == "vendor":
            continue
        for part in (lip, sensor):
            if part in made:
                other, where = made[part]
                tool = geometry[other].Moved(loc.Inverted().Multiplied(where))
                geometry[k] = subtract(geometry[k], tool)
    return made, geometry


def write_step(model, target, spec):
    parts = model["parts"]
    made, geometry = definitions(parts, spec)
    doc = TDocStd_Document(S("BinXCAF"))
    st = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
    ct = XCAFDoc_DocumentTool.ColorTool_s(doc.Main())
    root = group(st, model.get("title", "1833 Lowline Summit"))
    roles, labels, solids = {}, {}, {}
    issues = []
    for b in parts:
        role = b["role"]
        key, loc = made[b["id"]]
        label = str(b["id"]) + " " + b["label"].replace("·", "-")
        if role not in roles:
            roles[role] = group(st, role.upper())
            instance = st.AddComponent(root, roles[role], TopLoc_Location())
            TDataStd_Name.Set_s(instance, S(role))
        if key not in labels:
            o = geometry[key]
            solids[key] = count(o)
            if not solids[key]:
                raise ValueError(f"No solid in {label}")
            if not BRepCheck_Analyzer(o).IsValid():
                issues.append(label)
            definition = st.AddShape(o, False, False)
            labels[key] = definition
            title = label
            if key[0] == "vendor":
                meta = spec.get(key[1], {})
                sku = meta.get("sku", "") if isinstance(meta, dict) else ""
                if key[1].startswith("mk5"):
                    sku = "SDS " + key[1].upper() + " X60 X44"
                title = " ".join(
                    filter(None, [key[1], sku, f"{key[2]:.3f} mm" if key[2] else ""])
                )
            TDataStd_Name.Set_s(definition, S(title))
            rgb = bytes.fromhex(b.get("color", "#acb6be").lstrip("#"))
            ct.SetColor(
                definition,
                Quantity_Color(*[v / 255 for v in rgb[:3]], Quantity_TOC_sRGB),
                XCAFDoc_ColorGen,
            )
        instance = st.AddComponent(roles[role], labels[key], loc)
        TDataStd_Name.Set_s(instance, S(label))
    st.UpdateAssemblies()
    writer = STEPCAFControl_Writer()
    if model.get("revision") == "summit-h":
        # Keep the analytic surfaces and 3D edge curves. Avoid duplicating
        # a 2D parameter curve on every face in the large supplier pack.
        from OCP.Interface import Interface_Static

        if not Interface_Static.SetIVal_s("write.surfacecurve.mode", 0):
            raise RuntimeError("STEP writer does not support compact export")
    writer.SetColorMode(True)
    writer.SetNameMode(True)
    if not writer.Transfer(doc, STEPControl_AsIs):
        raise RuntimeError("STEP transfer failed")
    # Avoid a second full-size assembly on disk when publishing.
    if target.suffix == ".gz":
        buf = io.BytesIO()
        status = writer.WriteStream(buf)
        with gzip.GzipFile(str(target), "wb", compresslevel=6, mtime=0) as archive:
            archive.write(buf.getbuffer())
        length = buf.getbuffer().nbytes
        digest = hashlib.sha256(buf.getbuffer()).hexdigest()
    else:
        status = writer.Write(str(target))
        length = target.stat().st_size
        digest = hashlib.sha256(target.read_bytes()).hexdigest()
    if status != IFSelect_RetDone:
        raise RuntimeError(f"Cannot export {target}")
    report = {
        "instances": len(parts),
        "groups": len(roles),
        "definitions": len(labels),
        "vendor_instances": sum(k[0] == "vendor" for k, loc in made.values()),
        "vendor_definitions": sum(k[0] == "vendor" for k in labels),
        "expected_solids": sum(solids[k] for k, loc in made.values()),
        "invalid_definitions": issues,
        "bytes": length,
        "sha256": digest,
    }
    return report


def readback(target, report):
    reader = STEPControl_Reader()
    if target.suffix == ".gz":
        with gzip.open(target, "rb") as archive:
            buf = io.BytesIO(archive.read())
        if hashlib.sha256(buf.getbuffer()).hexdigest() != report["sha256"]:
            raise ValueError("Compressed STEP did not round-trip")
        status = reader.ReadStream(target.stem, buf)
        del buf
    else:
        status = reader.ReadFile(str(target))
    if status != IFSelect_RetDone or reader.TransferRoots() < 1:
        raise RuntimeError(f"Cannot read back {target}")
    model = reader.OneShape()
    report.update(roots=reader.NbRootsForTransfer(), solids=count(model))
    print(json.dumps(report), flush=True)
    # Narrow only those solids whose conservative box might enlarge the
    # measured assembly envelope. Avoid re-optimizing internal NURBS faces.
    rough = []
    it = TopExp_Explorer(model, TopAbs_SOLID)
    while it.More():
        obj = it.Current()
        box0 = Bnd_Box()
        BRepBndLib.Add_s(obj, box0, False)
        lim = box0.Get()
        rough.append((max(lim[i + 3] - lim[i] for i in range(3)), lim, obj))
        it.Next()
    envelope = [float("inf")] * 3 + [float("-inf")] * 3
    for _, lim, obj in sorted(rough, key=lambda e: -e[0]):
        if any(
            lim[k] < envelope[k] - 1e-5 or lim[k + 3] > envelope[k + 3] + 1e-5
            for k in range(3)
        ):
            tight = bounds(obj)
            for k in range(3):
                envelope[k] = min(envelope[k], tight[k])
                envelope[k + 3] = max(envelope[k + 3], tight[k + 3])
    report["bounds_mm"] = envelope
    if report["roots"] != 1 or report["solids"] != report["expected_solids"]:
        raise RuntimeError(f"Assembly read-back failed: {report}")
    return report


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("model", type=Path)
    p.add_argument("output", type=Path)
    p.add_argument("vendor", type=Path)
    args = p.parse_args()
    model = json.loads(args.model.read_text(encoding="utf-8-sig"))
    spec = json.loads(args.vendor.read_text(encoding="utf-8-sig"))
    report = write_step(model, args.output, spec)
    print(json.dumps(report), flush=True)
    print(json.dumps(readback(args.output, report)), flush=True)
    if report["invalid_definitions"]:
        raise SystemExit("Inspect invalid B-rep definitions before release.")


if __name__ == "__main__":
    main()
