"""Lighten the Onyx base from native Onyx-27 occurrence geometry.

Run python build.py REPO OUT. The adjacent lean-step tools extract pinned STEP.
All cutters use robot home inches. Outputs are world-frame STEP millimetres.
"""
from pathlib import Path
import sys, json, argparse
import cadquery as cq

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'lean-step'))
from fetch import extract, placed

MM = 25.4
LB = .45359237
LATCHES = ['S%04d' % n for n in (7,9,11,13,29,31,33,35,54,56,58,60,76,78,80,82)]
TIES = ['H0290','H0298','H0330','H0338']
BEARERS = ['H0284','H0292','H0324','H0332']
SPACERS = ['H0507','H0510','H0513','H0516']
LAYERS = {}
for sign, core, decal in [(-1,'T0121','T0094'),(1,'T0130','T0108')]:
    stem = f'K{sign}'
    for skin, y in [(0,13.765),(1,14.013)]:
        LAYERS[stem+'s'+str(skin)] = (sign, y, .009,
            'Co-cured spread-tow face, .009 in', 'M46J / epoxy insulated laminate', 1650)
    LAYERS[core] = (sign,13.774,.239,'Sandwich web, .239 in',
                    'ROHACELL 51 IG-F with two bond films', 72)
    LAYERS[decal] = (sign,14.022,.003,'Sponsor graphic, .003 in',
                     'Printed PET overlaminate with PSA', 1430)
    for j in range(6):
        LAYERS[f'{stem}b{j}'] = (sign,13.774,.239,
            'Crush sleeve, .239 in', '6061-T6 aluminum', 2700)
LADDERS = ['S0460','S0512']
MOTORS = ['H%04d' % n for n in range(816,824)] + ['N%04d' % n for n in range(688,717,4)]
RISERS = ['H0300','H0301','H0340','H0341']
STRIPS = ['H0041','H0042','H0043','H0044']
FRAME_TABS = ['T0122','T0126','T0131','T0135']
PARTS = list(LAYERS) + ['H0478','S0095'] + LATCHES + TIES + BEARERS + SPACERS + ['V21-RIO-PLATE','V21-RIO-FOOT','V17R2P1','V17R2P2'] + LADDERS + MOTORS + RISERS + STRIPS + FRAME_TABS


def mm(*a):
    return tuple(v * MM for v in a)


def box(x0, x1, y0, y1, z0, z1, radius=0, axis='Z'):
    lower = [min(i,j) for i,j in [(x0,x1),(y0,y1),(z0,z1)]]
    p = cq.Workplane().box(*mm(abs(x1-x0),abs(y1-y0),abs(z1-z0)),centered=False)
    if radius:
        p = p.edges('|'+axis).fillet(radius*MM)
    return p.val().translate(mm(*lower))


def check_face(q, face):
    """Verify complete retention, including slots, of each original running face."""
    assert abs(face.intersect(q).Area() - face.Area()) < 1e-4


def shield(k, s):
    sign, start, thick, title, stock, density = LAYERS[k]
    faces = [f for f in s.Faces() if f.geomType()=='PLANE' and abs(f.normalAt().y)>.999]
    assert len(faces)==2
    inner = min(faces, key=lambda f: abs(f.Center().y))
    result = cq.Solid.extrudeLinear(inner.outerWire(),inner.innerWires(),
                cq.Vector(0,sign*thick*MM,0)).translate((0,sign*start*MM-inner.Center().y,0))
    assert abs(result.Volume()/MM/thick - inner.Area()) < 1e-5
    return result,title,stock,density,'Keep the six sleeve axes and both external seating datums. Check compressed bond thickness and sleeve flushness before assembly.'


def belly(s):
    # Preserve .032 through the fastener strips and support blocks. The mould
    # controls the underside throughout. Only the free bays receive raised ribs.
    fields = [(-11.9,-4.76,-7.36,7.36),(-3.94,3.94,-7.36,7.36),
              (4.76,11.4,-7.36,7.36),(11.4,16.96,-4.8,4.8)]
    for sign in (-1,1):
        fields.append((-5.18,10.3,sign*7.36,sign*13.10))
    q = s.cut(*[box(x,X,y,Y,1.730,1.77) for x,X,y,Y in fields]).clean()
    ribs = []
    def x_rib(x, a, b):
        ribs.append(box(x-.028,x+.028,a,b,1.728,1.858))
    def y_rib(y, a, b):
        ribs.append(box(a,b,y-.028,y+.028,1.728,1.858))
    for x in [-8.3,13.8]:
        x_rib(x,-7.25 if x<0 else -4.65,7.25 if x<0 else 4.65)
    for x in [-3.45,0,3.45,6.9,9.9]:
        x_rib(x,-13.04,13.04)
    for y in [-10.5,-7.2,7.2,10.5]:
        y_rib(y,-5.1,10.2)
    for y in [-3.6,0,3.6]:
        for a,b in [(-11.8,-4.8),(-3.9,3.9),(4.8,16.9)]:
            y_rib(y,a,b)
    q = q.fuse(*ribs).clean()
    check_face(q,min(s.Faces(),key=lambda f:f.Center().z))
    return (q,'Co-cured bellypan, continuous underside and ribbed free bays',
        'Insulated carbon / epoxy grid laminate',1650,
        'Keep full .032 in lands at all fasteners and mount feet. Co-cure ribs on the inboard side, insulate metal interfaces and proof-test the hardpoints.')


