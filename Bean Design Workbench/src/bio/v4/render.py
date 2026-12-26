from state import *
import vtk as v
from vtk.util.numpy_support import numpy_to_vtk as tv,numpy_to_vtkIdTypeArray as ti
r=v.vtkRenderer();w=v.vtkRenderWindow();w.SetOffScreenRendering(True);w.AddRenderer(r);w.SetSize(1720,1348);w.SetAlphaBitPlanes(1);w.SetMultiSamples(4)
def render(q,name,angle=(1.4,-1.1,.91),scale=650):
 r.RemoveAllViewProps()
 for pc in (False,True):
  vv=[];ff=[];cc=[];off=0
  for i,m in zip(items,state(q)):
   if (i[5]==PC)!=pc:continue
   a,b=mesh[i[3]];vv.append(a@m[:3,:3].T+m[:3,3]);ff.append(b+off);off+=len(a)
   cc.append(np.tile(np.frombuffer(bytes.fromhex(i[4][1:]),dtype='uint8'),(len(b),1)))
  p=v.vtkPoints();p.SetData(tv(np.vstack(vv),deep=True));b=np.vstack(ff);f=v.vtkCellArray();f.SetData(3,ti(b.flatten(),deep=True))
  pd=v.vtkPolyData();pd.SetPoints(p);pd.SetPolys(f);pd.GetCellData().SetScalars(tv(np.vstack(cc),deep=True))
  mp=v.vtkPolyDataMapper();mp.SetInputData(pd)
  act=v.vtkActor();act.SetMapper(mp);pr=act.GetProperty();pr.SetAmbient(.35);pr.SetDiffuse(.66);pr.SetSpecular(.19);pr.SetSpecularPower(17)
  if pc:pr.SetOpacity(.43)
  r.AddActor(act)
 cam=r.GetActiveCamera();cam.SetParallelProjection(True);cam.SetFocalPoint(75*q[0],0,290-62*q[0]-36*q[2]);cam.SetPosition(*(np.array(cam.GetFocalPoint())+np.array(angle)*2100));cam.SetViewUp(0,0,1);cam.SetParallelScale(scale);r.ResetCameraClippingRange()
 r.SetBackground(.80,.85,.9);r.SetBackground2(.96,.98,1);r.GradientBackgroundOn()
 if name=='cover':
  r.GradientBackgroundOff();r.SetBackgroundAlpha(0);w.SetSize(1065,792)
 w.Render()
 cap=v.vtkWindowToImageFilter();cap.SetInput(w)
 if name=='cover':cap.SetInputBufferTypeToRGBA()
 cap.Update();png=v.vtkPNGWriter();png.SetFileName(name+'.png');png.SetInputData(cap.GetOutput());png.Write()
render((0,0,0),'stow')
render((1,0,0),'down',(1,-1.5,1),643)
render((0,1,0),'launch',(-1.4,-1.2,.9))
render((0,0,1),'barn',(-1,1.2,.62),736)

render((1,0,0),'cover',(1.1,-1.5,.9),515)
