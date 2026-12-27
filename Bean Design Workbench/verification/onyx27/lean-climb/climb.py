"""Rebuild A08 in local millimetres from the pinned Onyx archive.
python climb.py <workbench> <out> [cache]
Requires Python 3.12 + CadQuery and the accompanying impact/fetch helpers.
"""
from pathlib import Path
import gzip
import json
import math
import sys
from functools import lru_cache

import cadquery as cq
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'lean-step'))
from fetch import extract
from impact import baseline

REPO, OUT = map(Path, sys.argv[1:3])
CACHE = Path(sys.argv[3]) if len(sys.argv) > 3 else OUT/'cache'
OUT.mkdir(exist_ok=True, parents=True)
source = json.loads(gzip.decompress(baseline(REPO,'src/crystal/onyx-r9.bin')))
parts = {k[0]:k for k in source['items'] if k[8]=='A08'}
MM = 25.4
origins = 'S1312 S1421 T0017 T0028 S1300 T0091 S1604 S1692 S1876 S1605 S1606 S1607 S1609 S1610 S1789 S1790 S1793 S1794 S1553 S1630 T0044 T0045 T0046 T0055 T0056 S1534 S1576 S1577 S1579 S1584 S1585 S1592 S1593 S1653 S1654 S1656 S1661 S1662 S1669 S1670 S1677 S1678 S1760 S1763 S1837 S1840 S1542 S1718 S1726 T0041 T0174 S1301 S1618'.split()
missing = [k for k in origins if not (CACHE/f'{k}.step').exists()]
if missing:
    extract(REPO,CACHE,missing)
spec = []
solids = {}
volumes = {}
def save(name,x):
    (OUT/name).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

@lru_cache(None)
def read(k):
    s, = cq.importers.importStep(str(CACHE/f'{k}.step')).solids().vals()
    assert s.isValid(), k
    return s

def one(s):
    a, = s.Solids()
    assert a.isValid()
    return a

def ring(r,R,a,b):
    return cq.Workplane('XY',origin=(0,0,a*MM)).circle(R*MM).circle(r*MM).extrude((b-a)*MM).val()

def bore(r,a,b,x=0,y=0):
    return cq.Solid.makeCylinder(r*MM,(b-a)*MM,(x*MM,y*MM,a*MM))

def wallhole(r,x,z):
    return cq.Solid.makeCylinder(r*MM,MM,(x*MM,-.5*MM,z*MM),(0,1,0))

def row(k,s,stock,density,review,name=None,ref=None,alias=None,**opts):
    e = dict(id=k,material=stock,density=density,review='Custom · '+review,**opts)
    if name:
        e['description']=name
    if ref:
        _,_,link,_,color,pos,rot,*_=parts[ref]
        e.update(subsystem='A08',color=color,link=link,pos=pos,rot=rot)
    if s is None:
        e['stockOnly']=True
    else:
        alias=alias or k
        e['file']=f'{alias}.step'
        if alias not in solids:
            s=one(s)
            cq.exporters.export(s,str(OUT/e['file']))
            x, = cq.importers.importStep(str(OUT/e['file'])).solids().vals()
            assert x.isValid() and abs(x.Volume()-s.Volume())<max(.01,s.Volume()*1e-5), (k,x.Volume(),s.Volume())
            solids[alias]=x
        volumes[k]=solids[alias].Volume()/MM**3
    spec.append(e)

# Keep the clear width of each present rail path. Lengthen only the open
# centre of each window where the original stage has sufficient web pitch.
# The slot ends are round, with at least 0.29 in between new through cuts.
prepared={}
for k,p in parts.items():
    if p[1] not in ('Windowed telescope web','Perforated stage return'):
        continue
    ref=prepared.setdefault(p[3],k)
    if k==ref:
        s=read(k)
        web=p[1]=='Windowed telescope web'
        tool=[]
        for f in s.Faces():
            if f.geomType()!='CYLINDER':
                continue
            c=f._geomAdaptor()
            r=c.Radius()/MM
            if r<(.21 if web else .074):
                continue
            z=c.Location().Z()/MM
            tool.append((round(r,6),round(z,5)))
        holes=sorted(set(tool))
        assert 8<=len(holes)<=15, (k,holes)
        pitch=holes[1][1]-holes[0][1]
        cutters=[]
        for ix,(r,z) in enumerate(holes):
            length=pitch-(.30 if not web else .34)
            if length<r*2+.04:
                continue
            work=cq.Workplane('XZ' if web else 'YZ',origin=(0,.20*MM,0) if web else (-.20*MM,0,0))
            cutters.append(work.center(0,z*MM).slot2D(length*MM,(2*r+.001)*MM,90).extrude(.40*MM).val())
        if cutters:
            s=one(s.cut(*cutters).clean())
            print('Stage',k,len(cutters),flush=True)
    stock='CFRP · axial bias, co-cured sleeve'
    review='Co-cure the four walls per stage with continuous corner plies. Preserve outside and sliding dimensions. Seal machined openings. Require coupon E1 >= 85 GPa and axial compression >= 450 MPa.'
    fresh=ref in solids or (k==ref and cutters)
    if fresh:
        row(k,s if ref==k else solids[ref],stock,1580,review,alias=ref,keepContacts=True)
    else:
        row(k,None,stock,1580,review)

