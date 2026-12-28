"""Create indexed interaction meshes and the match assembly from the supplied inch CAD."""

import numpy as np, json, gzip, collections
from pathlib import Path

base = Path(__file__).resolve().parents[2] / "dist/play/lightning"
m = json.load(gzip.open(base / "meta.bin"))
raw = b"".join(
    gzip.decompress((base / f"mesh{i}.bin").read_bytes()) for i in range(m["chunks"])
)
assert len(raw) == m["size"]
instances = collections.Counter(r[0] for r in m["items"])
lod = []
for idx, s in enumerate(m["shapes"]):
    p = np.frombuffer(raw, "<f4", s["v"] * 3, s["p"]).reshape(-1, 3)
    t = np.frombuffer(raw, "<u4", s["t"] * 3, s["i"]).reshape(-1, 3)
    dims = np.ptp(p, axis=0)
    low = p.min(axis=0)
    pitch = 0.24 if instances[idx] < 8 else 0.34
    span = np.maximum(1, np.round(dims / pitch))
    cell = np.rint((p - low) * span / np.maximum(dims, 1e-6)).astype(int)
    keys = (cell[:, 0] * 1024 + cell[:, 1]) * 1024 + cell[:, 2]
    _, first, lookup = np.unique(keys, return_index=True, return_inverse=True)
    tri = first[lookup.reshape(-1)[t]]
    # Skip collapsed faces. Preserve winding, the source coordinates and group boundaries.
    tri = tri[
        (tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 2] != tri[:, 0])
    ]
    tri = tri[np.unique(np.sort(tri, axis=1), axis=0, return_index=True)[1]]
    if len(tri) < 4 and len(t) < 1500:
        tri = t
    lod.append((p, tri))
with gzip.open(base / "fast.bin", "wb") as f:
    for p, t in lod:
        f.write(np.array([t.size], "<u4").tobytes() + t.astype("<u4").tobytes())
print("Review", sum(len(lod[i][1]) * n for i, n in instances.items()))
spins = m["mech"]["drive"]["spins"]
spin = {j: str(i) for i, r in enumerate(spins) for j in r["items"]}
groups = collections.defaultdict(list)
used = 0
for i, (s, k, g, label, mat) in enumerate(m["items"]):
    p, t = lod[s]
    if np.ptp(p, axis=0).max() < 0.65 or not len(t):
        continue
    axis = spin.get(i, "")
    parent = (
        g if g in ["arm", "stage", "carriage", "climber_arm", "intake"] else "frame"
    )
    a = np.reshape(mat, (3, 4))
    coords = p @ a[:, :3].T + a[:, 3]
    z, inds = np.unique(t, return_inverse=True)
    pts = np.rint(coords[z] * 500).astype(int)
    color = m["parts"][k]["c"]
    if g == "bumper" and color == "#14509f":
        color = "team"
    groups[parent, axis].append([color, pts.ravel().tolist(), inds.ravel().tolist()])
    used += 1
pack = []
for (parent, axis), data in groups.items():
    info = spins[int(axis)] if axis else None
    pack.append(
        [parent, None if not info else [info[k] for k in ["c", "n", "k", "q"]], data]
    )
with gzip.open(base / "match.bin", "wt") as f:
    json.dump(pack, f, separators=(",", ":"))
print("Match", used, len(pack), sum(len(t) // 3 for _, _, d in pack for _, p, t in d))
