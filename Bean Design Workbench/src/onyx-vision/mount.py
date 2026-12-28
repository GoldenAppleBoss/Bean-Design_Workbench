"""Make the fixed v27 optical assembly from the supplier files in the input directory."""

import cadquery as cq, sys, hashlib, json, itertools
from pathlib import Path

U = 25.4


def vendor(name, digest):
    p = Path(sys.argv[1]) / name
    assert hashlib.sha256(p.read_bytes()).hexdigest() == digest
    return cq.importers.importStep(str(p)).val().Solids()[0]


camera = (
    vendor(
        "LIMELIGHT4CAD_STEP.stp",
        "f155db27b1b1142447b032aad9f6494c14417bd08d463c87d67db1cf4783d41b",
    )
    .translate((-83.52756, 8.05, -21.2))
    .rotate((0, 0, 0), (0, 0, 1), -90)
)


def bolt(k, h):
    return (
        vendor("WCP-" + k + ".step", h)
        .translate((0, 0, 2.5654))
        .rotate((0, 0, 0), (0, 1, 0), 90)
    )


short = bolt("0255", "b16dd1a87473578e03d82d37cefd21534a1e58ea9f6913425ac7e747e2ac5926")
long = bolt("0257", "59938ed6d3250112ea309b3917aea5ad28b0de434b0450cd94888e8babb65ca0")
C, Y, Z = 16.62, 8.65, 15.45


def block(x, X, y, B, z, h):
    return cq.Solid.makeBox(
        (X - x) * U, (B - y) * U, (h - z) * U, cq.Vector(x * U, y * U, z * U)
    )


def bore(y, z, r):
    return cq.Solid.makeCylinder(
        r, 60, cq.Vector(16 * U, y * U, z * U), cq.Vector(1, 0, 0)
    )


# The full-size thread envelopes intentionally meet the nominal bore walls.
back = block(16.37, C, 6.97, 10.46, -1.66, 1.66).cut(
    block(16, 17, 7.55, 9.75, -0.59, 0.59)
)
back = (
    back.fuse(block(16.37, 17.08, 10.32, 10.55, -1, 1))
    .fuse(block(16.88, 17.08, 10.55, 11.82, -1, 1))
    .clean()
)
cap = block(17.84, 17.94, 10.41, 11.82, -1, 1)
# Side returns register across the .550 brace. Capture the existing SHCS head
# with a full circular eye, leaving the original washer and grip unchanged.
cap = cap.fuse(block(17.72, 17.84, 10.41, 10.83, -1, 1)).fuse(
    block(17.72, 17.84, 11.39, 11.82, -1, 1)
)
tab = block(17.18, 17.94, 11.56, 11.71, -3.09, -0.94)
cap = (
    cap.fuse(tab)
    .clean()
    .cut(
        cq.Solid.makeCylinder(
            0.1625 * U,
            0.4 * U,
            cq.Vector(17.46 * U, 11.50 * U, -2.815 * U),
            cq.Vector(0, 1, 0),
        )
    )
)
mounts = list(itertools.product([Y - 36 / U, Y + 36 / U], [-20 / U, 20 / U]))
clamps = list(itertools.product([10.63, 11.59], [-0.73, 0.73]))
for y, z in mounts:
    back = back.cut(bore(y, z, 2.44))
for y, z in clamps:
    back = back.cut(bore(y, z, 2.44))
    cap = cap.cut(bore(y, z, 2.56))
# Machined sacrificial grille with four integral feet. Relief keeps the
# guard off the lens and heatsink. Roll the same part with the camera.
guard = block(17.98, 18.075, Y - 1.67, Y + 1.67, -1.08, 1.08)


def post(x, X, y, z, r):
    return cq.Solid.makeCylinder(
        r * U, (X - x) * U, cq.Vector(x * U, y * U, z * U), cq.Vector(1, 0, 0)
    )


for y, z in mounts:
    guard = guard.fuse(post(C + 26 / U + 0.035, 17.98, y, z, 0.232)).fuse(
        post(C + 26 / U, C + 26 / U + 0.035, y, z, 0.215)
    )
    guard = guard.cut(bore(y, z, 2.56)).cut(post(17.90, 18.1, y, z, 0.198))
guard = guard.cut(bore(Y, -8.875 / U, 0.56 * U))
for sign in (-1, 1):
    for offset, h in [(0.72, 0.78), (0.98, 0.78), (1.24, 0.39), (1.50, 0.39)]:
        y = Y + sign * offset
        slot = block(17.95, 18.10, y - 0.07, y + 0.07, -h, h)
        for z in [-h, h]:
            slot = slot.fuse(post(17.95, 18.10, y, z, 0.07))
        guard = guard.cut(slot)
for y in (Y - 0.46, Y - 0.23, Y, Y + 0.23, Y + 0.46):
    slot = block(17.95, 18.1, y - 0.07, y + 0.07, 0.41, 0.83)
    for z in [0.41, 0.83]:
        slot = slot.fuse(post(17.95, 18.10, y, z, 0.07))
    guard = guard.cut(slot)
guard = guard.clean()


def shifted(s, x, y):
    return s.translate((-x * U, -y * U, 0))


back = shifted(back, C, Y)
cap = shifted(cap, 17.84, 11.11)
solids = {
    "Limelight 4": camera,
    "WCP-0255": short,
    "WCP-0257": long,
    "Carrier L": back,
    "Carrier R": back.mirror("XZ"),
    "Indexed cap L": cap,
    "Indexed cap R": cap.mirror("XZ"),
    "Lens grille": shifted(guard, 17.98, Y),
}
parts = []
for sign, label in [(1, "L"), (-1, "R")]:

    def add(k, x, y, z, col, roll=False):
        parts.append(
            ["VIS-" + label + "%02d" % len(parts), k, [x, sign * y, Z + z], col, roll]
        )

    add("Limelight 4", C, Y, 0, "#30343A", sign < 0)
    add("Carrier " + label, C, Y, 0, "#BCC5CE")
    add("Indexed cap " + label, 17.84, 11.11, 0, "#BCC5CE")
    for y, z in mounts:
        add("WCP-0257", 17.90, y, z, "#303948")
    for y, z in clamps:
        add("WCP-0255", 17.94, y, z, "#303948")
for sign, label in [(1, "L"), (-1, "R")]:
    add("Lens grille", 17.98, Y, 0, "#BCC5CE", sign < 0)
placed = []
assy = cq.Assembly(name="Onyx vision")
for id, k, p, col, roll in parts:
    s = solids[k]
    if roll:
        s = s.rotate((0, 0, 0), (1, 0, 0), 180)
    s = s.translate(tuple(i * U for i in p))
    for other, s2 in placed:
        if s.BoundingBox().wrapped.IsOut(s2.BoundingBox().wrapped):
            continue
        vol = s.copy().intersect(s2.copy()).Volume()
        assert vol <= 0.001, (id, other, vol)
    placed.append((id, s))
    assy.add(s, name=id + " " + k)
mesh = {}
for i, (name, s) in enumerate(solids.items()):
    assert s.isValid()
    cq.exporters.export(s, "solid%d.step" % i)
    v, t = s.tessellate(0.05, 0.25)
    mesh[name] = [
        [round(x / U * 1000) for p in v for x in p.toTuple()],
        [x for f in t for x in f],
    ]
    print(name, len(t), s.Volume())
Path("kit.json").write_text(json.dumps([mesh, parts]))
assy.save("vision-kit.step")
assert len(cq.importers.importStep("vision-kit.step").solids().vals()) == 24
