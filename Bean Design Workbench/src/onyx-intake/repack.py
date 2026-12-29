"""Regenerate Onyx's four carriage solids, the STEP delta, and home-frame meshes.

From an empty scratch directory run
    python path/to/repack.py "path/to/Bean Design Workbench"
Tested with Python 3.12, CadQuery 2.7.0 and cadquery-ocp 7.8.1.1.
Read the original delta from Git to avoid applying the reliefs twice. No branches
or checkouts are needed. Output remains in the current directory.

After copying Onyx-27.* into dist/step, use the new meshes for the inspector,
update meta.sha with the SHA-256 of src/crystal/onyx-r9.bin and run
    node src/onyx-vision/verify.mjs --seal
from the Workbench to verify all references and hash the reconstructed STEP.
"""

import csv
import gzip
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import sys

import cadquery as cq

BASE = "5726ebfd82650ba7b5bd21826eacf555f552f0f2"
SOURCE_HASH = "db7c81e418c5f1bc5a2d88a563ffed9563bee78a65fb5a9c5b53f6700eacc12b"
NAMES = ("V21-MOUNT", "V21-RETURN", "V21-BRIDGE-1", "V21-BRIDGE1")
MM = 25.4
# The full travel vector is parallel to z = 0.65 x + constant (home inches).
LIMIT = 22.62859


def source(repo, filename):
    return subprocess.check_output(
        ["git", "-C", str(repo), "show", f"{BASE}:./dist/step/{filename}"]
    )


def get_block(raw, name):
    """Find this occurrence's contiguous body, before the product records."""

    def start(n):
        return raw.index(b"\n#%d =" % n) + 1

    i = raw.index(b"NEXT_ASSEMBLY_USAGE_OCCURRENCE('" + name.encode() + b"'")
    usage = raw[i : i + 500]
    pd = int(re.search(rb",#\d+,#(\d+),", usage)[1])
    rep = pd - 3
    b = start(rep)
    root = int(
        re.match(
            rb"#\d+ = ADVANCED_BREP_SHAPE_REPRESENTATION\('',\(#11,#(\d+)\)",
            raw[b : b + 170],
        )[1]
    )
    a = start(root)
    product = raw[b : start(pd + 4)]
    assert b"PRODUCT_RELATED_PRODUCT_CATEGORY" in product and name.encode() in product
    assert raw[a:b].count(b"MANIFOLD_SOLID_BREP") == 1
    return root, rep, a, b, product


def import_part(name, header, block, product):
    path = Path(name + ".step")
    path.write_bytes(header + block + product + b"ENDSEC;\nEND-ISO-10303-21;\n")
    shapes = cq.importers.importStep(str(path)).solids().vals()
    assert len(shapes) == 1 and shapes[0].isValid(), name
    return shapes[0]


def cut_part(name, part, placement):
    x, y, z, rx, ry, rz = placement
    if name == "V21-RETURN":
        assert rx == ry == rz == 0
        # Cut a quarter-inch plate from the existing -X datum towards +X.
        # Keep the web end flush and close the half-thousandth bulkhead gap.
        box = part.BoundingBox()
        part = cq.Solid.makeBox(
            0.250 * MM,
            (7.1975 - 5.655) * MM,
            box.zlen,
            (box.xmin, (5.655 - y) * MM, box.zmin),
        )
        # Trim the top at a constant world Z for a straight stock edge.
        tool = cq.Solid.makeBox(2000, 2000, 1000, (-1000, -1000, (16.315 - z) * MM))
    else:
        assert x == z == ry == rz == 0 and rx == math.pi / 2
        if name == "V21-BRIDGE1":
            # Continue the web to x=-9.712 over z=14.96..16.54 for a full
            # 1/4-inch-wide joint on the reaction flange after trimming.
            land = cq.Solid.makeBox(
                0.2 * MM, 1.58 * MM, 0.125 * MM, (-9.712 * MM, 14.96 * MM, -0.0625 * MM)
            )
            part = part.fuse(land).clean()
        # In these three local coordinate systems +Y maps to chassis +Z.
        tool = (
            cq.Workplane("XY", origin=(0, 0, -200))
            .polyline(
                [
                    (-1000, LIMIT * MM - 650),
                    (1000, LIMIT * MM + 650),
                    (1000, 1500),
                    (-1000, 1500),
                ]
            )
            .close()
            .extrude(400)
            .val()
        )
    result = part.cut(tool)
    assert result.isValid() and len(result.Solids()) == 1
    result = result.Solids()[0]
    assert result.Volume() < part.Volume()
    return result


