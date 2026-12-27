"""Bound intake clearance to the entire outward carriage sweep, from packed CAD."""
import gzip
import json
import math
from pathlib import Path
import sys
import numpy as np

def rot(angles):
    matrix = np.eye(3)
    for i, t in enumerate(angles):
        b, c = (i + 1) % 3, (i + 2) % 3
        matrix[[b, c]] = np.array([[math.cos(t), -math.sin(t)],
                                    [math.sin(t), math.cos(t)]]) @ matrix[[b, c]]
    return matrix

def clearance(cad, angle):
    travel = np.array(cad['links']['Carriage']['axis'])
    # The stage travel axes are collinear. In this basis the carriage can
    # advance any distance in coordinate 0 without changing the other spans.
    assert all(np.allclose(cad['links'][k]['axis'], travel) for k in ('Mast1', 'Mast2'))
    lateral = np.array([0., 1., 0.])
    basis = np.array([travel, lateral, np.cross(travel, lateral)])
    assert np.allclose(basis @ basis.T, np.eye(3))
    center = np.array(cad['links']['Tray']['center'])
    tray, car = {}, {}
    for key, _, link, mesh, _, pos, euler, *_ in cad['items']:
        if link not in ('Tray', 'Roll0', 'Roll1', 'Relay', 'Bridge1', 'Carriage'):
            continue
        vertices = np.array(cad['mesh'][mesh][0]).reshape(-1, 3) * .001 @ rot(euler).T + pos
        if link != 'Carriage':
            vertices = (vertices - center) @ rot([0, -angle, 0]).T + center
        spans = vertices @ basis.T
        (car if link == 'Carriage' else tray)[key] = spans.min(0), spans.max(0)
    # The distance between the two containing boxes is a lower bound on
    # actual mesh separation. Sweep each carriage box up the positive axis.
    ahead = np.array([np.inf, 0., 0.])
    return min((np.linalg.norm(np.maximum(0., np.maximum(a - hi, lo - b - ahead))), m, k)
               for m, (lo, hi) in tray.items() for k, (a, b) in car.items())

if __name__ == '__main__':
    cad = json.loads(gzip.decompress((Path(sys.argv[1])/'src/crystal/onyx-r9.bin').read_bytes()))
    for u in sys.argv[2:] or [".075", ".12"]:
        d, a, b = clearance(cad, float(u))
        print(f'{u} rad: {d:.4f} in minimum projected clearance at {a} / {b}')
        assert d >= .2
