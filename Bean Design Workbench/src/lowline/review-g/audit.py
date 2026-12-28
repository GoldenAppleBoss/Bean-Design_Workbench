"""Reopen the supplied compressed STEP, measure the installed drive, and
run controlled mechanical challenges. Usage from the Workbench folder:

  python -B src/lowline/review-g/audit.py dist/assets/lowline/Lowline-Summit-G.step.gz dist/assets/lowline/summit-g.json checks-g.json

Requires Node, Python, OCP and Shapely. All temporary STEP files live in memory.
No body dimensions are inferred from the viewer or builder's pass/fail flags.
"""
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys
import gears
import mounts
import routes
from occurrences import axis_box, challenge, props, read_step

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from export import custom, transform

NAMES = routes.ROUTES | mounts.MOUNTS | set(routes.SHAFTS.values()) | {
    'cheekR', 'cheekL', 'K-reverse0', 'K-reverse1', 'Shield-apron-cover',
    'Shield-kick-strip', 'Guard-tube', 'fold-pinion', 'fold-wheel', 'fold-counter',
    'fold-sector', 'nose-tread', 'kick-tread', 'bridge-tread', 'bend-tread', 'crest-tread',
}


def substitute(model, summary, check):
    """A 30:30 diagnostic pair preserves nominal pitch centers, while
    halving the second-stage reduction. This is a negative test fixture.
    It is not proposed as a replacement bracket or mesh in this package."""
    changed, installed = {}, {}
    for key, phase in [('fold-counter', 90), ('fold-sector', -90+6)]:
        part = next(p.copy() for p in model['parts'] if p['id'] == key)
        # Generate 20 DP involutes for this disposable test only. A real
        # material profile is needed to recover teeth from the exported STEP.
        alpha = math.radians(phase+part['angles'][1])
        p = .75
        base = p*math.cos(math.radians(20))
        def inv(r):
            t = math.acos(min(1, base/r))
            return math.tan(t)-t
        profile = []
        for i in range(30):
            for sign in (-1, 1):
                radii = [.6875]+[base+(.8-base)*j/8 for j in range(9)]
                for r in (radii if sign == -1 else reversed(radii)):
                    a = alpha + math.tau*i/30 + sign*(math.pi/60+inv(p)-inv(r)-.0008/p)
                    profile.append([r*math.cos(a), r*math.sin(a)])
        part.update(teeth=30, web=profile, size=[40.64, part['size'][1], 40.64])
        shape = challenge(custom(part).Moved(transform(part)), (0,0,0))
        installed[key] = shape
        polygon, (x,z), teeth, radius, _ = gears.profile(shape)
        # Invert the measured local coordinate frame. Preserve all extracted
        # points, including tooth tips and roots, for the production decoder.
        a = math.radians(part['angles'][1])
        c,s = math.cos(a), math.sin(a)
        web = [[(c*(u-x)-s*(v-z))/25.4, (s*(u-x)+c*(v-z))/25.4]
               for u,v in list(polygon.exterior.coords)[:-1]]
        changed[key] = dict(teeth=teeth, web=web, size=[radius*2,part['size'][1],radius*2])
    row = gears.measure(installed['fold-counter'], installed['fold-sector'], 24)
    check(row['teeth'] == [30,30] and abs(row['pitch_error']) < .001 and
          row['clashes']==0, 'trial 30:30 profile registration')
    summary['faults']['replacement_pair'] = row
    return changed


def motion(shapes, model, report, check):
    g = shapes['Guard-tube']
    theta = math.radians(next(p['pivot'][2] for p in model['parts'] if p['id']=='Guard-tube'))
    # Removing 35 mm of interference in the deployed frame should eliminate
    # nominal guard contact. Recover the stroke from the STEP pair.
    centers = []
    for h in (0,35):
        q = challenge(g, (-h*math.sin(theta), 0, h*math.cos(theta)))
        centers.append(props(q).CentreOfMass().Coord())
    recovered = [b-a for a,b in zip(*centers)]
    report['faults']['raised_guard'] = dict(centers=centers, delta_mm=recovered)
    check(abs(math.dist(*centers)-35)<.001, 'guard displacement')
    reference = {}
    for key in ('nose','kick','bend','crest','bridge','Guard'):
        name = key+('-tube' if key=='Guard' else '-tread')
        shape = shapes[name]
        box = axis_box(shape)
        reference[name] = dict(origin=[(a+b)/2 for a,b in zip(box[:3],box[3:])],
                               span=[b-a for a,b in zip(box[:3],box[3:])])
    report['motion_occurrences'] = reference
    data = dict(replacement=substitute(model, report, check), guard_shift=recovered,
                nominal=reference, ratio=report['ratio'])
    result = subprocess.run(['node', str(HERE/'physics.cjs'), str(register)], check=True,
                            input=json.dumps(data), capture_output=True, text=True)
    report['physics'] = json.loads(result.stdout)
    for line in report['physics']['open']:
        check(False, line)


if __name__ == '__main__':
    step, register, output = map(Path,sys.argv[1:4])
    model = json.loads(register.read_text(encoding='utf-8'))
    assert model['revision'] in ('summit-g','summit-h')
    assert NAMES <= {p['id'] for p in model['parts']}, NAMES-{p['id'] for p in model['parts']}
    digest, shapes = read_step(step, NAMES)
    print('Imported', len(shapes), digest, flush=True)
    report = dict(step_sha256=digest, register_sha256=hashlib.sha256(register.read_bytes()).hexdigest(),
                  names=sorted(shapes), open=[], faults={},
                  scope='Independent drive, torque, route and entry contact review. '
                        'No hardware test, durability certification or whole-robot release.')
    def check(value, text):
        if not value:
            print('OPEN', text, flush=True)
            report['open'].append(text)

    def save():
        output.write_bytes((json.dumps(report, indent=1, ensure_ascii=True)+'\n').encode('utf8'))

    for part in [gears, mounts, routes]:
        part.inspect(shapes, report, check)
        print(part.__name__, len(report['open']), 'findings', flush=True)
        save()
    motion(shapes, model, report, check)
    save()
    print('Complete. Open findings', report['open'], flush=True)
    sys.exit(bool(report['open']))
