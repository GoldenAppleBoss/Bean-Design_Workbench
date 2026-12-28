"""Produce the interactive render mesh directly from the STEP. Requires CadQuery."""

import json, sys, gzip, hashlib
from pathlib import Path
import cadquery as cq

base = Path(__file__).resolve().parents[2]
dst = base / "dist" / "play"
file = dst / "BioBean-v1.step"
rig = json.loads((base / "src/bio/joints.json").read_text())
assert hashlib.sha256(file.read_bytes()).hexdigest() == rig["sha256"]
solids = cq.importers.importStep(str(file)).solids().vals()
assert len(set(row[0] for row in rig["parts"])) == len(rig["parts"])
assert len(solids) == len(rig["parts"]) == 1183
out = {"source": rig["sha256"], "parts": [], "transforms": rig["transforms"]}
count = 0
for s, (part, joint, color) in zip(solids, rig["parts"]):
    v, t = s.tessellate(0.85, 0.68)
    count += len(t)
    out["parts"].append(
        [
            joint,
            color,
            [round(n * 10) for a in v for n in a.toTuple()],
            [q for row in t for q in row],
        ]
    )
(dst / "biobean.bin").write_bytes(
    gzip.compress(json.dumps(out, separators=(",", ":")).encode(), mtime=0)
)
print("STEP loaded", len(solids), "solids", count, "triangles")