# Machine new slots through unloaded zones between pilot, shaft and bolts.
for name,mate,offset,width,length in (('T0044','T0054',.775,.365,.95),
                                      ('T0041','T0051',.755,.38,.96),
                                      ('T0174','T0197',.699,.35,.8)):
    s=read(name)
    tools=[cq.Workplane('XY',origin=(0,sign*offset*MM,-MM)).slot2D(length*MM,width*MM,0).extrude(2*MM).val() for sign in (-1,1)]
    s=one(s.cut(*tools))
    for k in (name,mate):
        row(k,s,'6061-T6',2700,source['partReview'][k][0].split('· ')[-1]+' Machine twin reliefs before finishing precision bores.',
            alias=name,keepContacts=True)

# Thin bronze liners maintain the original sliding interfaces. Aluminium
# seat shells carry compression into the six full-width winch bearing lands.
for i in (1301,1305,1309,1410,1414,1418):
    k=f'S{i}'
    q=read('S1301')
    cut=bore(.313,-1,1)
    s=q.cut(cut)
    l=q.intersect(cut)
    assert abs(q.Volume()-s.Volume()-l.Volume())<.01
    row(k,s,'7075-T6',2810,'Preserve installed OD 0.9710 and width 0.180 in. Gauge liner seat at 0.6260 in installed diameter. Check clearance and alignment after final reaming.',
        'Winch support · journal housing',alias='S1301',keepContacts=True)
    row('V28-LINER-'+k,l,'C93200 bearing bronze',8930,
        'Line finish installed ID to 0.5026 in +/- 0.00025. Press or retain per fit study. Lubricate and verify at temperature.',
        'Winch support · bronze journal',alias='V28-LINER-S1301',ref=k)

for k in ('S1534','S1542','S1718','S1726'):
    # Outer has four symmetric tie pairs. Inner has two sign-specific tapped
    # joints near the middle, so preserve the lower six inches of those webs.
    s=read(k)
    outer=k in ('S1534','S1726')
    centers=[-4.125,-1.375,0,1.375,2.75,4.125] if outer else [1.375,2.75,4.125]
    tools=[cq.Workplane('XZ',origin=(0,MM,z*MM)).slot2D(.96*MM,.695*MM,90).extrude(2*MM).val() for z in centers]
    q=one(s.cut(*tools))
    row(k,q,'6061-T6',2700,source['partReview'][k][0].split('· ')[-1]+' Elongate reliefs only where shown, retaining all tie and eye surfaces.',keepContacts=True)

for k in ('T0019','T0020','T0024','T0025','T0030','T0031','T0036','T0037'):
    row(k,None,'Ti-6Al-4V · TiN coated',4430,
        'Machine and PVD hard coat both flanks for roller contact. Preserve original RS25B profile, web, phase and pitch. Use boundary lubricant. Run wear and stall tests on a guarded rig.')


# Planet drives keep the tooth count, pitch, three steel planets/pins per
# stage, installed fits, steel output journals and the 45 A control ceiling.
ti='Ti-6Al-4V · certified Grade 5'
for k,p in parts.items():
    n=p[1]
    if n.startswith(('72T fixed ring · stage','60T fixed ring · stage')):
        row(k,None,'7075-T6 · hardcoat',2810,
            'Fixed annulus indexed on existing case ties. Compensate tooth machining for hardcoat growth. Grease and check tooth load sharing, case preload and service life.')
    elif n.startswith(('Three pin carrier','Planet carrier · stage','Integral carrier boss','Carrier hub')):
        last=k in ('T0188','T0211','T0269','T0291','T0276','T0298','T0195','T0218')
        row(k,None,ti if last else '7075-T6',4430 if last else 2810,
            'Finish pin seats in one setup, retain original dowels and matching boss. Machine integral features in the same stock. Inspect parallelism, press fit, and planet contact.')
    elif k in ('T0047','T0057'):
        row(k,None,'4140 Q&T steel',7850,source['partReview'][k][0].split('· ')[-1])
    elif n.startswith(('8-32 x 0.375','8-32 x 0.75','8-32 × 3/4 seat','8-32 x 0.625','10-32 × 1-9/16','10-32 × 7/16','10-32 x 1.25')) and k not in ('S1625','S1713','S1809','S1897'):
        row(k,None,ti,4430,
            'Rolled thread, 828 MPa minimum yield. Retain head, seat and grip. Verify preload and anti-galling treatment using the actual thread pair, not steel table torque. Trim to the indicated length.')

