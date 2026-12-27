"""Independent STEP occurrence lookup. All inputs read only."""
from pathlib import Path
import sys, json, os, hashlib, math
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TDocStd import TDocStd_Document
from OCP.TCollection import TCollection_ExtendedString
from OCP.XCAFDoc import XCAFDoc_DocumentTool
from OCP.TDF import TDF_LabelSequence,TDF_Label
from OCP.TDataStd import TDataStd_Name
from OCP.TopLoc import TopLoc_Location
from OCP.TopAbs import TopAbs_SOLID,TopAbs_FACE
from OCP.TopExp import TopExp_Explorer
from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib
from OCP.BRepExtrema import BRepExtrema_DistShapeShape
from OCP.BRepAlgoAPI import BRepAlgoAPI_Common
from OCP.BRepGProp import BRepGProp
from OCP.GProp import GProp_GProps
from OCP.IFSelect import IFSelect_RetDone
def props(b):
 g=GProp_GProps()
 BRepGProp.VolumeProperties_s(b,g)
 return g
def distance(a,b):
 t=BRepExtrema_DistShapeShape(a,b)
 assert t.IsDone()
 return t.Value()
def axis_box(b):
 q=Bnd_Box()
 BRepBndLib.AddOptimal_s(b,q,False,False)
 return list(q.Get())
def penetration(a,b):
 op=BRepAlgoAPI_Common(a,b)
 assert op.IsDone()
 return props(op.Shape()).Mass()
def name(label):
 v=TDataStd_Name()
 return v.Get().ToExtString() if label.FindAttribute(TDataStd_Name.GetID_s(),v) else ''
def read(path):
 doc=TDocStd_Document(TCollection_ExtendedString('XCAF'))
 rd=STEPCAFControl_Reader()
 rd.SetNameMode(True); rd.SetColorMode(False); rd.SetLayerMode(False)
 assert rd.ReadFile(str(path)) == IFSelect_RetDone
 assert rd.Transfer(doc)
 st=XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
 roots=TDF_LabelSequence()
 st.GetFreeShapes(roots)
 assert roots.Length()==1
 def children(a):
  q=TDF_LabelSequence()
  st.GetComponents_s(a,q)
  for i in range(1,q.Length()+1):
   v=q.Value(i); k=TDF_Label(); assert st.GetReferredShape_s(v,k)
   yield v,k
 result={}
 for role,group in children(roots.Value(1)):
  for v,k in children(group):
   key=name(v).split(' ')[0]
   if key in result:raise ValueError(key)
   result[key]=st.GetShape_s(v).Moved(st.GetLocation_s(role))
 print('Read',len(result),'STEP occurrences',flush=True)
 return result
if __name__=='__main__':
 q=read(sys.argv[1])
 print(list(q)[:5])
 print('cheek',axis_box(q['cheekL']))
 print('lower',axis_box(q['Lowermotor']))
