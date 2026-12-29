"""Simplify only new parts in the six-robot viewer. Preserve the physics and STEP meshes."""

import gzip, json, sys
import numpy as np
from pathlib import Path

root = Path(sys.argv[1])
file = root / "src/play/onyx-match.bin"
d = json.loads(gzip.decompress(file.read_bytes()))
for k in sorted({row[3] for row in d["items"] if row[0].startswith("DR-")}):
    v, t = d["mesh"][k]
    if len(t) < 680:
        continue
    p = np.array(v, dtype=float).reshape(-1, 3)
    for res in [24, 18, 14, 12, 10, 8, 6]:
        grid = np.rint((p - p.min(0)) / np.maximum(np.ptp(p, axis=0), 1) * res)
        _, idx = np.unique(grid, axis=0, return_inverse=True)
        idx = idx.ravel()
        q = np.column_stack(
            [np.bincount(idx, weights=v) / np.bincount(idx) for v in p.T]
        )
        f = idx[np.array(t).reshape(-1, 3)]
        f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
        f = f[np.unique(np.sort(f, axis=1), axis=0, return_index=True)[1]]
        if len(f) < 370:
            break
    if len(f) < 4:
        continue
    size = np.ptp(q, axis=0)
    if min(size) < 1e-5:
        continue
    q = (q - q.min(0)) / size * np.ptp(p, axis=0) + p.min(0)
    d["mesh"][k] = [np.rint(q).astype(int).flatten().tolist(), f.flatten().tolist()]
print(sum(len(d["mesh"][r[3]][1]) // 3 for r in d["items"]))
file.write_bytes(
    gzip.compress(
        json.dumps(d, separators=(",", ":"), ensure_ascii=False).encode(), mtime=0
    )
)
