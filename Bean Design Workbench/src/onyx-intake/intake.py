"""Import the 1678 Epsilon moving assembly. Input occurrence BReps are mm, Onyx axes inches."""

import cadquery as cq, json, math, numpy as np, re
from pathlib import Path

U = 25.4
data = json.load(open("data.json"))


def parts():
    for i in range(140, 249):
        if i != 248 and data[i][2][4] > -13.5:
            continue
        for j, f in enumerate(cq.Shape.importBrep(str(i) + ".brep").Solids()):
            if i == 248 and j in [0, 1, 3, 5, 6, 8, 16, 17, 22]:
                continue
            yield (i, j), f


x0 = -14.90
z0 = 8.0989
dx = x0 + 12.8132
axis = {"Tray": [x0, 0, z0], "Bridge2": [-14.9, 0, 9.72]}
rows = []


def put(key, name, s, mat, link, center=None):
    b = s.BoundingBox()
    if center is None:
        center = [
            (b.xmin + b.xmax) / 50.8,
            -(b.zmin + b.zmax) / 50.8,
            (b.ymin + b.ymax) / 50.8,
        ]
    x, y, z = center
    s = s.translate((-x * U, -z * U, y * U))
    assert len(s.Solids()) == 1, key
    cq.exporters.export(s.Solids()[0], key + ".step")
    v, t = s.tessellate(0.08, 0.25)
    v, ix = np.unique(
        np.rint(np.array([q.toTuple() for q in v]) * 1000 / U).astype(int),
        axis=0,
        return_inverse=True,
    )
    rows.append(
        [
            key,
            name,
            mat,
            [[link, y, x, z]],
            [v.flatten().tolist(), ix.flatten()[np.array(t)].flatten().tolist()],
        ]
    )


def block(x, z, y, w, h, l):
    return cq.Solid.makeBox(
        w * U, h * U, l * U, ((x - w / 2) * U, (z - h / 2) * U, (-y - l / 2) * U)
    )


def rod(x, z, y, r, l):
    return cq.Solid.makeCylinder(r * U, l * U, (x * U, z * U, (-y - l / 2) * U))


al = "6061-T6"
st = "Steel"
rub = "Black rubber"
for (i, j), f in parts():
    s = f.rotate((0, 0, 0), (1, 1, 1), -120).translate((dx * U, 0, 0))
    name = (
        re.sub("[^A-Za-z0-9 ._-]", " ", data[i][0][-1]).strip()
        if i != 248
        else "Citrus E0800 body " + str(j)
    )
    key = "E" + str(i) + "B" + str(j)
    mat = (
        st
        if "Bearing" in name
        else (
            rub
            if ("Belt" in name or i == 141 or i == 248 and j in [13, 15, 29, 10, 19])
            else al
        )
    )
    link = "Tray"
    if i == 248:
        if j in [4, 14, 21, 32]:
            s = s.cut(block(-10.4, 3, 0, 12.3, 7.75, 30))
            name = "Citrus cheek with Onyx bumper relief " + str(j)
        if j in [11, 25, 29, 30]:
            key, link, code = {
                11: ("SKIN", "Roll0", 15),
                25: ("MID", "Bridge1", 17),
                29: ("UPPER", "Roll1", 14),
                30: ("KICK", "Relay", 16),
            }[j]
            name = "1678 P-08" + str(code) + " full width roller"
            b = s.BoundingBox()
            axis[link] = [(b.xmin + b.xmax) / 50.8, 0, (b.ymin + b.ymax) / 50.8]
        if j in [9, 18]:
            link = "Roll0"
        if j in [23, 24]:
            link = "Roll1"
        if j in [26, 31]:
            link = "Bridge1"
        if j == 12:
            link = "Relay"
    if i in (167, 182):
        link = "Roll0"
    if i in (186, 194, 245):
        link = "Relay"
    put(key, name, s, mat, link)
    print(key, flush=True)
Path("base.json").write_text(json.dumps(rows))
Path("axes0.json").write_text(json.dumps(axis))
