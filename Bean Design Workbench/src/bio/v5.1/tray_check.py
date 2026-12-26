"""Stowed tray withdrawal and straight tool corridors, nominal CAD in mm.

Run after build.py. Support the chassis with the floor and bumpers clear.
Disconnect wiring and remove all tray fasteners before lowering. Keep
sleeves in their rails. No allowance for tolerances, cables or hands.
"""
from functools import lru_cache
import fcl
import numpy as np
from state import items, mesh, state, contact_mesh

poses = state((0, 0, 0))
def bounds(i, m):
    v = mesh[i[3]][0] @ m[:3, :3].T + m[:3, 3]
    return v.min(0), v.max(0)

lo, hi = np.array([bounds(i, m) for i, m in zip(items, poses)]).transpose(1, 0, 2)
@lru_cache(None)
def solid(k):
    v, f = mesh[k]
    g = fcl.BVHModel()
    g.beginModel(len(f), len(v))
    g.addSubModel(v, f)
    g.endModel()
    return g

@lru_cache(None)
def part(j, dz=0):
    m = poses[j].copy()
    m[2, 3] -= dz
    return contact_mesh(fcl, items[j], m, solid(items[j][3]))

def collide(a, b):
    return fcl.collide(a, b, fcl.CollisionRequest(), fcl.CollisionResult())

def nearby(a, b, mask):
    # Coplanar sliding against the inner walls is an intended contact.
    return np.flatnonzero(mask & (hi > a + 1e-7).all(1) & (lo < b - 1e-7).all(1))

pan = "Cross pan • integral bent flanges"
tray = np.array([i[2] == 3 or i[1] == pan for i in items])
stays = np.array([i[2] != 1 or i[1] in ("Drilled 2 × 1 rail", "Rail crush tube") for i in items]) & ~tray
assert sum(i[1] == pan for i in items) == 1 and tray.sum() > 1
for j in np.flatnonzero(tray):
    for k in nearby(lo[j] - [0, 0, 125], hi[j], stays):
        for dz in range(126):
            if collide(part(j, dz), part(k)):
                raise AssertionError(("drop", items[j][:2], items[k][:2], dz))
print(f"Final tray top Z {hi[tray, 2].max()-125:.2f} mm. Retained bottom Z {lo[stays, 2].min():.2f} mm.")
print(f"Tray and electrical, {sum(tray)} parts against {sum(stays)} retained. No crossing in 126 samples, Z 0 to -125 mm.")

def check_tool(j, a, b, diameter, mask):
    # a and b are signed radial distances along the wall normal
    p = poses[j][:3, 3].copy()
    axis = np.argmax(abs(p[:2]))
    p[axis] = np.sign(p[axis]) * (a + b) / 2
    half = np.full(3, diameter / 2)
    half[axis] = (b - a) / 2
    tool = fcl.CollisionObject(fcl.Cylinder(diameter / 2, b - a), fcl.Transform(poses[j][:3, :3], p))
    for k in nearby(p - half, p + half, mask):
        if j != k and collide(tool, part(k)):
            raise AssertionError(("tool", items[j][:2], p, items[k][:2]))

def nut_holder(j):
    # A slim open-end holder enters from the nearest open end, center nut
    # first. Sleeves, hopper anchors and modules are fitted afterwards.
    p = poses[j][:3, 3].copy()
    r = np.argmax(abs(p[:2]))
    u = 1 - r
    p[r] = np.sign(p[r]) * 335.0
    end = 255 if p[u] >= 0 else -255
    half = np.array([2., 2., 7.5])
    half[u] = abs(end - p[u]) / 2 + 7.5
    p[u] = (end + p[u]) / 2
    holder = fcl.CollisionObject(fcl.Box(*(2 * half)), fcl.Transform(np.eye(3), p))
    for k in nearby(p - half, p + half, rails | tray):
        if collide(holder, part(k)):
            raise AssertionError(("holder", items[j][:2], items[k][:2]))

rails = np.array([i[1] == "Drilled 2 × 1 rail" for i in items])
nuts = np.array([i[1] == "Frame thin lock nut" for i in items])
bare = np.array([i[1] not in ("Energy absorber", "Bumper cover", "Upper welt", "Lower welt")
                 and "numeral" not in i[1] for i in items])
# Exclude only the nut inside the simulated socket, plus its mating bolt.
assert rails.sum() == 4
counts = [0] * 4
for j, i in enumerate(items):
    if i[1] == "Permanent deck clamp":
        nut_holder(j)
        check_tool(j, 290, 323.06, 4.6, bare)
        counts[0] += 1
    if i[1] == "Backer captive through bolt":
        p = poses[j][:3, 3] - 49.2653 * poses[j][:3, 2]
        target = nuts & (np.linalg.norm(poses[:, :3, 3] - p, axis=1) < .01)
        assert target.sum() == 1
        check_tool(j, 296, 327.80, 14., bare & ~target)
        check_tool(j, 374.71, 450, 4.6, bare)
        counts[1] += 1
    if i[1] == "Corner splice SHCS":
        check_tool(j, 375.64, 450, 4.6, bare)
        counts[2] += 1
    if i[1] == "Hopper rail anchor":
        check_tool(j, 337.34, 400, 4.6, stays | tray)
        counts[3] += 1
assert counts == [12, 16, 16, 8], counts
print("Ø4.6 mm key paths clear at 12 clamps, 16 backer bolts, 16 splice screws and 8 hopper screws.")
print("12 open-rail 4 × 15 mm holder paths and 16 inside Ø14 mm socket approaches clear.")