# The line-finished bearing and its keyed flat become a bronze-lined carrier.
for i in (1553,1630,1737,1814):
    k=f'S{i}'
    ref = 'S1553' if i in (1553,1737) else 'S1630'
    r = .375 if ref=='S1553' else .25
    original=read(ref)
    tool=bore(r,-1,1)
    s=original.cut(tool)
    l=original.intersect(tool)
    assert abs(s.Volume()+l.Volume()-original.Volume())<.01
    row(k,s,'7075-T6',2810,
        f'Preserve keyed flat. Installed liner seat diameter {2*r:.3f} in. Machine after hardcoat. Press or retain per fit study. Gauge assembled faces.',
        parts[k][1].split(' ·')[0]+' · sleeve housing', alias=ref, keepContacts=True)
    row('V28-LINER-'+k,l,'C93200 bearing bronze',8930,
        source['partReview'][k][0].split('· ')[-1]+' Nominal 1/16 in wall. Line-finish after installation.',
        'Pivot · fitted bronze journal',ref=k,alias='V28-LINER-'+ref)

# 300M integral spigots, adhesive bond line and filament-wound torque tube.
# One shaft assembly per winch. All keys stay in their original local frame.
for k,side,shoulder in (('S1312','LOW',7.08),('S1421','HIGH',6.25)):
    shaft=read(k)
    end=shaft.BoundingBox().zmax/MM
    L=1.80
    root=shoulder+.22
    d=.125
    inside=.392
    plug=.430
    bond=.005
    outside=.505
    def stud(sign):
        # Two tapered walls transfer torque and end moment to the original journals.
        a=shoulder
        outline=[(inside,a-L),(plug,a-L),(plug,a),(.25,root),(.25,root+.02),
                 (d,root+.02),(d,a+.18),(inside,a-.085)]
        shell=cq.Workplane('XZ').polyline([(x*MM,z*MM) for x,z in outline]).close().revolve().val()
        if sign<0:
            shell=shell.mirror('XY')
        lo,hi=sorted((root*sign,(end+1)*sign))
        tip=shaft.intersect(bore(.27,lo,hi)).cut(bore(d,-20,20))
        s=one(shell.fuse(tip).clean())
        return s
    tool=bore(.60,-root,root)
    remaining=shaft.cut(tool).cut(bore(d,-20,20))
    ends=[stud(1),stud(-1)]
    assert abs(sum(x.intersect(remaining).Volume() for x in ends)-remaining.Volume())<.02
    tag='V28-'+side+'-'
    steel='300M VAR steel · 1500 MPa minimum certified yield'
    instruction='Integral turned spigot. Drill 0.250 in through, blend shoulder within envelope, retain full original keys. Finish after heat treatment. Match index and runout in bonding jig. Proof both torque directions.'
    row(k,ends[0],steel,7850,instruction,'Winch journal · positive local end')
    row(tag+'FAR',ends[1],steel,7850,instruction,'Winch journal · negative local end',ref=k)
    tube=ring(plug+bond,outside,-shoulder,shoulder)
    row(tag+'TUBE',tube,'CFRP · torque laminate',1580,
        'Filament wind balanced +/-45 and axial plies on mandrel, hoop band ends within existing wall. Specify G >= 22 GPa, axial modulus >= 60 GPa, axial compression >= 400 and shear >= 180 MPa. Qualify actual tube and bond before use.',
        'Winch · hollow torque tube',ref=k,alias=tag+'TUBE')
    for end_id,sign in (('A',1),('B',-1)):
        film=ring(plug,plug+bond,*sorted((sign*shoulder,sign*(shoulder-L))))
        row(tag+'BOND-'+end_id,film,'Toughened structural epoxy',1250,
            'Installed 0.005 in radial, 1.800 in lap. Blast, prime, isolate carbon from steel and jig through full cure. Verify squeeze-out, witness coupons and proof under combined bending and torsion.',
            'Winch · structural bond '+end_id,ref=k)
        assert max(film.intersect(q).Volume() for q in [tube,*ends]) < .01
    assert max(tube.intersect(q).Volume() for q in ends)<.01
    print('Drive',side,flush=True)

