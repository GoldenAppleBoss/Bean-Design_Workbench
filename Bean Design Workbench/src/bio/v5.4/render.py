from state import *
import vtk as v
from vtk.util.numpy_support import numpy_to_vtk as tv,numpy_to_vtkIdTypeArray as ti
r=v.vtkRenderer();w=v.vtkRenderWindow();w.SetOffScreenRendering(True);w.AddRenderer(r);w.SetSize(1720,1348);w.SetAlphaBitPlanes(1);w.SetMultiSamples(4)
def render(q,name,angle=(1.4,-1.1,.91),scale=650,visible=lambda i:True,center=None,matrices=None):
 r.RemoveAllViewProps()
 for pc in (False,True):
  vv=[];ff=[];cc=[];off=0
  for i,m in zip(items,state(q) if matrices is None else matrices):
   if (i[5]==PC)!=pc or not visible(i):continue
   tint={'Hopper through tie':gold,'Rail saddle and nut bar':mint,
    'Common tower':blue,'Magazine web':sky,'Magazine locating collar':black,
    'Barn root':gray,'Flat bellypan • 6061':'#687989'}.get(i[1],i[4]) if name=='mounting' else i[4]
   if name=='battery-liners' and i[1].startswith('Battery pad '):tint='#f58c14'
   a,b=mesh[i[3]];vv.append(a@m[:3,:3].T+m[:3,3]);ff.append(b+off);off+=len(a)
   cc.append(np.tile(np.frombuffer(bytes.fromhex(tint[1:]),dtype='uint8'),(len(b),1)))
  if not vv:continue
  p=v.vtkPoints();p.SetData(tv(np.vstack(vv),deep=True));b=np.vstack(ff);f=v.vtkCellArray();f.SetData(3,ti(b.flatten(),deep=True))
  pd=v.vtkPolyData();pd.SetPoints(p);pd.SetPolys(f);pd.GetCellData().SetScalars(tv(np.vstack(cc),deep=True))
  mp=v.vtkPolyDataMapper();mp.SetInputData(pd)
  act=v.vtkActor();act.SetMapper(mp);pr=act.GetProperty();pr.SetAmbient(.35);pr.SetDiffuse(.66);pr.SetSpecular(.19);pr.SetSpecularPower(17)
  if pc:pr.SetOpacity(.43)
  r.AddActor(act)
 cam=r.GetActiveCamera();cam.SetParallelProjection(True);cam.SetFocalPoint(*(center or (75*q[0],0,290-62*q[0]-36*q[2])));cam.SetPosition(*(np.array(cam.GetFocalPoint())+np.array(angle)*2100));cam.SetViewUp(0,0,1);cam.SetParallelScale(scale);r.ResetCameraClippingRange()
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

# Select actual occurrences in their fitted poses. No exploded offsets.
render((0,0,0),'mounting',(1.5,-.86,.98),437,
 lambda i:i[1] in ['Drilled 2 × 1 rail','Flat bellypan • 6061',
 'Rail saddle and nut bar','Common tower','Magazine web','Hopper through tie',
 'Magazine locating collar','Barn root','Hopper rail anchor','Barn root screw',
 'Permanent deck clamp'] or i[2]==5 and i[1] in ('10-32 SHCS','No. 10 washer') and i[8][2,3] in (82.55,113),(0,0,164))
render((1,0,0),'pickup-guard',(.85,-1.4,.41),263,lambda i:i[6]=='Lift',(486,0,163))
def cut_lock(i):
 return i[1].endswith(('sliding dog','return spring','wheel','sector','guide','stop dowel'))
render((0,0,1),'lift-lock',(-1,-.23,.12),56,
 lambda i: i[1].startswith('Barn lift lock') and i[8][1,3]<0 and cut_lock(i),(0,-267,258))
render((0,0,0),'track-lock',(.23,1,.13),48,
 lambda i: i[1].startswith('Barn tread lock') and i[8][1,3]<0 and cut_lock(i),(258,-263.0875,340))
from inspect_bay import move
def bay_parts(i):
 return i[2]==3 or i[1] in ('Flat bellypan • 6061','Permanent deck clamp','Drilled 2 × 1 rail')
for tick,tag in [(0,'locked'),(3.5,'open')]:
 render((0,1,0),'bay-'+tag,(-1,-.62,1.15),176,bay_parts,(-126,0,68),move(tick))
render((0,1,0),'exchange',(-.83,-1.,.57),431,center=(-138,0,255),matrices=move(5.22))
render((1,0,0),'cover',(1.1,-1.5,.9),515)

# Same axis positions with and without removable covers.
def barn_side(i):
 return i[6] in ('TruckR','TreadDogR','TreadSpringR')
def inside_drive(i):
 if not barn_side(i):return False
 if i[1] in ('Barn shield removable face','Barn shield perimeter','Barn shield tread return','Pod BHCS','Pod cross spacer','No. 10 washer','Pod locking nut'):return False
 return not(i[1]=='Crawler cheek' and abs(i[8][1,3])>340)
for tag,mask in [('cased',barn_side),('drive',inside_drive)]:
 render((0,0,0),'barn-'+tag,(-.24,-1,.22),317,mask,(0,-320,365))
def relays(i):
 if not barn_side(i):return False
 if i[1] in ('Barn shield rear bridge','Barn shield rear return','Barn shield relay return'):return False
 return not(i[1]=='Barn shield relay cheek' and abs(i[8][1,3])<285)
render((0,0,0),'barn-relays',(.12,1,.24),306,relays,(0,-320,365))

# Orange is a review highlight. The actual pads are black. Remove only the pack and sling.
def pad_detail(i):
 return i[2]==3 and i[1].startswith(('Battery front hook','Battery swing keeper','Battery pad ','Keeper ','Battery side guide','Battery wear strip'))
render((0,0,0),'battery-liners',(.37,-1.,-.41),135,pad_detail,(-115,0,88))
