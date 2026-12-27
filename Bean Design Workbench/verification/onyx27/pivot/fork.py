"""Machine mirrored pivot arms from 3/8 in 7075-T6 plate.
    python fork.py <out>
Nominal hardware and thread envelopes. Coordinates in stowed inches,
exported as STEP solids in millimetres. The towers and bushings are
supplied by the stationary frame build.
"""
from pathlib import Path
import math,json,sys
import cadquery as cq
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
x,z=-12.36,10.94
holes=[(-12.29171747,14.75035193),(-11.50088891,16.08595851)]
inner=13.11122047244+.0625
outer=inner+.375
rows=[]
def mm(*vs): return tuple(v*25.4 for v in vs)
def cyl(cx,cz,r,lo,hi):
    return cq.Solid.makeCylinder(r*25.4,(hi-lo)*25.4,mm(cx,lo,cz),(0,1,0))
def flat(points,lo,hi):
    return cq.Workplane('XZ',origin=mm(0,hi,0)).polyline([mm(*p) for p in points]).close().extrude((hi-lo)*25.4).val()
def hexagon(cx,cz,af,lo,hi):
    return flat([(cx+af*math.cos(i*math.pi/3)/math.sqrt(3),cz+af*math.sin(i*math.pi/3)/math.sqrt(3)) for i in range(6)],lo,hi)

for side in 'LR':
    def mirror(s):return s if side=='L' else s.mirror('XZ')
    def add(k,b,name,mat,rho,review,color='#BCC5CE'):
        b=mirror(b).clean()
        assert len(b.Solids())==1 and b.Volume()>0 and b.isValid(),k
        b.exportStep(str(out/(k+'.step')))
        rows.append(dict(id=k,description=name,material=mat,density=rho,link='Tray',subsystem='A09',
                         pos=[0]*3,rot=[0]*3,color=color,file=k+'.step',review=review))
    # 1.500 in straight web, from the pivot through the machined stop.
    # Continue the flat beyond Z=14.03, then flare to the upper Citrus hole.
    path=[(-12.96,10.36),(-11.46,10.36),(-11.46,14.20),
          (-10.98,15.78),(-10.98,16.61),(-11.79,16.61),(-12.96,15.10)]
    blade=flat(path,inner,outer)
    blade=cq.Workplane(obj=blade).edges('|Y').fillet(25.4*.28).val()
    blade=blade.cut(hexagon(x,z,.3755,inner-.01,outer+.01))
    for i,(cx,cz) in enumerate(holes):
        blade=blade.cut(cyl(cx,cz,.1285,inner-.01,outer+.01))
        # Low button profile leaves side-panel clearance. ASME-style nominal
        # envelope with 5/32 in socket. No thread or drive-fillet details.
        shank=cyl(cx,cz,.125,outer-1.125,outer)
        rim=cyl(cx,cz,.21875,outer,outer+.027)
        dome=cq.Solid.makeCone(.21875*25.4,.130*25.4,.105*25.4,mm(cx,outer+.027,cz),(0,1,0))
        bolt=shank.fuse(rim,dome).cut(hexagon(cx,cz,.15625,outer+.05,outer+.14))
        add('P30-SHCS-'+side+str(i),bolt,'1/4-28 x 1-1/8 button socket screw','Alloy steel',7850,
            'Nominal thread. At least .50 in threaded end, low head outboard, inspect panel clearance.', '#84929D')
        washer=cyl(cx,cz,.3125,12.815,12.875).cut(cyl(cx,cz,.133,12.8,12.9))
        add('P30-WASH-'+side+str(i),washer,'1/4 in load spread washer, .625 OD x .060','Stainless steel',7900,
            'Under nut on composite. Isolate and seal exposed fiber edges.','#84929D')
        nut=hexagon(cx,cz,.4375,12.565,12.815).cut(cyl(cx,cz,.125,12.55,12.89))
        add('P30-NUT-'+side+str(i),nut,'1/4-28 thin all-metal locknut, 7/16 AF','Steel',7850,
            'Seat on washer. Check full prevailing thread engagement after tightening, then mark.','#84929D')
    add('DR-LINK'+side+'-0',blade,'3/8 in plate intake pivot arm, 1-1/2 in web','7075-T6',2810,
        'Fit AF .3755 to spindle, deburr broach. Match both existing .257 bores. Blue-check the stop face and shim axial play.')
    rows.append(dict(id='DR-DOWEL'+side+'-0',remove=True))
(out/'manifest.json').write_text(json.dumps(rows,indent=1)+'\n',encoding='utf8')
