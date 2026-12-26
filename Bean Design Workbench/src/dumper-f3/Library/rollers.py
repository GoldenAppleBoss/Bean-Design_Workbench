"""Cut and rebase three F3 WCP tubes and machine their mating geometry.
Run from Library, using OCCT in millimeters. Dimensions below are in inches.
"""
from frame import *
from OCP.BRepBuilderAPI import BRepBuilderAPI_MakePolygon,BRepBuilderAPI_MakeFace
from OCP.BRepPrimAPI import BRepPrimAPI_MakePrism
from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse
from OCP.gp import gp_Vec
from math import pi,cos,sin,sqrt
def cylinder(d,start,end):
    return BRepPrimAPI_MakeCylinder(gp_Ax2(point(0,0,start),gp_Dir(0,0,1)),d*U/2,(end-start)*U).Shape()
def ring(od,id,length):
    return BRepAlgoAPI_Cut(cylinder(od,-length/2,length/2),cylinder(id,-length/2-.1,length/2+.1)).Shape()
def cap_screw():
    # Three-quarter-inch shoulder through the existing 0.246 cheek hole,
    # with a 1/8 AF socket, seated against the outboard cheek.
    head=cylinder(.322,.345,.405)
    shank=cylinder(.19,-.405,.345)
    path=BRepBuilderAPI_MakePolygon()
    for i in range(6):
        a=pi*i/3
        path.Add(point(.125*cos(a)/sqrt(3),.125*sin(a)/sqrt(3),.362))
    path.Close()
    cutout=BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(path.Wire()).Face(),gp_Vec(0,0,.07*U)).Shape()
    return BRepAlgoAPI_Cut(BRepAlgoAPI_Fuse(head,shank).Shape(),cutout).Shape()
def valid(s):
    assert BRepCheck_Analyzer(s).IsValid() and len(list(it(s,TopAbs_SOLID)))==1
def facet(s,center=0):
    valid(s)
    # Retain a common 72-sided phase at sleeve-to-tube contact.
    BRepMesh_IncrementalMesh(s,.085,False,.175,True)
    pts=[];tri=[]
    for f in it(s,TopAbs_FACE):
        a=TopLoc_Location();tr=BRep_Tool.Triangulation_s(TopoDS.Face(f),a)
        n=len(pts)-1;b=a.Transformation()
        for i in range(1,tr.NbNodes()+1):
            x,y,z=[v/U for v in tr.Node(i).Transformed(b).Coord()]
            pts.append([x,z-center,-y])
        reverse=f.Orientation()==TopAbs_REVERSED
        for i in range(1,tr.NbTriangles()+1):
            x,y,z=tr.Triangle(i).Get()
            tri.append((n+x,n+z,n+y) if reverse else (n+x,n+y,n+z))
    v,ix=np.unique((np.array(pts)*1000).round(4),axis=0,return_inverse=True)
    faces=ix[np.array(tri)]
    return [v.flatten().tolist(),faces.flatten().tolist()]
def build():
    stock=read('Round26.step')
    valid(stock)
    assert list(bounds(stock))==[-.625,-.625,-26,.625,.625,0]
    items={}
    for name,length in [('pickup_tube',25.4),('kicker',25.8),('hood_2',25.64)]:
        z=-13
        cut=BRepPrimAPI_MakeBox(point(-1,-1,z-length/2),point(1,1,z+length/2)).Shape()
        s=BRepAlgoAPI_Common(stock,cut).Shape()
        valid(s)
        expected=[-.625,-.625,z-length/2,.625,.625,z+length/2]
        assert np.allclose(bounds(s),expected)
        props=GProp_GProps();BRepGProp.VolumeProperties_s(s,props)
        actual=props.Mass()/U**3
        expected_volume=pi*(.625**2-.5625**2)*length
        assert abs(expected_volume-actual)<1e-6
        writer=STEPControl_Writer();writer.Transfer(s,STEPControl_AsIs)
        path='rollers_'+name+'.step';assert writer.Write(path)==IFSelect_RetDone
        reopened=read(path);valid(reopened);assert np.allclose(bounds(reopened),expected)
        items[name]=facet(s,z)
        print(name,length,round(actual,6),'cubic inches')
    for name,od,bore,length in [
        ('pickupSkin',2.75,1.25,25.4/12-.024),('pickupSpacer',2.6125,1.25,.024),
        ('hoodSkin',1.5,1.25,25.62/8-.024),('hoodSpacer',1.425,1.25,.024),
        ('pickupPlug',1.122,.504,.596),('hoodPlug',1.122,.444,.66),
        ('kickerPlug',1.122,.194,.5)]:
        items[name]=facet(ring(od,bore,length))
    items['kickerScrew']=facet(cap_screw())
    Path('rollers.json').write_text(json.dumps(items,separators=(',',':')))
if __name__=='__main__':build()
