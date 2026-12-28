"""Build A04 side covers over the original lean-base manifest.

python panel.py LEAN_BASE_OUTPUT OUT
All STEP coordinates in mm, all layout dimensions in robot home inches.
"""
from pathlib import Path
import json
import sys

import cadquery as cq

MM = 25.4
LB = 453592370.0  # mm^3 * kg/m^3 per lb
src, out = map(Path, sys.argv[1:])
out.mkdir(exist_ok=True, parents=True)
base = {r['id']:r for r in json.loads((src / 'manifest.json').read_bytes())}
rows, sides = [], []
web, print_depth = .2413, .0007
web_mm = MM * web
# Core including two bond coats. Leave separate sealed-edge/process allowance.
adhesive_gsm = 2 * 30
foam_mm = web_mm - adhesive_gsm / 1200
edge_gsm = 44 * web_mm - foam_mm * 32 - adhesive_gsm
assert edge_gsm > 0

def solid(path):
    part, = cq.importers.importStep(str(path)).solids().vals()
    assert part.isValid()
    return part

for sign, core, print_id in [(-1,'T0121','T0094'), (1,'T0130','T0108')]:
    stem = f'K{sign}'
    retained = base[stem + 's0']
    before = after = solid(src / retained['file']).Volume() * retained['density'] / LB
    replacements = [
        (core,13.774,web,'Sandwich web, .2413 in','ROHACELL 31 IG-F PMI with two epoxy bond coats and edge seal',44,
         'Machine core to 6.079 mm. Co-cure two 30 g/m2 epoxy bond coats. Verify flatwise adhesion and local dent resistance on coupons.'),
        (stem+'s1',13.774+web,.009,'Co-cured spread-tow face, .009 in','M46J / epoxy insulated laminate',1650,
         'Existing outer skin section, raised .0023 in for new core. Isolate metal inserts.'),
        (print_id,13.783+web,print_depth,'Sponsor graphic, .0007 in','Direct UV ink and clear coat',1300,
         'Print on outer face with ink and clear budget of 23.1 g/m2. Check adhesion and abrasion.'),
    ]
    for j in range(6):
        replacements.append((f'{stem}b{j}',13.774,web,'Crush sleeve, .2413 in','6061-T6 aluminum',2700,
                             'Face to cured web thickness. Sleeve, not foam, supports bolt clamp load.'))
    for key, start, thick, label, material, density, review in replacements:
        row = base[key]
        old = solid(src / row['file'])
        before += old.Volume() * row['density'] / LB
        ends = [f for f in old.Faces() if f.geomType()=='PLANE' and abs(f.normalAt().y)>.999999]
        assert len(ends) == 2, key
        face = min(ends, key=lambda f: abs(f.Center().y))
        new = cq.Solid.extrudeLinear(face.outerWire(), face.innerWires(),
                    cq.Vector(0, sign * thick * MM, 0)).translate((0, sign * start * MM - face.Center().y, 0))
        assert new.isValid() and abs(new.Volume() - face.Area() * thick * MM) < .001, key
        path = out / row['file']
        cq.exporters.export(new,str(path))
        check = solid(path)
        bounds = check.BoundingBox()
        y = sorted([abs(bounds.ymin),abs(bounds.ymax)])
        assert max(abs(y[0]-MM*start),abs(y[1]-MM*(start+thick))) < .0001
        assert abs(check.Volume() - new.Volume()) < .001, key
        after += check.Volume() * density / LB
        if key == core:
            area = face.Area() / 1e6
        rows.append(dict(row, description=label,material=material,density=density,review=review))
    sides.append(dict(sign=sign,beforeLb=before,afterLb=after,savedLb=before-after,
                      edgeAllowanceG=area*edge_gsm,webAreaM2=area,
                      own5gShearPsi=(5 * after/2)/(10 * web)))

def face_I(depth):
    return .009**3/12 + .009 * ((depth+.009)/2)**2

report = dict(sides=sides,savedLb=sum(s['savedLb'] for s in sides),
              foamMm=foam_mm,adhesiveGsm=adhesive_gsm,edgeAndProcessGsm=edge_gsm,
              graphicGsm=print_depth*MM*1300,faceBendingStiffnessRatio=face_I(web)/face_I(.239),
              limits='Cosmetic covers only. Fixed face modulus. Own weight over two 10 in shear sections. Lower core shear modulus and crush margin require coupon, insert and installed-panel checks.')
(out / 'manifest.json').write_text(json.dumps(rows,indent=2)+'\n')
(out / 'report.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
