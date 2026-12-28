"""Blind-machine both outer rail walls. Run with the unpocketed source
manifest (relative STEP files beside it or absolute file paths) and a new
output directory. Native part coordinates are inches, STEP uses millimeters.
"""
from pathlib import Path
import json, math, sys
import cadquery as cq
from OCP.GProp import GProp_GProps
from OCP.BRepGProp import BRepGProp

MM = 25.4
FIXED = ('S0615', 'S0850')
MOVING = ('S0686', 'S0921')
OUTER, INSIDE, FLOOR = .463, .347, .404
WEB, RADIUS, BASE = .160, .100, .925


def layout(key):
    # The fixed cap steps down at -3.60. Stay inside the thickened
    # section (-9.31..9.31) and leave full thickness at the step.
    runs = [(-9.25, -3.68, 1.714, 2), (-3.52, 9.25, 1.940, 4)] if key in FIXED else [(-9.25, 9.25, 1.975, 6)]
    for left, right, top, count in runs:
        pitch = (right - left + WEB) / count
        for i in range(count):
            yield left + i * pitch, left + (i+1) * pitch - WEB, BASE, top


def machine(stock, key):
    cuts = []
    removal = 0
    for a, b, c, d in layout(key):
        tool = (cq.Workplane('XZ', origin=(0, .500*MM, 0))
                .center((a+b)*MM/2, (c+d)*MM/2)
                .rect((b-a)*MM, (d-c)*MM)
                .extrude((.500-FLOOR)*MM)
                .edges('|Y').fillet(RADIUS*MM).val())
        cuts.extend([tool, tool.mirror('XZ')])
        removal += 2 * ((b-a)*(d-c) - (4-math.pi)*RADIUS**2) * (OUTER-FLOOR)
    result = stock.cut(*cuts).clean()
    assert len(result.Solids()) == 1 and result.isValid(), key
    # A pre-existing bore, a follower cutout, or any unsupported portion
    # would cause the actual cut volume to differ from twelve full pockets.
    assert abs(stock.Volume()-result.Volume()-removal*MM**3) < .01, key
    return result.Solids()[0]


def section(s, x):
    plane = cq.Face.makePlane(10*MM, 10*MM, (x*MM,0,0), (1,0,0))
    profile = s.intersect(plane)
    g = GProp_GProps()
    BRepGProp.SurfaceProperties_s(profile.wrapped, g)
    m = g.MatrixOfInertia()
    assert g.Mass() > 0
    return dict(area_in2=g.Mass()/MM**2, Iy_in4=m.Value(2,2)/MM**4, Iz_in4=m.Value(3,3)/MM**4,
                Iyz_in4=m.Value(2,3)/MM**4, cy_in=g.CentreOfMass().Y()/MM, cz_in=g.CentreOfMass().Z()/MM)


def generate(source, out):
    rows = {r['id']:r for r in json.loads(source.read_bytes())}
    out.mkdir(parents=True, exist_ok=False)
    parts, checks = [], []
    for key in FIXED + MOVING:
        row = rows[key].copy()
        assert row['density'] == 2810 and row['subsystem'] == 'A05'
        stock = cq.importers.importStep(str(source.parent / row['file'])).val()
        part = machine(stock, key)
        filename = key + '.step'
        cq.exporters.export(part, str(out/filename))
        solids = cq.importers.importStep(str(out/filename)).solids().vals()
        assert len(solids) == 1 and solids[0].isValid()
        assert abs(solids[0].Volume() - part.Volume()) < .01
        row.update(file=filename, description='Captured lift rail | blind wall pockets and integral follower ears',
                   review='7075 guide. Alternate cuts about the center plane with the channel supported. Leave .057 in walls, .160 in ribs and .694 in belt passage. Inspect straightness, dog bores, follower seats and loaded tracking.')
        parts.append(row)
        mass = lambda s: s.Volume()*row['density']/453592370
        data = dict(id=key, stock_lb=mass(stock), finished_lb=mass(solids[0]), saved_lb=mass(stock)-mass(solids[0]),
                    pockets_per_side_in=list(layout(key)), sections=[])
        for x in ([-8., 1.] if key in FIXED else [1.]):
            data['sections'].append(dict(x_in=x, stock=section(stock,x), pocket=section(solids[0],x)))
        checks.append(data)
        print(key, data['saved_lb'], data['sections'], flush=True)
    (out/'manifest.json').write_text(json.dumps(parts, indent=2)+'\n')
    report = dict(saved_lb=sum(c['saved_lb'] for c in checks), wall_in=FLOOR-INSIDE,
                  depth_in=OUTER-FLOOR, radius_in=RADIUS, web_in=WEB, rails=checks)
    (out/'sections.json').write_text(json.dumps(report, indent=2)+'\n')
    print(report['saved_lb'])


if __name__ == '__main__':
    generate(Path(sys.argv[1]), Path(sys.argv[2]))