# Bridge and gears. Preserve 1/2 in hex, full teeth and mesh locations.
for k in ('T0017','T0028'):
    row(k,read(k).cut(bore(.194,-15,15)),'7075-T6',2810,
        'Gun drill 0.388 in before final hex. Keep 0.054 in minimum wall and verify straightness, end engagement and parallelism over the full span.',keepContacts=True)

for k in ('T0045','T0046','T0055','T0056'):
    small=k in ('T0045','T0046')
    ri,ro=(.357,.643) if small else (.39,1.137)
    s=read(k)
    for sign in (-1,1):
        s=s.cut(ring(ri,ro,*sorted((sign*.085,sign*.225))))
    mat='Ti-6Al-4V · TiN coated' if small else '7075-T6 · hardcoat'
    row(k,s,mat,4430 if small else 2810,
        mat+'. Leave full tooth and hex width. Recess both web faces to 0.170 in net. Finish profile after coating allowance. Lubricate and verify mesh under load.',keepContacts=True)

# One monolithic component per J side. Preserve bearing contact profile,
# spine position, clearance holes, dowel pattern and screw access.
for base in (1604,1692,1788,1876):
    for delta in (1,5):
        k=f'S{base+delta}'
        seat=f'S{base+delta+1}'
        lip=f'S{base+delta+2}'
        original=1604 if base<1788 else 1788
        key=f'S{original+delta}'
        a=read(key)
        b=read(f'S{original+delta+1}').translate((1.5*MM,0,2.5*MM))
        c=read('S1607').translate((3*MM,0,1.725*MM))
        q=one(a.fuse(b,c).clean())
        assert abs(q.Volume()-a.Volume()-b.Volume()-c.Volume())<.01
        # Extend each tongue through the first foot screw. The stock screw
        # now carries the lift through both side plates in double shear.
        tongue=cq.Solid.makeBox(.60*MM,.158*MM,.435*MM,(-.30*MM,-.079*MM,-2.310*MM))
        q=one(q.fuse(tongue).clean().cut(wallhole(.082,.07,-2.015)))
        contacts=[0,0,-2.0925,.30,.079,.2175]
        for label in (k,seat,lip):
            prior=np.array(source['contact21'][parts[label][3]],dtype=float).reshape(-1,6)/1000
            prior[:,:3]+=np.array(parts[label][5])-np.array(parts[k][5])
            contacts.extend(prior.ravel().round(8).tolist())
        row(k,q,'7075-T6',2810,
            'Machine from one 0.158 in finished plate. Pin both extended tongues with a shared transverse 8-32. Preserve bearing surface, side standoffs and sensor reliefs. No welded butt joints.',
            'Climb hook · continuous J plate',alias=key,contacts=contacts)
        spec.extend([dict(id=i,remove=True) for i in (seat,lip)])
    key=f'S{base}'
    ref='S1692' if base==1788 else key
    q=read(ref)
    for sign in (-1,1):
        socket=cq.Solid.makeBox(.600*MM,.158*MM,.7*MM,(-1.325*MM,(sign*.263-.079)*MM,-.285*MM))
        q=q.cut(socket).clean()
    for x,r in ((-.437,.226),(.475,.215)):
        q=q.cut(wallhole(r,x,0))
    row(key,q,'7075-T6',2810,
        'Machine transverse reliefs between existing fastener bores. Deepen both mortises to 0.635 in, match drill through inserted J plates, tap far side. Preserve all three hole axes.',alias=ref,keepContacts=True)
    k=f'S{base+21}'
    pin=read('S1618')
    row(k,pin,ti,4430,'Replace short screw. Grip through both 0.158 in side plates and foot. Tap far tongue, keep threads outside shear planes and retain with threadlocker. Check 0.010 in tip protrusion.',
        '8-32 x 0.750 through both J tongues',alias='V28-J-PIN')
    stud=pin.rotate((0,0,0),(1,0,0),90 if base<1788 else -90).translate((-.955*MM,(-.37 if base<1788 else .37)*MM,.01*MM))
    assert stud.intersect(q).Volume()<.01
    for delta,sign in ((1,-1),(5,1)):
        plate=solids[f'S{(1604 if base<1788 else 1788)+delta}'].translate((-1.025*MM,sign*.263*MM,2.025*MM))
        assert plate.intersect(stud).Volume()<.01 and plate.intersect(q).Volume()<.01
