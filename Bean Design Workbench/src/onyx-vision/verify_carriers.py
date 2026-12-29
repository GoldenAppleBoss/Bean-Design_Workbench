"""Check the installed Onyx vision carrier joints and all 24 native STEP placements."""

import csv, gzip, re
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
import cadquery as cq
from OCP.BRepAdaptor import BRepAdaptor_Surface
import fcl

U = 25.4


def stream_mesh(path):
    # Read one pair of arrays at a time, skipping parsing every triangle.
    with gzip.open(path) as f:
        header = b'{"mesh":['
        assert f.read(len(header)) == header
        block = b""
        while True:
            end = block.find(b"]]")
            while end < 0:
                more = f.read(65536)
                assert more
                previous = len(block)
                block += more
                end = block.find(b"]]", max(previous - 1, 0))
            if end + 2 == len(block):
                block += f.read(65536)
            assert block.startswith(b"[[")
            yield block[2:end].split(b"],[")
            if block[end + 2 : end + 3] == b"]":
                return
            assert block[end + 2 : end + 3] == b","
            block = block[end + 3 :]


def rows_from_csv(path):
    with path.open(encoding="utf-8-sig") as f:
        rows = list(csv.reader(f))[1:]
    return {
        r[0]: (int(r[5]), np.array(r[6:9], float), np.array(r[9:12], float))
        for r in rows
        if r
    }


def collision_object(vertices, faces):
    mesh = fcl.BVHModel()
    mesh.beginModel(len(vertices), len(faces))
    mesh.addSubModel(vertices, faces)
    mesh.endModel()
    return fcl.CollisionObject(mesh)


def verify_axes(step, rows):
    # Check each occurrence emitted by the native STEP packer directly, independent
    # of its coordinate-conversion function. A05 uses the identity transform.
    seen = set()
    with gzip.open(step) as f:
        window = b""
        while True:
            raw = f.read(1 << 20)
            if not raw:
                break
            if len(raw) < 1 << 20:
                raw += b" " * 2000
            chunk = window + raw
            for m in re.finditer(
                rb"NEXT_ASSEMBLY_USAGE_OCCURRENCE\('(VIS-[^']+)'", chunk
            ):
                if m.start() < len(window) - 2000 or m.start() > len(chunk) - 2000:
                    continue
                k = m[1].decode()
                assert k not in seen, (k, "duplicate")
                seen.add(k)
                ix = chunk.rfind(b"\n#", 0, m.start())
                block = chunk[ix - 1200 : ix].splitlines()[-4:]
                vals = [
                    list(map(float, re.search(rb"'',\(([^)]+)\)", x)[1].split(b",")))
                    for x in block[:3]
                ]
                ax = re.match(rb"#(\d+) = AXIS2_PLACEMENT_3D", block[3])[1]
                use = chunk[m.start() : m.start() + 800]
                tr = re.search(
                    rb"ITEM_DEFINED_TRANSFORMATION\('','',#\d+,#(\d+)\)", use
                )[1]
                assert ax == tr
                _, p, r = rows[k]
                pos, z, x = vals
                frame = np.array([[0.0, 1.0, 0.0], [-1.0, 0.0, 0.0], [0.0, 0.0, 1.0]])
                assert np.allclose(
                    frame @ pos / U + [2.55, 0, 0], p, atol=1e-8, rtol=0
                ), k
                actual = frame @ np.column_stack([x, np.cross(z, x), z])
                assert np.allclose(
                    actual, Rotation.from_euler("xyz", r).as_matrix(), atol=1e-8, rtol=0
                ), k
            window = chunk[-4800:]
    assert seen == {k for k in rows if k.startswith("VIS-")} and len(seen) == 24
    return len(seen)


