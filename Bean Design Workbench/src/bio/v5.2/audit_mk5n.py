"""Verify all four MK5n placements and sweep the caster assemblies in the built robot.

Run after build.py in the design directory. Uses the model's millimetre meshes,
not bounding spheres. The 1-degree sweep checks external running clearances;
bearing fits, thread engagement and rotor motion inside the SDS shell are not
assessed. The two rear assemblies are rigid half-turns of their opposing fronts.
"""

from pathlib import Path
import json
import pickle

import fcl
import numpy as np
from scipy.spatial.transform import Rotation

items, mesh, _, axes = pickle.load(Path("data.pkl").open("rb"))
origin = json.loads(Path("provenance.json").read_text())["origin"]


def shape(item):
    v, f = mesh[item[3]]
    model = fcl.BVHModel()
    model.beginModel(len(v), len(f))
    model.addSubModel(v, f)
    model.endModel()
    return model


def placed(model, pose):
    return fcl.CollisionObject(model, fcl.Transform(pose[:3, :3], pose[:3, 3]))


def distance(a, b):
    return float(fcl.distance(a, b, fcl.DistanceRequest(), fcl.DistanceResult()))


def yaw(angle, p):
    mat = np.eye(4)
    mat[:3, :3] = Rotation.from_euler("z", angle, degrees=True).as_matrix()
    mat[:3, 3] = p - mat[:3, :3] @ p
    return mat


rails = [i for i in items if i[1] == "Drilled 2 × 1 rail"]
assert len(rails) == 4
measurements = {}
front = {}
for u, v in [(1, 1), (1, -1), (-1, -1), (-1, 1)]:
    label = ("Front" if u == 1 else "Rear") + (" L" if v == 1 else " R")
    code = "MK5n" + ("A" if u == v else "B")
    group = {
        origin[i[0]][0]: i for i in items if i[2] == 2 and i[1].startswith(label + " ")
    }
    assert set(group) == {code, code + "F", code + "W", "0940H", "0941"}, label
    center = np.array([u * 288.925, v * 288.925, 50.8])
    axle, axis, drive, _ = axes[group[code + "W"][7]]
    assert axis == "y" and drive == "wheel" and np.allclose(center, axle)
    assert all(
        np.allclose(group[key][8], group[code][8]) for key in (code + "W", code + "F")
    )
    datum = group[code][8] @ np.array([-66.675, 50.8, 66.675 * u * v, 1])
    assert np.allclose(datum[:3], center)
    if u == -1:
        for k, item in group.items():
            assert np.allclose(yaw(180, np.zeros(3)) @ front[code][k][8], item[8]), (
                label,
                k,
            )
        continue
    front[code] = group
    targets = {}
    for name, k in [("gearcase", code), ("drive", "0940H"), ("steer", "0941")]:
        targets[name] = placed(shape(group[k]), group[k][8])
    nearby = [i for i in rails if np.linalg.norm(i[8][:2, 3] - center[:2]) < 350]
    assert len(nearby) == 2
    for i in nearby:
        side = "end" if abs(i[8][0, 3]) > 100 else "side"
        targets[side] = placed(shape(i), i[8])
    tray = next(i for i in items if i[1].startswith("Flat bellypan"))
    targets["pan"] = placed(shape(tray), tray[8])
    d = {"motor pair": distance(targets["drive"], targets["steer"])}
    for name in ("drive", "steer"):
        d[name + " to rail"] = min(
            distance(targets[name], targets[side]) for side in ("side", "end")
        )
        d[name + " to pan"] = distance(targets[name], targets["pan"])
    d["gearcase to pan"] = distance(targets["gearcase"], targets["pan"])
    for part, key in [("wheel", code + "W"), ("fork", code + "F")]:
        moving = shape(group[key])
        for angle in range(360):
            obj = placed(moving, yaw(angle, center) @ group[key][8])
            for name, target in targets.items():
                if part == "fork" and name == "gearcase":
                    continue  # concentric bearing
                tag = part + " to " + name
                d[tag] = min(d.get(tag, float("inf")), distance(obj, target))
    assert min(d.values()) > 0, (label, d)
    measurements[code] = {tag: round(clearance, 4) for tag, clearance in d.items()}
    print(code, measurements[code], flush=True)
print("All four corner placements passed. Distances are mesh minima in mm.")
