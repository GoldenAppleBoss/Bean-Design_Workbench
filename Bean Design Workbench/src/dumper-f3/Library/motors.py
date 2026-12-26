"""Create shared, inch-scale motor display meshes from FRCDesignLib Onshape AP242 exports.
Run from this directory with OCP and numpy. The .step files remain unchanged.
"""
from motors_probe import *
from OCP.BRep import BRep_Tool,BRep_Builder
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS_Shape
from OCP.TopAbs import TopAbs_REVERSED
from OCP.BRepMesh import BRepMesh_IncrementalMesh
import numpy as np, json
from collections import Counter,defaultdict
def source(model):
 h=TopoDS_Shape()
 path='motors_'+model+'.brep'
 if not Path(path).exists():
  r=STEPControl_Reader();r.ReadFile(model+'.step');r.TransferRoots()
  sew=BRepBuilderAPI_Sewing(.002);sew.Add(r.OneShape());sew.Perform();h=sew.SewedShape()
  BRepTools.Write_s(h,path)
 else:BRepTools.Read_s(h,path,BRep_Builder())
 return max(it(h,TopAbs_SHELL),key=lambda s:len(list(it(s,TopAbs_FACE))))
def triangulate(sh):
 BRepMesh_IncrementalMesh(sh,.085,False,.43,True)
 v=[];t=[]
 for f in it(sh,TopAbs_FACE):
  a=TopLoc_Location()
  tr=BRep_Tool.Triangulation_s(TopoDS.Face(f),a)
  if tr is None:continue
  n=len(v)-1;b=a.Transformation()
  for i in range(1,tr.NbNodes()+1):v.append(tr.Node(i).Transformed(b).Coord())
  reverse=f.Orientation()==TopAbs_REVERSED
  for i in range(1,tr.NbTriangles()+1):
   x,y,z=tr.Triangle(i).Get()
   t.append((n+x,n+z,n+y) if reverse else (n+x,n+y,n+z))
 return np.array(v)/25.4,np.array(t)
def clean(v,t):
 v,ix=np.unique(v.round(6),axis=0,return_inverse=True);t=ix[t]
 t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]
 t=t[np.unique(np.sort(t,axis=1),axis=0,return_index=True)[1]]
 return v,t
def inspect(v,t):
 c=Counter(tuple(sorted((a,b))) for f in t for a,b in zip(f,[f[1],f[2],f[0]]))
 print(len(v),len(t), Counter(c.values()))
 for n in [1,3,4]:
  p=[(i,j) for (i,j),k in c.items() if k==n]
  if p:print(n,len(p),v[p].min(axis=(0,1)),v[p].max(axis=(0,1)),v[p[:2]])
if __name__=='__main__':
 for model in sys.argv[1:]:
  path='motors_'+model+'.npz'
  if not Path(path).exists():np.savez(path,*triangulate(source(model)))
  d=np.load(path)
  v,t=clean(d['arr_0'],d['arr_1'])
  inspect(v,t)
  for cut in [-.12,-.001,.005,.03,.06,.12,.17,.23,.35,.6,.91,1.11,1.37]:
   p=v[t];q=p[(p[:,:,2].min(axis=1)<cut)&(p[:,:,2].max(axis=1)>cut)]
   if len(q):
    r=np.hypot(q[:,:,0],q[:,:,1]);print(cut,len(q),r.min().round(4),r.max().round(4))
