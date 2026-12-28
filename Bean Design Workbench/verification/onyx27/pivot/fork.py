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
    # The entire torque plate comes from one sheet. Leave a .075 skin
    # and full-depth ribs running between pivot, abutment and cheek pads.
    path=[(-12.96,10.36),(-11.70,10.36),(-9.96,11.68),(-9.96,14.15),
          (-9.085,18.92),(-9.085,21.575),(-9.95,21.575),(-12.96,15.08)]
    def rounded(p,r,lo=outer-.3,hi=outer+.03):
        return cq.Workplane(obj=flat(p,lo,hi)).edges('|Y').fillet(25.4*r).val()
    blade=rounded(path,.265,inner,outer)
    # An integral bumper seat machined on the same blank. Draw in the
    # deployed side view, then rotate back to the fixture coordinates.
    # .60 inside radius leaves relief around the .54 nominal bumper roll.
    def deployed(u,h):
        a=2.445
        return mm(x+math.cos(a)*(u-x)+math.sin(a)*(h-z),
                  z-math.sin(a)*(u-x)+math.cos(a)*(h-z))
    # Keep the back edge within the stowed frame. The R.100 tangent
    # starts at the hem land and blends to a 55 degree line into the web.
    def blend(degrees):
        a=math.radians(degrees)
        return deployed(-15.270+.10*math.sin(a),6.720-.10*math.cos(a))
    t=math.radians(55)
    saddle=(cq.Workplane('XZ',origin=mm(0,outer,0))
        .moveTo(*deployed(-15.270+.10*math.sin(t)+.68,6.720-.10*math.cos(t)+.68*math.tan(t)))
        .lineTo(*blend(55))
        .threePointArc(blend(27.5),blend(0))
        .lineTo(*deployed(-15.69,6.62))
        .threePointArc(deployed(-15.69-.60/math.sqrt(2),6.02+.60/math.sqrt(2)),deployed(-16.29,6.02))
        .threePointArc(deployed(-16.334,5.914),deployed(-16.44,5.87))
        .lineTo(*deployed(-16.67,5.87))
        .lineTo(*deployed(-17.70,6.095))
        .lineTo(*deployed(-17.00,6.80))
        .close().extrude(.375*25.4).val())
    blade=blade.fuse(saddle).clean()
    pockets=[
      ([(-11.72,10.75),(-10.32,11.81),(-10.32,13.25),(-11.94,11.33)],.12),
      ([(-12.57,11.49),(-12.02,11.60),(-10.44,13.54),(-12.57,14.27)],.12),
      ([(-12.00,14.36),(-10.27,13.76),(-10.25,14.55),(-11.08,15.76)],.13),
      ([(-10.15,14.85),(-9.48,18.55),(-11.10,16.16)],.09),
      ([(-11.39,16.60),(-10.98,16.55),(-9.68,18.81),(-10.36,18.81)],.10),
      ([(-12.37,15.14),(-12.03,15.03),(-11.58,15.70),(-11.96,15.80)],.075)]
    for i,(points,r) in enumerate(pockets):
        if i<3:
            # Thicker land and broader ribs at the root for lateral bending.
            u,w=[sum(k)/len(points) for k in zip(*points)]
            points=[(u+.75*(cx-u),w+.75*(cz-w)) for cx,cz in points]
        blade=blade.cut(rounded(points,r,outer-(.15 if i<3 else .30)))
    blade=blade.cut(hexagon(x,z,.3755,inner-.01,outer+.01))
    # Existing holes in both cheeks, guards and the inboard three-hole brackets.
    for i,(cx,cz,face,length) in enumerate([
        (-9.550033369,19.385513720,12.0,1.5),(-9.548181301,20.260511760,12.375,1.125),
        (-9.546329232,21.135509799,12.75,.75)],2):
        blade=blade.cut(cyl(cx,cz,.094,inner-.01,outer+.01))
        screw=cyl(cx,cz,.094,face,face+length).fuse(cyl(cx,cz,.15625,face-.19,face))
        screw=screw.cut(hexagon(cx,cz,.15625,face-.20,face-.09))
        add('P30-SHCS-'+side+str(i),screw,f'10-32 x {length:g} socket screw, long lap {side}{i}','Alloy steel',7850,
            'Insert from inside the bracket before the rollers. Tap 10-32 through the arm only. Nominal thread envelope, check full seat and preload.', '#84929D')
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
    add('DR-LINK'+side+'-0',blade,'Ribbed intake side plate, 3/8 stock with integral bumper seat','7075-T6',2810,
        'Fit AF .3755 to spindle, deburr broach. Use both .257 bores plus the three existing rear bores. Blue-check the stow stop and deployed bumper land and shim axial play.')
    rows.append(dict(id='DR-DOWEL'+side+'-0',remove=True))
for k in ('DR-E248B10-0','DR-E248B19-0'):
    rows.append(dict(id=k,stockOnly=True,description='Citrus three-hole cheek bracket, tapped arm seat',
        material='6061-T6',density=2700,review='Structural stock specified for this revision. Retain the original solid, bore pattern and stepped seats. Isolate the composite interface.'))
(out/'manifest.json').write_text(json.dumps(rows,indent=1)+'\n',encoding='utf8')