def deck(s):
    # Retain battery strap return, riser footprints, shoes, support lands, and
    # the power hub platform. Trim unused field on the right and at the ends.
    cuts = [box(7,11,-7,7,2.1,2.3),box(-11,-7,-7,-4.75,2.1,2.3,.18),
            box(-11,-7,4.75,7,2.1,2.3,.18)]
    for sign in (-1,1):
        cuts.append(box(-3.68,3.68,3.28*sign,7*sign,2.1,2.3,.38))
    cuts.append(box(5.24,8,-4.36,4.36,2.1,2.3,.25))
    q = s.cut(*cuts).clean()
    # Bottom-side relief to .033 webs. Full depth through strap lands.
    cuts = [box(-11,-4.82,-7,7,2.12,2.207),box(4.82,8,-7,7,2.12,2.207)]
    for x,X in [(-3.80,-1.66),(-.62,.62),(1.66,3.8)]:
        cuts.append(box(x,X,-4,4,2.12,2.207,.20))
    q = q.cut(*cuts).clean()
    ribs = [box(-3.85,3.85,sign*1.84,sign*1.96,1.972,2.214) for sign in (-1,1)]
    for sign in (-1,1):
        ribs.append(box(-10.66,-4.78,sign*3.87,sign*3.98,2.035,2.212))
    q = q.fuse(*ribs).clean()
    return (q,'Electrical tray, insulated ribbed battery and distribution supports',
            'Electrical glass veil over carbon / epoxy',1700,
            'Keep tray top, strap loops, bearer lands, shoes, electronics and cable service clearance. Encapsulate cut edges, isolate terminals and proof-test battery retention.')


