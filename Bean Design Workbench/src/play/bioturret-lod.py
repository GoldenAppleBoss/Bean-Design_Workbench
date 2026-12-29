"""Rebuild the two BioTurret Playground variants from their shared Inspector mesh.

Run with Python 3.10+ and NumPy from any directory. No STEP imports, CAD
edits or live vendor assets. The match file is a drawing LOD only. Every
vertex remains a quantized source vertex in its original local coordinates.
"""
from pathlib import Path
import argparse
import gzip
import hashlib
import json
import struct

import numpy as np


PLAY = Path(__file__).resolve().parents[2] / 'dist' / 'play'
INPUT = PLAY / 'bioturret-r2.bin'
OUTPUT = PLAY / 'bioturret-r2-match.bin'
ROTATING = {'drive', 'lower', 'driveYaw', 'lowerDrive'}


def read(path):
    raw = gzip.decompress(path.read_bytes())
    magic, length, size = struct.unpack_from('<4sII', raw)
    base = 12 + ((length + 3) & ~3)
    assert magic == b'BTR2' and base + size == len(raw)
    header = json.loads(raw[12:12 + length])
    assert len({row[0] for row in header['items']}) == len(header['items'])
    return header, memoryview(raw)[base:]


def unpack(data, row):
    offset, n, count, width, q = row
    assert n and count and count % 3 == 0 and width in (2, 4) and q >= 1
    xyz = np.frombuffer(data, '<i2', n * 3, offset).reshape(-1, 3)
    start = offset + ((n * 6 + 3) & ~3)
    faces = np.frombuffer(data, '<u' + str(width), count, start).reshape(-1, 3)
    assert faces.max() < n
    return xyz, faces


def limits(v):
    return np.array([v.min(0), v.max(0)])


def clean(v, f):
    """Remove degeneracies and duplicate triangles after a batch of collapses."""
    a, b, c = f.T
    f = f[(a != b) & (a != c) & (b != c)]
    a, b, c = np.sort(f, axis=1).astype(np.int64).T
    _, ids = np.unique((a * len(v) + b) * len(v) + c, return_index=True)
    f = f[ids]
    a, b, c = v[f].transpose(1, 0, 2)
    return f[np.any(np.cross(b - a, c - a), axis=1)]


def compact(v, f):
    used, remap = np.unique(f.ravel(), return_inverse=True)
    return v[used], remap.reshape(-1, 3)


def volume6(v, f):
    a, b, c = v[f].transpose(1, 0, 2)
    return np.einsum('ij,ij', np.cross(b, c), a)


