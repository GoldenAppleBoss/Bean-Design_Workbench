"""R4D outer WCP-2057 support. SI drawings use mm and g here.
Coordinates are the original booster frame, +Z from gear to flywheel.
Thread engagement shown at nominal diameter. Drill 3.3 mm before tapping M4x0.7.
"""
import build123d as b
from math import sqrt,cos,sin,pi

AL=.00270
AL7075=.00281
STEEL=.00785
FACE=32.79375
BACK=39.14375
SEAT=33.58750
CAP=39.14248
MID=(BACK+FACE)/2
def box(x0,x1,y0,y1,z0,z1):
    return b.Solid.make_box(x1-x0,y1-y0,z1-z0).translate((x0,y0,z0))
def rod(r,z0,z1):
    return b.Solid.make_cylinder(r,z1-z0,b.Plane((0,0,z0)))
def hexstock(flat,z0,z1):
    p=[(flat/sqrt(3)*cos(i*pi/3),flat/sqrt(3)*sin(i*pi/3),z0) for i in range(6)]
    return b.Solid.extrude(b.Face(b.Wire.make_polygon(p,close=True)),(0,0,z1-z0))
def at_side(q,side,x,z):
    return q.rotate(b.Axis.X,-side*90).translate((x,0,z))
def emitted(add,name,shape,source,kind,density=AL,mass=None):
    assert len(shape.solids())==1,name
    add(name,shape.solids()[0],source,kind,shape.volume*density if mass is None else mass)
def install(tag,side,add,old):
    assert side in (-1,1)
    # Flip the catalog bearing. The flange seats on the flywheel side.
    bearing=old('flanged bearing').rotate(b.Axis.Y,180).translate((0,0,12.95))
    emitted(add,'outboard bearing',bearing,'WCP-2057','catalog',mass=9.979)
    # 1-1/4 x 1/4 bar. One recess on the flange side. The other face is
    # full thickness at the tapped edge. Keep 8.825 mm of thread per end.
    y0,y1=sorted((-15*side,39.5*side))
    plate=box(-15.875,15.875,y0,y1,FACE,BACK)
    plate=plate.cut(rod(11.125,FACE-.1,BACK+.1),rod(12.40,FACE-.1,SEAT))
    # 1/8 stock in the pre-azimuth vertical frame. Leave the top and bottom
    # lands continuous for joining to the bridge and sill.
    t,u=sorted((side*142.5,side*145.675))
    raw=box(12,86,t,u,467.05,549)
    raw=raw.cut(box(11,28,t-1,u+1,505,550))
    for x,z,r in [(26,482,10.31875),(51,482,10.31875)]+[(x,z,7.9375) for x in (39,57,75) for z in (517,537)]:
        raw=raw.cut(at_side(rod(r,142,146),side,x,z))
    stay=raw.translate((-43,-side*103,-492)).rotate(b.Axis.Y,-99)
    for x in (-10.,10.):
        # Cap screws pass through 4.5 mm clearance, M4 nominal male and female
        # geometry with pilot relief beyond the end of each screw.
        stay=stay.cut(at_side(rod(2.25,39.,43.),side,x,MID))
        plate=plate.cut(at_side(rod(2.,29.9,40.),side,x,MID),at_side(rod(1.65,28.,30.),side,x,MID))
        screw=rod(2,30.675,42.675).fuse(rod(3.5,42.675,46.675)).cut(hexstock(3.,44.675,47))
        emitted(add,'outboard M4 '+str(int(x)),at_side(screw,side,x,MID),'ISO 4762 M4x12','nominal threaded steel',STEEL)
    emitted(add,'stay',stay,'6061-T6 3.175 mm sheet','straight saw, drill, weld to bridge and sill')
    emitted(add,'outboard rail',plate,'6061-T6 31.75 x 6.35 bar','saw, bore, spotface and tap')
    # Replace the previous short tapped end. Full-length flats match both
    # inner races. A 0.20 mm axial recess leaves the bolt on the race.
    section=hexstock(12.65,17.4,CAP-.20).intersect(rod(6.865,17.4,CAP-.20))
    extension=section[0] if isinstance(section,list) else section
    shaft=old('output axle').fuse(extension)
    shaft=shaft.cut(rod(2.,CAP-11,CAP+.1),rod(1.65,CAP-13,CAP-10.8)).clean()
    # Retain on the hex gear end face rather than bottoming on the axle.
    shaft=shaft.cut(rod(3.,-42.10,-41.75))
    washer=rod(3.,-42.45,-41.95).cut(rod(1.35,-42.6,-41.8))
    emitted(add,'pinion washer',washer,'M2.5 6 OD x 0.5 washer','nominal steel',STEEL)
    screw=rod(2.25,-44.95,-42.45).fuse(rod(1.25,-42.45,-34.45))
    screw=screw.cut(hexstock(2.,-45.10,-43.65))
    emitted(add,'pinion screw',screw,'M2.5 x 8 socket head','nominal steel threaded',STEEL)
    hub=old('stepped hub')
    emitted(add,'stepped hub',hub,'7075 spline to 5mm AF','broach spline and flats',AL7075)
    emitted(add,'output axle',shaft,'7075 stepped hex stock','turn flats, M4x0.7 tapped end',AL7075)
    spacer=rod(7.9375,28.7,32.).cut(hexstock(12.76,28.6,32.1))
    emitted(add,'outboard spacer',spacer,'6061 1/2 in hex spacer','face to length')
    screw=old('flywheel screw').translate((0,0,CAP-28.7)).cut(hexstock(3.,CAP+.7,CAP+2.9))
    emitted(add,'flywheel screw',screw,'M4 x 10 flange','nominal steel threaded',STEEL)

