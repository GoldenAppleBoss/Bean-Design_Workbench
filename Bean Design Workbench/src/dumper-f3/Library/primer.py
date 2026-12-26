"""Generate F3 primer meshes directly from two native FRCDesignLib solids.
The bearing washers and races are F3 packaging geometry, not catalog parts.
Source axes align, so both use the same proper rotation from +Z to +Y.
"""
from rollers import *
def compliant_mesh(s):
    valid(s)
    BRepMesh_IncrementalMesh(s,.135,False,.265,True)
    points=[];tri=[]
    for f in it(s,TopAbs_FACE):
        a=TopLoc_Location()
        tr=BRep_Tool.Triangulation_s(TopoDS.Face(f),a)
        b=a.Transformation();n=len(points)-1
        for i in range(1,tr.NbNodes()+1):
            x,y,z=tr.Node(i).Transformed(b).Coord()
            points.append([x,z,-y])
        reverse=f.Orientation()==TopAbs_REVERSED
        for i in range(1,tr.NbTriangles()+1):
            x,y,z=tr.Triangle(i).Get()
            tri.append((n+x,n+z,n+y) if reverse else (n+x,n+y,n+z))
    v,ix=np.unique((np.array(points)*1000/U).round(4),axis=0,return_inverse=True)
    return [v.flatten().tolist(),ix[np.array(tri)].flatten().tolist()]
def inner():
    path=BRepBuilderAPI_MakePolygon()
    for i in range(6):
        a=pi*i/3;path.Add(point(.504*cos(a)/sqrt(3),.504*sin(a)/sqrt(3),-.15))
    path.Close()
    opening=BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(path.Wire()).Face(),gp_Vec(0,0,.3*U)).Shape()
    return BRepAlgoAPI_Cut(cylinder(.706,-.09,.09),opening).Shape()
def build():
    wheel,shaft=read('AM225.step'),read('Hex.step')
    assert np.allclose(bounds(wheel),[-1.125,-1.125,-.5,1.125,1.125,.5])
    assert np.allclose(bounds(shaft),[-.270669,-.25,-26.92,.270669,.25,0])
    # All stock flats and factory openings remain unmodified. Only the shaft
    # origin changes, to place the center of its length on the robot Y datum.
    # 48 divisions across the OD. The compliant slots keep their true
    # boundaries without tessellating every repeated tire at display zoom.
    parts=dict(wheel=compliant_mesh(wheel),shaft=facet(shaft,-13.46),
               outer=facet(ring(1.110,.950,.18)),seal=facet(ring(.948,.708,.17)),inner=facet(inner()))
    for key,(v,t) in parts.items():
        a=np.array(v).reshape((-1,3))
        print(key,len(t)//3,'triangles',a.min(axis=0),a.max(axis=0))
    Path('primer.json').write_text(json.dumps(parts,separators=(',',':')))
if __name__=='__main__':build()