def reduce_surface(original, source, q):
    """Vertex clustering, then area-weighted quadric edge contractions.

    Cluster very dense interiors first. Subsequent merges are along actual
    edges, never between occurrences. Pin the six support points. Preserve
    the last valid mesh if further contractions would lose an extremum.
    """
    bounds = limits(original)
    span = (bounds[1].astype(float) - bounds[0]) / q
    _, mid, long = sorted(span)
    budget = min(900, int(18 + mid + .25 * long + min(150, .54 * mid + .31 * long)))
    if len(source) <= max(100, budget):
        return original, source
    v = original.astype(float)
    reference = volume6(v, source)
    pins = np.unique(np.r_[v.argmin(0), v.argmax(0)])
    step = np.minimum(np.maximum(span / 65, .12), 1.25) if len(source) > 5000 else np.zeros(3)
    cell = np.rint(v / np.maximum(1, step * q)).astype(np.int64)
    keys = (cell[:, 0] * 65536 + cell[:, 1]) * 65536 + cell[:, 2]
    # Retain exact support points, including the ends of long skinny shafts.
    order = np.r_[pins, np.arange(len(v))]
    _, first, inverse = np.unique(keys[order], return_index=True, return_inverse=True)
    v = v[order[first]]
    f = clean(v, inverse[len(pins):][source])
    v, f = compact(v, f)
    if len(f) < 4 or not np.array_equal(limits(v), bounds):
        return original, source

    a, b, c = v[f].transpose(1, 0, 2)
    normals = np.cross(b - a, c - a)
    weight = np.linalg.norm(normals, axis=1)
    planes = np.column_stack((normals, -np.einsum('ij,ij->i', a, normals)))
    quadrics = planes[:, :, None] * planes[:, None, :] / weight[:, None, None]
    Q = np.zeros((len(v), 4, 4))
    for corner in f.T:
        np.add.at(Q, corner, quadrics)
    pos = np.column_stack((v, np.ones(len(v))))
    pinned = np.zeros(len(v), dtype=bool)
    pinned[np.r_[v.argmin(0), v.argmax(0)]] = True
    while len(f) > budget:
        x, y, z = f.T
        i, j = np.r_[x, y, z], np.r_[y, z, x]
        i, j = np.divmod(np.unique(np.minimum(i, j) * len(v) + np.maximum(i, j)), len(v))

        def cost(a, b):
            e = np.einsum('ni,nij,nj->n', pos[a], Q[b], pos[a])
            e[pinned[b]] = np.inf
            return e

        keep_i, keep_j = cost(i, j), cost(j, i)
        error = np.minimum(keep_i, keep_j)
        # Prefer short edges for coplanar ties.
        penalty = np.sum((v[i] - v[j]) ** 2, axis=1) * (.23 * q) ** 2
        order = np.argsort(error + penalty, kind='stable')
        order = order[np.isfinite(error[order])]
        # No vertex participates in two moves in the same pass.
        rank = np.full(len(v), len(i))
        np.minimum.at(rank, i[order], np.arange(len(order)))
        np.minimum.at(rank, j[order], np.arange(len(order)))
        chosen = order[rank[i[order]] == rank[j[order]]][:max(1, (len(f) - budget) // 2)]
        if not len(chosen):
            break
        swap = keep_i[chosen] > keep_j[chosen]
        keep = np.where(swap, j[chosen], i[chosen])
        drop = np.where(swap, i[chosen], j[chosen])
        remap = np.arange(len(v))
        remap[drop] = keep
        trial = clean(v, remap[f])
        if len(trial) < 4 or len(trial) >= len(f) or not np.array_equal(limits(v[np.unique(trial)]), bounds):
            break
        # Reject an inverted or severely hollowed-out final shell. This is
        # a display safeguard. Only the installed ledger determines mass.
        if len(trial) < 4 * budget and reference and not .45 < volume6(v, trial) / reference < 1.6:
            break
        Q[keep] += Q[drop]
        f = trial
    return compact(v.astype('<i2'), f)


def totals(h):
    out = {}
    for key, skip in [('yaw', {'lock'}), ('fixed', ROTATING)]:
        rows = [r for r in h['items'] if r[3] not in skip]
        counts = [h['bank'][r[-2]][2] // 3 for r in rows]
        out[key] = dict(parts=len(rows), triangles=sum(counts), largest=max(counts))
    return out


def build(source, dest):
    assert source.resolve() != dest.resolve()
    h, raw = read(source)
    assert h['stage'] == 'inspection'
    bank, data = [], bytearray()
    for off, n, count, width, q in h['bank']:
        v, f = unpack(raw, (off, n, count, width, q))
        xyz, faces = reduce_surface(v, f, q)
        assert np.array_equal(limits(xyz), limits(v))
        width = 2 if len(xyz) < 65536 else 4
        bank.append([len(data), len(xyz), int(faces.size), width, q])
        for a in (xyz.astype('<i2'), faces.astype('<u' + str(width))):
            data.extend(a.tobytes())
            data.extend(bytes(-len(data) % 4))
    header = dict(h, stage='match', bank=bank)
    text = json.dumps(header, ensure_ascii=False, separators=(',', ':')).encode()
    buffer = struct.pack('<4sII', b'BTR2', len(text), len(data)) + text + bytes(-len(text) % 4) + data
    blob = gzip.compress(buffer, compresslevel=6, mtime=0)
    dest.write_bytes(blob)
    # Re-read the released bytes and check identities, dimensions and transforms.
    new, payload = read(dest)
    assert new == header
    assert new['items'] == h['items'] and new['motion'] == h['motion']
    for original, packed in zip(h['bank'], bank, strict=True):
        v, f = unpack(raw, original)
        xyz, tris = unpack(payload, packed)
        assert original[-1] == packed[-1] and np.array_equal(limits(v), limits(xyz))
        assert len(tris) <= len(f)
    print(json.dumps(dict(inspection=totals(h), match=totals(new), geometries=len(bank),
                          bytes=len(blob), sha256=hashlib.sha256(blob).hexdigest()), indent=2))


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--input', type=Path, default=INPUT)
    args.add_argument('--output', type=Path, default=OUTPUT)
    config = args.parse_args()
    build(config.input, config.output)
