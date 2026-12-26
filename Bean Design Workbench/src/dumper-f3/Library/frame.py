"""Machine F3 members from the exported FRCDesignLib WCP box tube.
Usage from Library: python frame.py (OCP and numpy).
Source axes: X=1 inch width, Y=2 inch height, Z=length, in OCC millimeters.
Keep the supplied hole phase on sides. Center cross cuts between hole rows.
"""
from pathlib import Path
import json
import numpy as np
from OCP.STEPControl import STEPControl_Reader,STEPControl_Writer,STEPControl_AsIs
from OCP.IFSelect import IFSelect_RetDone
from OCP.BRep import BRep_Tool
from OCP.TopLoc import TopLoc_Location
from OCP.TopAbs import TopAbs_FACE,TopAbs_SOLID,TopAbs_REVERSED
from OCP.TopExp import TopExp_Explorer
from OCP.TopoDS import TopoDS
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.BRepAlgoAPI import BRepAlgoAPI_Common,BRepAlgoAPI_Cut
from OCP.BRepPrimAPI import BRepPrimAPI_MakeBox,BRepPrimAPI_MakeCylinder
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.TopoDS import TopoDS_Compound
from OCP.BRep import BRep_Builder
from OCP.gp import gp_Pnt,gp_Dir,gp_Ax2
from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib
from OCP.GProp import GProp_GProps
from OCP.BRepGProp import BRepGProp
U=25.4
def it(shape,k):
    e=TopExp_Explorer(shape,k)
    while e.More():
        yield e.Current()
        e.Next()
def point(*xyz):return gp_Pnt(*(v*U for v in xyz))
def read(path):
    r=STEPControl_Reader()
    assert r.ReadFile(path)==IFSelect_RetDone
    r.TransferRoots()
    return r.OneShape()
def bounds(s):
    b=Bnd_Box();BRepBndLib.AddOptimal_s(s,b,False,False)
    return np.round(np.array([*b.CornerMin().Coord(),*b.CornerMax().Coord()])/U,6)
def drill(x,face,z,dia):
    # Through one wall only: +/- 1 is the top/bottom surface relative to the tube center.
    return BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,1.015*face,z),gp_Dir(0,-face,0)),dia*U/2,.11*U).Shape()
def machine(stock,kind,L,z0):
    if L<27:
        blank=BRepPrimAPI_MakeBox(point(-1,-2,z0-L/2),point(1,2,z0+L/2)).Shape()
        s=BRepAlgoAPI_Common(stock,blank).Shape()
    else:s=stock
    if kind!='beam':
        tools=TopoDS_Compound();builder=BRep_Builder();builder.MakeCompound(tools)
        for a in [-1,1]:
            if kind=='side':
                builder.Add(tools,drill(-.20,-1,z0+a*8.5,.252))
                builder.Add(tools,drill(.11,1,z0+a*8.18,.266))
            else:
                builder.Add(tools,drill(.20,-1,z0+a*8.8,.252))
                for y in (8.18,11.82):builder.Add(tools,drill(0,1,z0+a*y,.266))
        cut=BRepAlgoAPI_Cut(s,tools)
        assert cut.IsDone()
        s=cut.Shape()
    assert BRepCheck_Analyzer(s).IsValid() and len(list(it(s,TopAbs_SOLID)))==1
    assert np.allclose(bounds(s),[-.5,-1,z0-L/2,.5,1,z0+L/2])
    return s
def mesh(s,kind,z0):
    # 16 chords per stock bore. Never decimate the fitted hole walls.
    BRepMesh_IncrementalMesh(s,.115,False,.81,True)
    points=[];tri=[]
    for f in it(s,TopAbs_FACE):
        a=TopLoc_Location();tr=BRep_Tool.Triangulation_s(TopoDS.Face(f),a)
        n=len(points)-1;b=a.Transformation()
        for i in range(1,tr.NbNodes()+1):
            x,y,z=[v/U for v in tr.Node(i).Transformed(b).Coord()]
            points.append((z-z0,x,y) if kind=='side' else (-x,z-z0,y))
        reverse=f.Orientation()==TopAbs_REVERSED
        for i in range(1,tr.NbTriangles()+1):
            x,y,z=tr.Triangle(i).Get()
            tri.append((n+x,n+z,n+y) if reverse else (n+x,n+y,n+z))
    v,ix=np.unique((np.array(points)*1000).round(4),axis=0,return_inverse=True)
    t=ix[np.array(tri)]
    return [v.flatten().tolist(),t.flatten().tolist()]
def run():
    stock=read('Box.step')
    assert list(bounds(stock))==[-.5,-1,-27,.5,1,0]
    data={}
    for kind,L,z0 in [('side',27,-13.5),('cross',26,-13.25),('beam',25.8,-13.5)]:
        s=machine(stock,kind,L,z0)
        props=GProp_GProps();BRepGProp.VolumeProperties_s(s,props)
        print(kind,bounds(s),round(props.Mass()/U**3,5),'in³')
        w=STEPControl_Writer();w.Transfer(s,STEPControl_AsIs)
        path='frame_'+kind+'.step'
        assert w.Write(path)==IFSelect_RetDone
        check=read(path)
        assert BRepCheck_Analyzer(check).IsValid() and len(list(it(check,TopAbs_SOLID)))==1
        data[kind]=mesh(s,kind,z0)
        print(kind,len(data[kind][1])//3,'triangles')
    Path('frame.json').write_text(json.dumps(data,separators=(',',':')))
if __name__=='__main__':run()
