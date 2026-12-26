"""Triangulate Onshape HTD pulleys, relieve original cheek profiles at each boss
and turn two shouldered half-inch-hex output shafts. Run from Library/.
"""
from frame import *
from OCP.BRepBuilderAPI import BRepBuilderAPI_MakePolygon,BRepBuilderAPI_MakeFace
from OCP.BRepPrimAPI import BRepPrimAPI_MakePrism
from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse
from OCP.gp import gp_Vec
from math import cos,sin,pi,sqrt
from collections import Counter
def facet(s,key,theta=.30):
    assert BRepCheck_Analyzer(s).IsValid() and len(list(it(s,TopAbs_SOLID)))==1
    BRepMesh_IncrementalMesh(s,.037,False,theta,True)
    pts=[];tri=[]
    for f in it(s,TopAbs_FACE):
        a=TopLoc_Location();tr=BRep_Tool.Triangulation_s(TopoDS.Face(f),a)
        n=len(pts)-1;b=a.Transformation()
        for i in range(1,tr.NbNodes()+1):
            x,y,z=[v/U for v in tr.Node(i).Transformed(b).Coord()]
            if key in ['P20','P24']:
                # Match the F3 half-inch hex convention, a vertex along +X.
                x,y=x*cos(pi/6)+y*.5,-x*.5+y*cos(pi/6)
                x,y,z=x,z,-y
            pts.append([x,y,z])
        reverse=f.Orientation()==TopAbs_REVERSED
        for i in range(1,tr.NbTriangles()+1):
            x,y,z=tr.Triangle(i).Get()
            tri.append((n+x,n+z,n+y) if reverse else (n+x,n+y,n+z))
    v,ix=np.unique((np.array(pts)*1000).round(4),axis=0,return_inverse=True)
    t=ix[np.array(tri)]
    print(key,len(v),len(t),v.min(axis=0),v.max(axis=0))
    return [v.flatten().tolist(),t.flatten().tolist()]
def polygon(loop,y):
    path=BRepBuilderAPI_MakePolygon()
    for x,z in loop:path.Add(point(x,y,z))
    path.Close()
    return path.Wire()
def cheek():
    # Freeze the original unrelieved F3 profile so a subsequent rebuild cannot
    # use an already machined cheek as its own stock.
    p=json.loads(Path('pulleys_stock.json').read_text(encoding='utf8'))
    v,t=p['mesh']
    v=np.array(v).reshape((-1,3))/1000
    t=np.array(t).reshape((-1,3))
    edges={}
    for tri in t[np.all(v[t,1]>.124,axis=1)]:
        for i,j in zip(tri,np.roll(tri,1)):
            if (j,i) in edges:del edges[j,i]
            else:edges[i,j]=True
    link=dict(edges.keys());loops=[]
    while link:
        i=next(iter(link));first=i;loop=[]
        while True:
            loop.append(v[i,[0,2]]);i=link.pop(i)
            if i==first:break
        loops.append(loop)
    loops.sort(key=lambda l:-np.ptp(np.array(l)[:,0]))
    print('cheek loops',list(map(len,loops)))
    f=BRepBuilderAPI_MakeFace(polygon(loops[0],-.125))
    for loop in loops[1:]:f.Add(polygon(loop,-.125))
    s=BRepPrimAPI_MakePrism(f.Face(),gp_Vec(0,.25*U,0)).Shape()
    assert BRepCheck_Analyzer(s).IsValid()
    for x,z in [(12,9),(22.5,6.05)]:
        tool=BRepPrimAPI_MakeCylinder(gp_Ax2(point(x-p['pos'][0],.025,z-p['pos'][2]),gp_Dir(0,1,0)),.846*U,.12*U).Shape()
        s=BRepAlgoAPI_Cut(s,tool).Shape()
        # Ream away the legacy 16/24-sided profile at the bearing seats.
        bore=BRepPrimAPI_MakeCylinder(gp_Ax2(point(x-p['pos'][0],-.15,z-p['pos'][2]),gp_Dir(0,1,0)),.481*U,.3*U).Shape()
        s=BRepAlgoAPI_Cut(s,bore).Shape()
    return s
def spindle(start,shoulder,tip,d):
    origin=(start+tip)*.5
    face=BRepBuilderAPI_MakeFace(polygon([(.5/sqrt(3)*cos(i*pi/3),.5/sqrt(3)*sin(i*pi/3)) for i in range(6)],shoulder-origin)).Face()
    bar=BRepPrimAPI_MakePrism(face,gp_Vec(0,(tip-shoulder)*U,0)).Shape()
    cyl=BRepPrimAPI_MakeCylinder(gp_Ax2(point(0,start-origin,0),gp_Dir(0,1,0)),d*U/2,(shoulder-start)*U).Shape()
    return BRepAlgoAPI_Fuse(bar,cyl).Shape()
def main():
    data={}
    for name in ('P20','P24'):
        data[name]=facet(read(name+'.step'),name,.4)
    data['cheek']=facet(cheek(),'cheek',.15)
    def cylinder(r):return BRepPrimAPI_MakeCylinder(gp_Ax2(point(0,-.14,0),gp_Dir(0,1,0)),r*U,.28*U).Shape()
    data['reducer']=facet(BRepAlgoAPI_Cut(cylinder(1.16),cylinder(.253)).Shape(),'reducer',.26)
    data['pickup']=facet(spindle(12.32,13.055,13.62125,.499),'pickup',.34)
    data['primer']=facet(spindle(12.23,12.493,13.06125,.49),'primer',.34)
    Path('pulleys.json').write_text(json.dumps(data,separators=(',',':')))
if __name__=='__main__':main()
