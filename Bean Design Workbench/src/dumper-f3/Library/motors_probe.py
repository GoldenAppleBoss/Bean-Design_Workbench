from OCP.STEPControl import STEPControl_Reader
from OCP.TopAbs import TopAbs_SOLID,TopAbs_FACE,TopAbs_SHELL
from OCP.TopExp import TopExp_Explorer
from OCP.BRepBuilderAPI import BRepBuilderAPI_Sewing
from OCP.BRepBndLib import BRepBndLib
from OCP.Bnd import Bnd_Box
from OCP.BRepTools import BRepTools
from OCP.TopoDS import TopoDS
from OCP.BRepCheck import BRepCheck_Analyzer
from pathlib import Path
import sys
def it(shape,mode):
 t=TopExp_Explorer(shape,mode)
 while t.More():yield t.Current();t.Next()
def bb(sh):
 b=Bnd_Box();BRepBndLib.AddOptimal_s(sh,b,False,False)
 return [round(x/25.4,5) for x in (*b.CornerMin().Coord(),*b.CornerMax().Coord())]
if __name__=='__main__':
 for model in sys.argv[1:]:
  r=STEPControl_Reader();r.ReadFile(model+'.step');r.TransferRoots();s=r.OneShape();print(model,bb(s),[len(list(it(s,k))) for k in (TopAbs_SOLID,TopAbs_SHELL,TopAbs_FACE)])
  sew=BRepBuilderAPI_Sewing(.002);sew.Add(s);sew.Perform();h=sew.SewedShape();print('sewn',sew.NbFreeEdges(),sew.NbMultipleEdges(),sew.NbDegeneratedShapes())
  BRepTools.Write_s(h,'motors_'+model+'.brep')
  for i,sh in enumerate(it(h,TopAbs_SHELL)):print(i,bb(sh),len(list(it(sh,TopAbs_FACE))),sh.Closed(),BRepCheck_Analyzer(sh).IsValid())