def check(repo):
    rows = rows_from_csv(repo / "src/crystal/r9-parts.csv")
    source = repo / "src/onyx-vision"
    sub = {}
    for k, (mesh, p, r) in rows.items():
        sub.setdefault(mesh, []).append((k, p, Rotation.from_euler("xyz", r)))
    wanted = {}
    n = 0
    for mid, (v, t) in enumerate(stream_mesh(repo / "src/crystal/onyx-r9.bin")):
        if mid not in sub:
            continue
        verts = np.fromstring(v, dtype=float, sep=",").reshape(-1, 3) * 0.001
        for k, p, r in sub[mid]:
            n += 1
            xyz = r.apply(verts) + p
            lower, upper = xyz.min(0), xyz.max(0)
            if not k.startswith("VIS-") and (
                np.any(upper < [16.25, -11.95, 12.25])
                or np.any(lower > [18.20, 11.95, 17.23])
            ):
                continue
            wanted[k] = xyz, np.fromstring(t, dtype=np.int32, sep=",").reshape(-1, 3)
    assert n == len(rows)
    report = dict(screenedBodies=n)
    for sign, side, carrier, cam, cap, brace, bolt, washer, guard in [
        (1, "L", "VIS-L01", "VIS-L00", "VIS-L02", "S0845", "B0081", "B0083", "VIS-L22"),
        (
            -1,
            "R",
            "VIS-R12",
            "VIS-R11",
            "VIS-R13",
            "S0610",
            "B0053",
            "B0055",
            "VIS-R23",
        ),
    ]:
        _, p, r = rows[carrier]
        assert np.allclose(p, [16.62, sign * 8.65, 15.45]) and np.allclose(r, 0)
        file = "carrier.step" if sign == 1 else "carrier-right.step"
        (q,) = cq.importers.importStep(str(source / file)).solids().vals()
        q = q.translate(tuple(p * U))
        assert q.isValid()
        bores = [face for face in q.Faces() if face.geomType() == "CYLINDER"]
        assert len(bores) == 8
        bore_mm = np.array(
            [
                BRepAdaptor_Surface(b.wrapped).Cylinder().Location().Coord()
                for b in bores
            ]
        )
        v, _ = q.tessellate(0.05, 0.25)
        control = np.array([x.toTuple() for x in v]) / U
        installed = wanted[carrier][0]
        for op in (np.min, np.max):
            assert np.max(abs(op(control, axis=0) - op(installed, axis=0))) < 0.0006

        def verts(k):
            return wanted[k][0]

        assert abs(verts(cam)[:, 0].min() - p[0]) < 0.001
        assert abs(verts(brace)[:, 0].min() - verts(carrier)[:, 0].max()) < 0.001
        assert abs(verts(brace)[:, 0].max() - rows[cap][1][0]) < 0.001
        head = verts(bolt)
        eye = verts(cap)[verts(cap)[:, 2] < 13]
        radii = lambda a: np.hypot(a[:, 0] - 17.46, a[:, 2] - 12.635)
        play = float(radii(eye).min() - radii(head).max())
        eye_start, eye_end = np.min(sign * eye[:, 1]), np.max(sign * eye[:, 1])
        assert 0.005 < play < 0.008
        assert (
            np.max(sign * verts(washer)[:, 1])
            < eye_start
            < eye_end
            < np.max(sign * head[:, 1])
        )
        screws = [
            k
            for k in rows
            if k.startswith("VIS-" + side) and k not in [carrier, cam, cap, guard]
        ]
        assert len(screws) == 8
        used = set()
        engagements = {}
        for k in screws:
            _, pp, rr = rows[k]
            assert np.allclose(rr, 0)
            d = np.linalg.norm(bore_mm[:, 1:] - pp[1:] * U, axis=1)
            j = int(d.argmin())
            assert d[j] < 1e-5 and j not in used, (k, d[j])
            used.add(j)
            face = bores[j].BoundingBox()
            tip = float(verts(k)[:, 0].min())
            depth = face.xmax / U - tip
            assert tip > face.xmin / U and (
                abs(depth - 0.22) < 0.001 or abs(depth - 0.14) < 0.001
            )
            engagements[k] = round(depth, 4)
        # FCL distance to the current packed body meshes, excluding only
        # contact with the intended brace, checked separately above.
        distances = {}
        for k in [carrier, cap]:
            obj = collision_object(*wanted[k])
            a, b = verts(k).min(0), verts(k).max(0)
            for neighbor, (w, tri) in wanted.items():
                if neighbor.startswith("VIS-") or neighbor == brace:
                    continue
                if np.any(w.min(0) > b + 0.11) or np.any(w.max(0) < a - 0.11):
                    continue
                d = fcl.distance(
                    obj,
                    collision_object(w, tri),
                    fcl.DistanceRequest(),
                    fcl.DistanceResult(),
                )
                assert d > 0, (k, neighbor, d)
                distances[k + " to " + neighbor] = round(float(d), 6)
        report[side] = dict(
            brace=brace,
            carrier=carrier,
            cap=cap,
            eyeScrew=bolt,
            eyePlayIn=round(play, 6),
            clampDepthIn=round(float(eye_end - eye_start), 6),
            threadEnvelopeDepthIn=engagements,
            closestOtherIn=min(distances.values()),
            checkedDistancesIn=distances,
        )
    report["verifiedNativePoses"] = verify_axes(
        repo / "dist/step/Onyx-27.delta.bin", rows
    )
    return report


if __name__ == "__main__":
    import json

    print(json.dumps(check(Path.cwd()), indent=2))