def machine(k,s):
    b = s.BoundingBox()
    x,y,z = [n/MM for n in b.center.toTuple()]
    sign = 1 if y>0 else -1
    if k in LATCHES:
        rx,ry = (.405,.307) if b.xlen>b.ylen else (.307,.405)
        tool = box(x-rx,x+rx,y-ry,y+ry,3.9025,4.53,.075)
        boss = cq.Solid.makeCylinder(.180*MM,1*MM,mm(x,y,3.8))
        q = s.cut(tool.cut(boss))
        title = 'Captive latch, continuous base and blind pilot boss'
        note = 'Retain .200 blind pilot, .080 radial wall, .090 floor. Blend boss roots, isolate the joint, do not weld. Verify latch retention and bumper proof loads.'
        return q,title,'7075-T651 aluminum',2810,note
    elif k in RISERS:
        relief = cq.Solid.makeCylinder(.33*MM,.826*MM,mm(x,y,2.352))
        post = cq.Solid.makeCylinder(.153*MM,1.3*MM,mm(x,y,2.22))
        q = s.cut(relief.cut(post))
        title = 'Electronics riser, relieved outside diameter'
        note = 'Keep the complete end seats and clearance bore. Turn the centre to .306 in OD, deburr and insulate the ends.'
    elif k in FRAME_TABS:
        q = s.cut(box(x-.265,x+.265,y-.16,y+.16,3.84,6.35,.225,'Y'))
        title = 'Side panel frame tie, twin ligaments'
        note = 'Retain both rivet lands and the complete return joint.'
    elif k in STRIPS:
        tools = []
        if b.xlen>b.ylen:
            for a,X in [(-4.50,1.39),(2.76,4.44),(5.81,9.6)]:
                tools.append(box(a,X,y-.34*sign,y+.04*sign,3.7,3.88,.16))
        else:
            for a,X in [(-5.76,-2.64),(-1.30,1.30),(2.64,5.76)]:
                sx = 1 if x>0 else -1
                tools.append(box(x-.34*sx,x+.04*sx,a,X,3.7,3.88,.16))
        q = s.cut(*tools)
        title = 'Latch rail, relieved between seats'
        note = 'Keep the full latch footprints and original rivet line. Proof-test the complete rail with its bumper.'
    elif k in MOTORS:
        end = max(s.Faces(),key=lambda f:f.Area())
        bores = sorted(end.innerWires(),key=lambda w:w.Length())
        assert len(bores)==3
        center = bores[-1].BoundingBox().center
        x,y = center.x/MM,center.y/MM
        # Both spacers use the same clocked spine. Retain full seats along
        # the bolt line and a concentric register all around the motor pilot.
        for w in bores[:2]:
            assert abs(w.BoundingBox().center.x-center.x) < .001
        register = cq.Solid.makeCylinder(.490*MM,.60*MM,mm(x,y,3.5))
        spine = box(x-.235,x+.235,y-1.3,y+1.3,3.50,4.10)
        blank = register.fuse(spine).clean().Solids()[0]
        joins = [edge for edge in blank.Edges() if edge.BoundingBox().zlen>.59*MM
                 and abs(edge.Center().y-center.y)<.9*MM]
        assert len(joins)==4
        q = s.intersect(blank.fillet(.150*MM,joins))
        face = max(q.Faces(),key=lambda f:f.Area())
        assert len(face.innerWires())==3
        for a,bore in zip(bores, sorted(face.innerWires(),key=lambda w:w.Length())):
            assert abs(a.Length()-bore.Length()) < .0001
        title = 'Motor setback, clocked web' if k.startswith('N') else 'Motor adapter, clocked web'
        note = 'Retain original pilot and screw centres, stack and mating datums. Match the paired adapter profile and torque-check the two screws. Verify motor temperature under duty.'
    elif k in TIES:
        q = s.cut(box(x-.235,x+.235,y-2,y+2,z-.175,z+.175,.075,'Y'))
        title = 'Winch deck upper tie, .075 wall box'
        note = 'Keep continuous top and bottom flanges. Machine through from both ends or use finish-machined box stock.'
    elif k in BEARERS + SPACERS:
        ranges = ([(.18,1.72),(2.94,3.16),(3.73,5.0),(5.60,6.69)]
                  if k in BEARERS else [(.18,1.72),(2.31,4.99),(5.61,5.89)])
        q = s.cut(*[box(x-.205,x+.205,sign*a,sign*b,1.70,2.22,.09) for a,b in ranges])
        title = ('Deck bearer, tapped hardpoints' if k in BEARERS else 'Deck spacer, full-depth screw lands')
        note = 'Leave full thread depth and maintain the end seats, strap screws and return interface.'
    elif k == 'V21-RIO-PLATE':
        q = s.cut(*[box(a, a+1.89,4,5,3.84,8.82,.24,'Y') for a in (-3.19,-1.06)])
        title = 'Controller angle upright, twin service windows'
        note = 'Keep full side lands for controller mounting. Verify harness bend and strain relief with connectors installed.'
    elif k == 'V21-RIO-FOOT':
        q = s.cut(box(-3.55,1.19,4.8,6.14,3.30,3.450,.22))
        title = 'Controller angle foot, underside recess'
        note = 'Keep full perimeter seat and the upright flange.'
    else:
        # Mill the backs of both pierced webs, preserving their bearing bosses.
        pockets = []
        for a,h in [(-6.21,10.97),(-5.39,10.97)]:
            pockets.append(box(a,a+.67,11.34*sign,11.6*sign,h,12.1,.14,'Y'))
        for a,X,z0 in [(-6.83,-2.43,10.115),(-6.83,-6.14,13.395),(-4.89,-2.43,13.395)]:
            pockets.append(box(a,X,11.34*sign,11.6*sign,z0,z0+.325,.135,'Y'))
        q = s.cut(*pockets)
        title = 'Roll 2 bearing plate, blind relief at neutral web'
        note = 'Keep the full bearing seat and mating face, and full thickness around bearing shoulder and screws.'
    return q,title,'6061-T6 aluminum',2700,note


def build(cache,out):
    rows = []
    metrics = {}
    for k in PARTS:
        s = placed(cache,k)
        if k in LAYERS:
            data = shield(k,s)
        elif k=='H0478':
            data = belly(s)
        elif k=='S0095':
            data = deck(s)
        elif k in LADDERS:
            data = (s,'Removable electronics ladder, isolated faces','Glass veil over carbon / epoxy',1700,
                    'Use .0625 insulated laminate with sealed cut edges. Keep every original fastener hole and service window.')
        else:
            data = machine(k,s)
        q,title,stock,density,note = data
        assert q.isValid() and len(q.Solids())==1,k
        row = dict(id=k,description=title,material=stock,density=density,review=note)
        if k in LADDERS:
            row.update(stockOnly=True)
        else:
            path = out/f'{k}.step'
            q.Solids()[0].exportStep(str(path))
            verify = cq.importers.importStep(str(path)).solids().vals()
            assert len(verify)==1 and verify[0].isValid(),k
            assert abs(q.Volume()-verify[0].Volume()) < .01,k
            row.update(file=path.name,pos=[0,0,0],rot=[0,0,0])
        rows.append(row)
        metrics[k] = dict(beforeIn3=s.Volume()/MM**3,afterIn3=q.Volume()/MM**3,
                          densityKgM3=density,afterLb=q.Volume()*1e-9*density/LB)
        print(k, round(metrics[k]['afterLb'],4),flush=True)
    (out/'manifest.json').write_text(json.dumps(rows,indent=2)+'\n')
    (out/'metrics.json').write_text(json.dumps(metrics,indent=2)+'\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo',type=Path)
    parser.add_argument('out',type=Path)
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True,parents=True)
    cache = args.out / 'cache'
    if not all((cache/f'{k}.step').is_file() for k in PARTS):
        extract(args.repo,cache,PARTS)
    build(cache,args.out)
