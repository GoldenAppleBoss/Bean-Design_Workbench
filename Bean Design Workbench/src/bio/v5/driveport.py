"""Adapt the purchased X60 per SDS MK5n guide rev 20260103, step 26."""

import cadquery as cq


def portfree(s):
    # The supplied Kraken STEP unites the cooling screw and outer casting.
    # Remove only the shaft-side button head proud of the circular body.
    # The real port must be taped in accordance with SDS step 26.
    parts = s.Solids()
    assert len(parts) == 6
    head = cq.Solid.makeCylinder(4.80, 8, (0, 27, 10.2), (0, 1, 0))
    body = cq.Solid.makeCylinder(30.070, 20, (0, 0, 0), (0, 0, 1))
    keep = parts[3].cut(head.cut(body))
    removed = parts[3].Volume() - keep.Volume()
    print("Removed", round(removed, 4), "mm^3", len(keep.Solids()), flush=True)
    assert 5 < removed < 185 and len(keep.Solids()) == 1 and keep.isValid()
    parts[3] = keep.Solids()[0]
    return cq.Compound.makeCompound(parts)
