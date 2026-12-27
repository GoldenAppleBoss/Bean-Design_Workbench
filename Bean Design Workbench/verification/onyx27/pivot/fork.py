"""Build a removable two-point clevis arm on the stock Citrus cheek holes.
    python fork.py <lean-citrus> <out>
All dimensions in inches. Solids placed in the stowed assembly, in mm.
"""
from pathlib import Path
import math,json,sys
import cadquery as cq
source,out=map(Path,sys.argv[1:3])
out.mkdir(parents=True,exist_ok=True)
x,z=-12.36,10.94
holes=[(-12.29171747,14.75035193),(-11.50088891,16.08595851)]
inner=13.11122047244+.0625
outer=13.449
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
    def add(k,b,name,mat,rho,review,fixed=False,color='#BCC5CE'):
        b=mirror(b).clean()
        assert len(b.Solids())==1 and b.Volume()>0 and b.isValid(),k
        b.exportStep(str(out/(k+'.step')))
        rows.append(dict(id=k,description=name,material=mat,density=rho,link='Frame' if fixed else 'Tray',subsystem='A09',
                         pos=[0]*3,rot=[0]*3,color=color,file=k+'.step',review=review))
    k='DR-MOUNT'+side+'-0'
    post=mirror(cq.importers.importStep(str(source/(k+'.step'))).val())
    land=next(f for f in post.Faces() if abs(f.BoundingBox().zmin/25.4-11.78)<1e-5 and f.BoundingBox().zmax>14*25.4 and f.Center().x<-11.9*25.4)
    b=land.BoundingBox()
    def stop(h):return (b.xmin+b.xlen*(25.4*h-b.zmin)/b.zlen)/25.4
    post=post.fuse(cyl(x,z,.443,10.365,10.615))
    post=post.cut(cyl(x,z,.3125,10.34,12.69))
    # Clearance for H0102/H0092, including pulley flanges.
    post=post.cut(cyl(-11.35,9.22,.706,10.33,10.95))
    if side=='L':
        a,h=-12.13427009,7.682221475
        post=post.fuse(cyl(a,h,.44,10.365,10.545)).cut(cyl(a,h,.3125,10.35,10.56))
    add(k,post,'Twin-seat pivot tower with integral stowed stop','6061-T6',2700,
        'Finish line-bore both seats after joining. Preserve stop flat. Tap lower drive entry on L 5/8-24 before housing installation.',True)
    for a,k in [(10.365,'DR-BUSH'+side+'-0'),(12.4,'P30-OUT-'+side)]:
        add(k,cyl(x,z,.3125,a,a+.25).cut(cyl(x,z,.251,a-.01,a+.26)),'Pivot plain bearing 1/2 x 5/8 x 1/4','SAE 841 bronze',6600,
            'Nominal press seat. Size housing to selected bushing and gauge installed .502 bore on a common mandrel.',True,'#C5A26C')
    # Single stock plate extends to the second original bore. Keep the long
    # machined stop flat unrounded and provide runout beyond its upper end.
    path=[(-12.94,10.92),(-12.79,10.56),(-12.52,10.42),(-12.19,10.42),
          (-11.91,10.64),(-11.84,10.97),(stop(11.72),11.72),(stop(14.15),14.15),
          (-11.02,15.89),(-11.02,16.28),(-11.32,16.55),(-11.72,16.55),
          (-12.91,14.96)]
    blade=flat(path,inner,outer)
    blade=cq.Workplane(obj=blade).edges('|Y').fillet(25.4*.115).val()
    blade=blade.cut(hexagon(x,z,.3755,13.1,13.5))
    for i,(cx,cz) in enumerate(holes):
        blade=blade.cut(cyl(cx,cz,.1285,13.1,13.5))
        # Nominal thread envelopes. Thread detail omitted.
        bolt=cyl(cx,cz,.125,outer-1.0,outer).fuse(cyl(cx,cz,.1875,outer,outer+.25))
        bolt=bolt.cut(hexagon(cx,cz,.1875,outer+.124,outer+.28))
        add('P30-SHCS-'+side+str(i),bolt,'1/4-28 x 1 socket head cap screw','Alloy steel',7850,
            'Nominal major diameter. Select partially threaded or fully threaded socket screw with at least .44 threaded end. Head outboard.',False,'#84929D')
        washer=cyl(cx,cz,.3125,12.815,12.875).cut(cyl(cx,cz,.133,12.8,12.9))
        add('P30-WASH-'+side+str(i),washer,'1/4 in load spread washer, .625 OD x .060','Stainless steel',7900,
            'Under nut on composite. Isolate and seal exposed fiber edges.',False,'#84929D')
        nut=hexagon(cx,cz,.4375,12.565,12.815).cut(cyl(cx,cz,.125,12.55,12.89))
        add('P30-NUT-'+side+str(i),nut,'1/4-28 thin all-metal locknut, 7/16 AF','Steel',7850,
            'Seat on washer. Check full prevailing thread engagement after tightening, then mark.',False,'#84929D')
    add('DR-LINK'+side+'-0',blade,'Two-bolt broached intake pivot arm','7075-T6',2810,
        'Fit AF .3755 to spindle, deburr broach. Match both existing .257 bores. Blue-check the stop face and shim axial play.')
    rows.append(dict(id='DR-DOWEL'+side+'-0',remove=True))
(out/'manifest.json').write_text(json.dumps(rows,indent=1)+'\n',encoding='utf8')
