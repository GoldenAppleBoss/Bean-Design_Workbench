"""F3 frame cuts for transverse MK5n units and raised collector/shooter mounts."""
from frame import *
from OCP.BRepBuilderAPI import BRepBuilderAPI_MakeFace,BRepBuilderAPI_MakePolygon
from OCP.BRepPrimAPI import BRepPrimAPI_MakePrism
from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse
from OCP.gp import gp_Vec
import swerve
def cut(s,tool):return BRepAlgoAPI_Cut(s,tool).Shape()
def box(x,y,z,X,Y,Z):return BRepPrimAPI_MakeBox(point(x,y,z),point(X,Y,Z)).Shape()
def cylinder(x,y,z,r,length,d=(0,1,0)):
    return BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,y,z),gp_Dir(*d)),r*U,length*U).Shape()
def profile(poly,y0,y1):
    path=BRepBuilderAPI_MakePolygon()
    for x,z in poly:path.Add(point(x,y0,z))
    path.Close()
    return BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(path.Wire()).Face(),gp_Vec(0,(y1-y0)*U,0)).Shape()
def rail(stock,kind,L,station,lateral):
    # The SDS clamp shanks use the unmodified half-inch-pitch stock bores.
    origin=-13.5
    s=BRepAlgoAPI_Common(stock,box(-1,-2,origin-L/2,1,2,origin+L/2)).Shape()
    for i in (-1,1):s=cut(s,drill(lateral,-1,origin+i*station,.252))
    assert len(list(it(s,TopAbs_SOLID)))==1 and BRepCheck_Analyzer(s).IsValid()
    return {'mesh':mesh(s,kind,origin),'size':[L,1,2] if kind=='side' else [1,L,2]}
def panel(front):
    if front:
        y0,y1=12.66,12.90
        poly=[(8.63,6.17),(12.98,6.17),(12.98,9.62),(12.56,10.12),(11.32,10.12),(10.25,9.4),(8.63,6.44)]
        openings=[[(10.26,7.01),(12.31,7.01),(12.31,7.56),(11.27,7.56)]]
        mounting=[(12,9,.51),(9.17,6.48,.129),(12.60,6.48,.129),(10.02,9.06,.275)]
    else:
        y0,y1=12.8175,12.9945
        poly=[(-13.0,6.17),(-8.32,6.17),(-8.28,8.64),(-9.51,10.22),(-9.47,11.52),(-10.65,13.63),(-12.76,13.63),(-13.04,12.62)]
        openings=[[(-10.37,7.93),(-9.52,8.8),(-8.85,8.21),(-8.85,6.97),(-10.36,6.97),(-11.09,7.36)],[(-12.48,8.22),(-12.09,8.22),(-11.67,10.49),(-10.36,10.78),(-11.11,12.71),(-12.48,12.71)]]
        mounting=[(-10.65,9.33396,.568),(-11.82,7.74,.128),(-11.33,13.42,.128),(-12.05,13.42,.128),(-9.17,6.48,.129),(-12.60,6.48,.129)]
    s=profile(poly,y0,y1)
    for pts in openings:s=cut(s,profile(pts,12,14))
    for x,z,r in mounting:s=cut(s,cylinder(x,12,z,r,2))
    return s
def mount(front):
    x0=1 if front else -1
    y0=12.90 if front else 12.9945
    # The crossbar clears the vendor housing and its encoder cap. Threaded
    # feet register to the two SDS clamp studs on the outboard flange.
    s=box(8.67,y0,6.17,13.26,13.82,6.77)
    for x in [9,13]:
        leg=box(x-.26,13.265,3.9375,x+.26,13.82,6.17)
        s=BRepAlgoAPI_Fuse(s,leg).Shape()
        s=cut(s,cylinder(x,13.50,3.8,.103,.55,(0,0,1)))
    for x in [9.17,12.60]:s=cut(s,cylinder(x,12.5,6.48,.13,1.5))
    return s
def store(s,name):
    assert BRepCheck_Analyzer(s).IsValid() and len(list(it(s,TopAbs_SOLID)))==1,name
    b=bounds(s);center=(b[:3]+b[3:])/2
    v,t=swerve.tess(s,name)
    v=np.stack((v[:,0],v[:,2],-v[:,1]),axis=1)-center
    return {'mesh':[(v*1000).round(3).flatten().tolist(),t.flatten().tolist()],'center':center.tolist(),'size':(b[3:]-b[:3]).round(6).tolist()}
if __name__=='__main__':
    stock=read('Box.step')
    out={'side':rail(stock,'side',18.3,6.25,-.2),'cross':rail(stock,'cross',19.3,6.75,.2)}
    for f,name in [(True,'front'),(False,'rear')]:
        out[name]=store(panel(f),name)
        out[name+'Seat']=store(mount(f),name+'Seat')
    # Head faces inboard. Nose is 3/4 in with a low-profile 1/4 in cap.
    screw=BRepAlgoAPI_Fuse(cylinder(0,-.18,0,.171,.18),cylinder(0,0,0,.122,.75)).Shape()
    out['mountScrew']=store(screw,'mountScrew')
    lip=box(-.5,-.625,-.06,.07,.625,.06)
    lip=cut(lip,cylinder(-.30,0,-.12,.126,.24,(0,0,1)))
    out['latch']=store(lip,'latch')
    # Match the tapped X60 bolt circle. Use the actual three SDS mounting
    # stations at each hand, retaining additional holes for clocking.
    from math import pi,sin,cos
    disk=cylinder(0,0,-.095,1.139,.190,(0,0,1))
    disk=cut(disk,cylinder(0,0,-.15,.386,.3,(0,0,1)))
    for i in range(12):
        disk=cut(disk,cylinder(cos(i*pi/6),sin(i*pi/6),-.15,.105,.30,(0,0,1)))
    out['x60Spacer']=store(disk,'x60Spacer')
    Path('swerve_support.json').write_text(json.dumps(out,separators=(',',':')))