print('Hooks',flush=True)
# Bearing tower. Face mill two pockets with continuous perimeter lands
# and solid pads around each seat or motor clamp.
blank=read('T0091')
base_face=max((f for f in blank.Faces() if f.geomType()=='PLANE' and f.Center().z>4),key=lambda f:f.Area())
wire,=base_face.outerWire().offset2D(-.13*MM)
tool=cq.Solid.extrudeLinear(wire,[],cq.Vector(0,0,-.16*MM))
for x,y,r in ((-.57925,2.46,.695),(.5891,.51,.695),(-.345,.63,.255),(-.835,.08,.255),(-.835,1.19,.255)):
    tool=tool.cut(bore(r,0,1,x,y))
shape=blank.cut(tool,tool.mirror('XY'))
for k in ('T0091','T0092'):
    row(k,shape,'7075-T6',2810,
        'Leave 0.130 in perimeter, full bearing bosses, full motor screw pads and 0.080 in pocket floor. Finish bores after pocket machining. Check shaft alignment in installed pair.',alias='T0091',keepContacts=True)

q=read('S1300')
for x,z,r in ((0,-.46,.495),(0,-1.175,.21)):
    q=q.cut(wallhole(r,x,z))
for k in ('S1300','S1304','S1308','S1409','S1413','S1417'):
    row(k,q,'7075-T6',2810,
        'Retain full 0.140 in bearing and base lands. Contour two reliefs between existing mounting bolts and sleeve. Ream liner seats after machining.',alias='S1300',keepContacts=True)

# Trim only the exposed middle of each telescope wall. Every internal
# slide face and full-thickness end remains intact. Positive and negative
# revisions must be distinct occurrence geometries.
light={}
reference_by_mesh={}
for e in spec:
    k=e['id']
    p=parts.get(k)
    if not p or p[1] not in ('Windowed telescope web','Perforated stage return'):
        continue
    web=p[1]=='Windowed telescope web'
    _,_,link,_,_,(x,y,z),a,*_=p
    assert a==[0,0,0]
    datum=(11.15 if link.startswith('Low') else 10.01)*math.copysign(1,y)
    side=1 if (y>datum if web else x>-.5) else -1
    previous=reference_by_mesh.setdefault(p[3],Path(e.get('file',k)).stem)
    alias=previous+('-P' if side>0 else '-N')
    if alias not in light:
        s=solids[previous] if previous in solids else read(previous)
        bb=s.BoundingBox()
        end=bb.zlen/(2*MM)-1.10
        span=(bb.xlen if web else bb.ylen)/(2*MM)-(.067 if web else .034)
        start=.026 if web else .032
        drop=.018 if web else .022
        outline=[(start+.10,-end),(start,-end),(start-drop,-end+.33),(start-drop,end-.33),
                 (start,end),(start+.10,end)]
        def point(t,z):
            return cq.Vector(*([i*MM for i in ((-span,side*t,z) if web else (side*t,-span,z))]))
        wire=cq.Wire.makePolygon([point(t,z)for t,z in outline],close=True)
        cutter=cq.Solid.extrudeLinear(wire,[],cq.Vector(2*MM*span,0,0) if web else cq.Vector(0,2*MM*span,0))
        q=one(s.cut(cutter).clean())
        assert q.Volume()<s.Volume()
        light[alias]=q
        cq.exporters.export(q,str(OUT/f'{alias}.step'))
        qa,=cq.importers.importStep(str(OUT/f'{alias}.step')).solids().vals()
        assert qa.isValid() and abs(q.Volume()-qa.Volume())<.01
        light[alias]=qa
    e.pop('stockOnly',None)
    e.update(file=f'{alias}.step',keepContacts=True,
        review='Custom · IM7-class axial CFRP co-cured into closed stages over a removable mandrel. Continuous corners and sliding lands. Drop outer field plies only, with 0.33 in transitions into 1.10 in solid ends. Seal all openings. Require coupon E1 >= 120 GPa and axial compression >= 500 MPa.')
    volumes[k]=light[alias].Volume()/MM**3

save('manifest.json',spec)
save('climb-volume.json',volumes)
print('Finished',len(spec),flush=True)
