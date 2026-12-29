"""Write and reopen installed-position panel kits. Requires Node and build123d 0.15.

Run python src/sponsor-step.py from the Workbench folder. All dimensions are
millimetres. Import a kit at the original assembly origin without recentring.
The lettering is a surface treatment. Screws and threads retain the nominal
motion-model profiles. Bond films are individual solids. No robot parts,
duplicate sheet overlays, weld beads or fixtures are included in the kits.
"""

import json
from itertools import combinations
from pathlib import Path
import subprocess

from build123d import (
    Box,
    Color,
    Compound,
    Cylinder,
    Plane,
    Polygon,
    Pos,
    export_step,
    extrude,
    import_step,
)

SRC = Path(__file__).resolve().parent
OUT = SRC.parent / "dist" / "assets" / "robots"
COLORS = {
    "Black PC": "#101216",
    "Polycarbonate": "#c5d0d7",
    "Bond film": "#676c72",
    "Aluminum": "#bac3cc",
    "Steel": "#788491",
}


def read_panels(module, symbol):
    # Use the same descriptions that drive the viewer, not another drawing.
    code = f"require('./sponsor-{module}.js');process.stdout.write(JSON.stringify(globalThis.{symbol}))"
    return json.loads(subprocess.check_output(["node", "-e", code], cwd=SRC))


def axial(c, r, length):
    return Pos(*c) * Cylinder(r, length, rotation=(90, 0, 0))


def feature(item):
    c = item["c"]
    if "size" in item:
        return Pos(*c) * Box(*item["size"])
    assert item["axis"] == 1
    part = axial(c, item["r"], item["len"])
    if item.get("bore"):
        part -= axial(c, item["bore"], item["len"] + 2)
    return part


def build_panel(p):
    hand = "L" if p["side"] == 1 else "R"
    parts = []

    def add(shape, name, material):
        assert len(shape.solids()) == 1 and shape.is_valid, name
        solid = shape.solids()[0]
        solid.label = f"{hand} {len(parts)+1:02d} - {name} - {material}"
        solid.color = Color(COLORS[material])
        parts.append(solid)

    profile = Plane.XZ * Polygon(*p["outline"], align=None)
    thickness = p["to"] - p["from"]
    sheet = Pos(0, p["to"], 0) * extrude(profile, amount=thickness)
    for x, z, radius in p.get("holes", []):
        sheet -= axial((x, p["to"] - thickness / 2, z), radius, thickness + 2)
    assert len(sheet.solids()) == 1
    assert abs(sheet.bounding_box().min.Y - p["from"]) < 1e-5
    add(sheet, "Sponsor panel", "Black PC")
    items = p["hardware"]
    if "link" in p:
        for pad in items:
            assert pad["pad"]
            add(feature(pad), pad["label"], pad["material"])
        name = p["link"] + " on " + p["mountId"]
    else:
        # Each post is one hollow extrusion, not four independent walls.
        # Likewise, each button head and shank is a single fastener.
        assert len(items) == 2 * 13
        for start in [0, 13]:
            walls = [feature(row) for row in items[start : start + 4]]
            add(walls[0].fuse(*walls[1:]).clean(), "Hollow post", "Aluminum")
            add(feature(items[start + 4]), "Weld strap", "Aluminum")
            for i in [start + 5, start + 9]:
                boss, washer, shank, head = map(feature, items[i : i + 4])
                add(boss, "Tapped boss nominal bore", "Aluminum")
                add(washer, "Load washer", "Steel")
                add(shank + head, "#10-32 x 1/2 screw nominal", "Steel")
        name = "Summit H fixed bracket " + hand
    return Compound(children=parts, label=name)


def check(assembly, path):
    # Reopen the actual export. Check every solid at its original coordinates,
    # then test the two support networks for contact and common volume.
    original = assembly.solids()
    loaded = import_step(path)
    parts = loaded.solids()
    assert len(parts) == len(original) and loaded.is_valid
    boxes = [p.bounding_box() for p in parts]
    unmatched = list(range(len(parts)))
    for part in original:
        b = part.bounding_box()
        match = next(
            i
            for i in unmatched
            if (boxes[i].min - b.min).length < 1e-5
            and (boxes[i].max - b.max).length < 1e-5
            and abs(parts[i].volume - part.volume) < 1e-4
        )
        unmatched.remove(match)
    groups = [{i} for i in range(len(parts))]
    contacts = 0
    for i, j in combinations(range(len(parts)), 2):
        a, b = boxes[i], boxes[j]
        if any(
            min(u, v) < max(x, y) - 1e-6
            for x, y, u, v in zip(a.min, b.min, a.max, b.max)
        ):
            continue
        if parts[i].distance_to(parts[j]) > 1e-6:
            continue
        common = parts[i].intersect(parts[j])
        assert sum(abs(s.volume) for s in (common or [])) < 1e-5, (path.name, i, j)
        contacts += 1
        for k in groups[i] | groups[j]:
            groups[k] = groups[i] | groups[j]
    assert len({frozenset(g) for g in groups}) == 2
    assert all(len(g) * 2 == len(parts) for g in groups)
    print(
        f"{path.name}: {len(parts)} valid solids, {contacts} contacts, "
        "two connected sides, no positive-volume overlaps"
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError(
            "Use normal Python mode to retain the CAD validation checks."
        )
    for model, module, symbol in [
        ("biobean", "biobean", "BeanBioPanels"),
        ("summit", "lowline", "BeanLowlinePanels"),
    ]:
        panels = read_panels(module, symbol)
        assembly = Compound(
            children=[build_panel(p) for p in panels], label=model + " sponsor panels"
        )
        path = OUT / (model + "-sponsors.step")
        path.parent.mkdir(exist_ok=True, parents=True)
        if not export_step(assembly, path, timestamp="2000-01-01T00:00:00"):
            raise RuntimeError(f"Could not write {path}")
        # Normalize the exporter’s line padding before validating the shipped file.
        path.write_bytes(
            b"\n".join(line.rstrip() for line in path.read_bytes().splitlines()) + b"\n"
        )
        check(assembly, path)
