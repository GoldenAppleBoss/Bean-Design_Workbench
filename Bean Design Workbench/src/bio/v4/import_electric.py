"""Rebuild BioBean's electrical BReps from the original supplier STEP files.

Run from the directory containing electric.json. Files in ../vendor are checked
against the recorded SHA-256 before processing. Pass one or more component IDs
to refresh only those components. A path can be supplied with --vendor.
"""
from pathlib import Path
import argparse
import hashlib
import json
import re
from tempfile import TemporaryDirectory

import cadquery as cq
from OCP.BRep import BRep_Tool
from OCP.BRepBuilderAPI import BRepBuilderAPI_Sewing
from OCP.ShapeAnalysis import ShapeAnalysis_FreeBounds


def pdh_subset(data):
    """Keep the four public AP203 exterior solids, with their placement."""
    group = re.search(
        rb'(#65945 = ADVANCED_BREP_SHAPE_REPRESENTATION\s*\(.*?, \( )'
        rb'([^;]+?)( \), #635993 \)\s*;)', data)
    if not group:
        raise ValueError('Expected the September 2021 REV public STEP')
    ids = re.findall(rb'#\d+', group[2])
    use = [ids[i] for i in (0, 1, 156, 220, 403)]
    if use != [b'#642283', b'#814656', b'#372906', b'#596989', b'#131534']:
        raise ValueError('Unexpected REV product representation')
    return data[:group.start(2)] + b', '.join(use) + data[group.end(2):]


def sew(faces):
    stitch = BRepBuilderAPI_Sewing(1e-4)
    for f in faces:
        stitch.Add(f.wrapped)
    stitch.Perform()
    return cq.Shape.cast(stitch.SewedShape())


def breaker(source):
    """Cap the open backs of the AndyMark surface model in its native frame."""
    shells = sew(source.Faces()).Shells()
    solids = []
    cap = cq.Face.makeFromWires
    for shell in shells:
        gaps = ShapeAnalysis_FreeBounds(shell.wrapped, 1e-4, False, True)
        loops = cq.Shape.cast(gaps.GetClosedWires()).Wires()
        faces = shell.Faces()
        if len(faces) > 80:
            # The case has a curved-ended slot for the switch and a small
            # planar gap in the molded marking. Preserve the original arcs.
            slot, marking = sorted(loops, key=lambda w: -w.Length())
            faces.append(cap(marking))
            arcs = [e for e in slot.Edges() if e.geomType() == 'CIRCLE']
            y0, y1 = 24.623031824123235, 33.51303182412323
            z0, z1 = 14.478, 17.78
            for x in (-2.159, 2.159):
                wall = [(x, y0, z0), (x, y0, z1), (x, y1, z1), (x, y1, z0)]
                faces.append(cap(cq.Wire.makePolygon(wall, close=True)))
                arcs.append(cq.Edge.makeLine(wall[0], wall[1]))
            faces.append(cap(cq.Wire.assembleEdges(arcs)))
        elif len(loops) == 1:
            faces.append(cap(loops[0]))
        else:
            # Unclosed nonplanar washers and nut skins are omitted.
            continue
        closed = sew(faces).Shells()[0]
        if not BRep_Tool.IsClosed_s(closed.wrapped):
            raise ValueError('Breaker still has free edges')
        solid = cq.Solid.makeSolid(closed)
        if solid.Volume() < 0:
            solid = cq.Shape.cast(solid.wrapped.Reversed())
        if not solid.isValid():
            raise ValueError('Invalid sewn breaker component')
        solids.append(solid)
    return cq.Compound.makeCompound(solids)


def load(key, entry, folder):
    stem = 'WCP-' + key if key.isdigit() else key
    path = folder / (stem + '.step')
    if not path.exists() and key == 'PDH':
        path = folder / 'REV-11-1850.STEP'
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != entry['sha256']:
        raise ValueError(f'{path} does not match electric.json')
    if key == 'PDH':
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / 'exterior.step'
            path.write_bytes(pdh_subset(raw))
            workplane = cq.importers.importStep(str(path))
    else:
        workplane = cq.importers.importStep(str(path))
    if key == 'am-0282':
        return breaker(cq.Compound.makeCompound(workplane.vals()))
    return cq.Compound.makeCompound(workplane.solids().vals())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--vendor', type=Path, default=Path('../vendor'))
    parser.add_argument('ids', nargs='*')
    args = parser.parse_args()
    catalog = json.loads(Path('electric.json').read_text())
    counts = {'1492': 1, '2212': 11, 'PDH': 4, 'am-3000a': 4,
              'am-0282': 10, 'CANivore': 19}
    cache = Path('cache')
    cache.mkdir(exist_ok=True)
    for key in args.ids or catalog:
        component = load(key, catalog[key], args.vendor)
        if len(component.Solids()) != counts[key]:
            raise ValueError(f'Unexpected solid count for {key}')
        temp = cache / (key + '.new.brep')
        component.exportBrep(str(temp))
        temp.replace(cache / (key + '.brep'))
        (cache / (key + '.pkl')).unlink(missing_ok=True)
        print(key, counts[key], 'solids', len(component.Faces()), 'faces', flush=True)


if __name__ == '__main__':
    main()
