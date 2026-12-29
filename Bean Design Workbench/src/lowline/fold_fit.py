"""Check fixed gearbox against the surrounding CAD using native installed solids.
Run with model.json and private vendor.json. Deliberately mated seats touch.
"""

from pathlib import Path
import json, sys
from itertools import combinations
from export import definitions, bounds, Bnd_Box, BRepBndLib
from OCP.BRepAlgoAPI import BRepAlgoAPI_Common
from OCP.BRepGProp import BRepGProp
from OCP.GProp import GProp_GProps
from OCP.BRepCheck import BRepCheck_Analyzer

m, spec = [json.loads(Path(p).read_text(encoding="utf-8-sig")) for p in sys.argv[1:3]]


def under_test(i):
    return i.startswith("fold") or i in [
        "i188",
        "i198",
        "i199",
        "pivot-adapter-L",
        "Hinge-L-return",
    ]


def near(o):
    return under_test(o["id"]) or all(
        o["center"][i] + o["size"][i] / 2 + 25 > l * 25.4
        and o["center"][i] - o["size"][i] / 2 - 25 < h * 25.4
        for i, (l, h) in enumerate([(2, 7), (2.7, 12.7), (4.45, 13.35)])
    )


parts = [p for p in m["parts"] if near(p)]
print(len(parts), "instances in broad phase", flush=True)
loc, geo = definitions(parts, spec)
shapes = {i: geo[key].Moved(tr) for i, (key, tr) in loc.items()}


def box(s):
    q = Bnd_Box()
    BRepBndLib.Add_s(s, q, False)
    return q.Get()


boxes = {i: box(s) for i, s in shapes.items()}
issues = []
checked = 0
for a, b in combinations(sorted(shapes, key=lambda i: (not under_test(i), i)), 2):
    if not under_test(a):
        continue
    if a.startswith("fold-PX-") and (b.startswith("fold-PX-") or b == "fold"):
        continue
    if a == "fold" and b.startswith("fold-PX-"):
        continue
    l, h = boxes[a], boxes[b]
    if min(min(l[i + 3], h[i + 3]) - max(l[i], h[i]) for i in range(3)) < 0.0001:
        continue
    op = BRepAlgoAPI_Common(shapes[a], shapes[b])
    if not op.IsDone():
        raise RuntimeError((a, b))
    checked += 1
    prop = GProp_GProps()
    BRepGProp.VolumeProperties_s(op.Shape(), prop)
    if abs(prop.Mass()) > 1e-4:
        row = (a, b, round(prop.Mass(), 5))
        issues.append(row)
        print(row, flush=True)
print(json.dumps(dict(checked=checked, collisions_mm3=issues)), flush=True)
if issues:
    sys.exit(1)
