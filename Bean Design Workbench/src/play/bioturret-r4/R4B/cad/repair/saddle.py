"""R4D roll-formed outer race saddles, mm. Install bolts upside down before bonding the head.
Do not drill the hardened races. Bearing bond and rolled-strip process need physical qualification.
"""
import math
import build123d as b

# 60 degree length cut from an edge-rolled 5/8 x 1/8 flat bar. No radial tabs.
OUT,WIDTH=157.20,15.875
LAND=156.45
INNER=OUT-WIDTH
ARC=60.
BOTTOM,FACE,RELIEF,TOP=454.35,454.525,455.15,457.70
# Spans avoid the gear and motor rail welds. The bushing and M3 thread sit
# entirely on stock. Frame coordinates before the common 180 degree rotation.
ANCHORS=((-42,140),(0,145.10),(42,140))

def cyl(x,y,r,z0,z1):
    return b.Solid.make_cylinder(r,z1-z0,b.Plane(origin=(x,y,z0)))

def arc(side,ri,ro,z0,z1):
    s=b.Solid.make_cylinder(ro,z1-z0,b.Plane(origin=(0,0,z0)),angle=ARC)
    return s.cut(cyl(0,0,ri,z0-1,z1+1)).rotate(b.Axis.Z,side*90-ARC/2)

def fastener(x,y):
    # Nominal M3x10 90 degree CSK screw with 2 mm hex key and 4.5 mm thread in the sill.
    z=RELIEF+.05
    head=b.Solid.make_cone(3.,1.5,1.5,b.Plane(origin=(x,y,z)))
    shaft=cyl(x,y,1.5,z+1.5,z+10)
    rr=2/math.sqrt(3)
    points=[(x+rr*math.cos(i*math.pi/3),y+rr*math.sin(i*math.pi/3),z-.1) for i in range(6)]
    recess=b.Solid.extrude(b.Face(b.Wire.make_polygon(points,close=True)),(0,0,1.20))
    return head.fuse(shaft).cut(recess)

def install(stack,tag,side):
    assert side in (-1,1)
    def orient(q):return stack.around(q,180)
    def push(desc,q,source,how,d=.0027):
        assert len(q.solids())==1 and q.is_valid,desc
        stack.push(tag+' '+desc,orient(q),source,tag+' race saddle',how,g=q.volume*d)
    y0,y1=sorted((136*side,148.85*side))
    sill=stack.rail(-49,52,y0,y1,460.7,467.05)
    bar=arc(side,INNER,OUT,FACE,TOP).cut(cyl(0,0,155.7,FACE-1,RELIEF))
    for i,(x,Y) in enumerate(ANCHORS):
        y=Y*side
        # Drill/tap before welding to the 1/4 inch WCP rail. Threads depicted
        # as shared major diameters. A 0.8 mm blind reserve leaves 1.05 mm cap.
        sill=sill.cut(cyl(x,y,1.5,460.50,466.00))
        sink=b.Solid.make_cone(3.15,1.60,1.55,b.Plane(origin=(x,y,RELIEF-.10)))
        bar=bar.cut(cyl(x,y,1.65,RELIEF-.25,TOP+.25)).cut(sink)
        spacer=cyl(x,y,3.5,TOP,460.7).cut(cyl(x,y,1.65,TOP-.1,460.8))
        push('saddle spacer '+str(i),spacer,'7 x 3.3 x 3 mm aluminum spacer','stock tube, face and drill')
        push('saddle screw '+str(i),fastener(x,y),'DIN 7991 M3x10','nominal steel, CSK from below before bonding',.00785)
    push('race strap',bar,'6061 5/8 x 1/8 flat','edge-roll, saw 60 deg, rebate inner land, drill and countersink')
    push('race bond',arc(side,LAND,OUT,BOTTOM,FACE),'structural epoxy, grade pending','0.175 mm bond to outer race only, qualify peel, impact and runout',.00125)
    stack.saw(tag+' sill',orient(sill),'three M3 blind taps below, welded to upright and bearing rail above')