def remap_body(part, name, root, rep, meta):
    """Retain the BREP root and every assembly/placement ID.

    Collect only geometry reachable from the new body. Reuse the old range of
    private entities and assign any overflow above the original highest ID.
    """
    file = Path(name + "-cut.step")
    cq.exporters.export(part, str(file))
    entities = {
        int(n): e for n, e in re.findall(rb"#(\d+)\s*=\s*([^;]+);", file.read_bytes())
    }
    (body,) = [n for n, e in entities.items() if e.startswith(b"MANIFOLD_SOLID_BREP")]
    keys = {body}
    todo = [body]
    while todo:
        k = todo.pop()
        new = set(map(int, re.findall(rb"#(\d+)", entities[k]))) - keys
        todo.extend(new)
        keys.update(new)
    number = {}
    for i, n in enumerate([body] + sorted(keys - {body})):
        if root + i < rep:
            number[n] = root + i
        else:
            meta["highestEntity"] += 1
            number[n] = meta["highestEntity"]

    def remap(m):
        return b"#%d" % number[int(m[1])]

    return b"".join(
        b"#%d = " % number[k] + re.sub(rb"#(\d+)", remap, entities[k]) + b";\n"
        for k in number
    )


def home_geometry(final, placement):
    x, y, z, rx, _, _ = placement
    world = final.rotate((0, 0, 0), (1, 0, 0), 90) if rx else final
    solid = world.translate((x * MM, y * MM, z * MM))
    vs, fs = final.tessellate(0.03, 0.1)

    def home(v):
        a, b, c = (r / MM for r in v.toTuple())
        return [x + a, y - c, z + b] if rx else [x + a, y + b, z + c]

    vertices = list(map(home, vs))
    assert max(v[2] - 0.65 * v[0] for v in vertices) <= LIMIT + 0.0001
    return solid, dict(vertices=vertices, triangles=fs)


def check_joints(solids):
    flange = solids["V21-RETURN"]
    box = flange.BoundingBox()
    assert abs(box.xlen / MM - 0.250) < 1e-6
    assert abs(box.xmin / MM + 9.71044894711) < 1e-6
    for name, expected in [
        ("V21-MOUNT", 0.36250222159),
        ("V21-BRIDGE1", 0.33965596968),
    ]:
        neighbor = solids[name]
        gap = neighbor.distance(flange) / MM
        overlap = neighbor.intersect(flange).Volume() / MM**3
        area = (
            sum(a.intersect(b).Area() for a in flange.Faces() for b in neighbor.Faces())
            / MM**2
        )
        print(name, "to flange (gap, volume, area)", gap, overlap, area)
        assert gap < 1e-6 and overlap < 1e-7 and abs(area - expected) < 1e-6


def main(repo):
    packed = source(repo, "Onyx-27.delta.bin")
    if hashlib.sha256(packed).hexdigest() != SOURCE_HASH:
        raise ValueError("Expected the original Onyx carriage STEP delta")
    meta = json.loads(source(repo, "Onyx-27.json"))
    raw = gzip.decompress(packed)
    del packed
    header = raw[: meta["prefix"]]
    with (repo / "src/crystal/r9-parts.csv").open(encoding="utf-8") as f:
        placements = {
            row[0]: tuple(float(x) for x in row[6:12])
            for row in csv.reader(f)
            if row[0] in NAMES
        }
    meshes, edits, solids = {}, [], {}
    for name in NAMES:
        root, rep, a, b, product = get_block(raw, name)
        part = import_part(name + "-original", header, raw[a:b], product)
        result = cut_part(name, part, placements[name])
        block = remap_body(result, name, root, rep, meta)
        final = import_part(name + "-new", header, block, product)
        assert abs(result.Volume() - final.Volume()) < 1e-4
        print(name, "volume change (in^3)", (final.Volume() - part.Volume()) / MM**3)
        edits.append((a, b, block))
        solids[name], meshes[name] = home_geometry(final, placements[name])

        if name == "V21-BRIDGE1":
            # Exact web section up to the weld land, including the +Y bores.
            core = cut_part("V21-BRIDGE-1", part, placements[name])
            assert core.cut(final).Volume() < 1.0e-6
            _, section = home_geometry(core, placements[name])
            Path("web-section.json").write_text(json.dumps(section))
        if name == "V21-BRIDGE1":
            # Exact web section up to the weld land, including the +Y bores.
            core = cut_part("V21-BRIDGE-1", part, placements[name])
            assert core.cut(final).Volume() < 1.0e-6
            _, section = home_geometry(core, placements[name])
            Path("web-section.json").write_text(json.dumps(section))
    check_joints(solids)
    Path("meshes.json").write_text(json.dumps(meshes, separators=(",", ":")))
    # Recompress in order without keeping a second full delta in memory.
    destination = Path("Onyx-27.delta.bin")
    with destination.open("wb") as stream:
        with gzip.GzipFile(
            filename="", mode="wb", fileobj=stream, compresslevel=9, mtime=0
        ) as out:
            start = 0
            for a, b, block in sorted(edits):
                assert a >= start
                out.write(memoryview(raw)[start:a])
                out.write(block)
                start = b
            out.write(memoryview(raw)[start:])
            meta["length"] += out.tell() - len(raw)
    del raw
    meta["compressed"] = destination.stat().st_size
    meta["sha"] = hashlib.sha256(
        (repo / "src/crystal/onyx-r9.bin").read_bytes()
    ).hexdigest()
    meta["stepHash"] = None  # computed by verify.mjs over all 3,467 occurrences
    Path("Onyx-27.json").write_text(json.dumps(meta, separators=(",", ":")))
    print(
        "Check and seal with node src/onyx-vision/verify.mjs --seal before publishing."
    )


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
