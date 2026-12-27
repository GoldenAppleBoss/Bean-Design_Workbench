"""Read STEP, compare at both journals and motor mounts, and record exact gaps in mm."""
from loader import *
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
from functools import cache
from OCP.BRepAdaptor import BRepAdaptor_Surface
from OCP.GeomAbs import GeomAbs_Cylinder
from OCP.TopoDS import TopoDS
from OCP.gp import gp_Trsf,gp_Ax1,gp_Pnt,gp_Dir,gp_Vec
from OCP.STEPControl import STEPControl_Writer,STEPControl_Reader,STEPControl_AsIs
from OCP.BRepCheck import BRepCheck_Analyzer
P=Path(sys.argv[1]);M=json.loads(P.read_text(encoding='utf8'))
reg={b['id']:b for b in M['parts']}
out=Path(sys.argv[2]);data={'model_sha256':hashlib.sha256(P.read_bytes()).hexdigest(),'source':'generated solids','open':[],'checks':{}}
def save():
 out.write_text(json.dumps(data,indent=1)+'\n',encoding='utf8')
if len(sys.argv)>3:
 step=Path(sys.argv[3]);data['source']='STEP reimport'
 with open(step,'rb') as f:data['step_sha256']=hashlib.file_digest(f,'sha256').hexdigest()
 q=read(step)
 assert set(q)==set(reg),(set(q)-set(reg),set(reg)-set(q))
 data['ids']=len(q)
 def shape(i):return q[i]
else:
 from export import definitions
 spec=json.loads((Path(os.environ['BEAN_CAD_CACHE'])/'LowUpgrade/vendor.json').read_text())
 @cache
 def shape(i):
  positions,objects=definitions([reg[i]],spec)
  key,loc=positions[i]
  return objects[key].Moved(loc)
@cache
def box(i):return axis_box(shape(i))
def pair(a,b,contact=False):
 if a not in reg or b not in reg:return
 x,y=shape(a),shape(b)
 d=distance(x,y)
 v=penetration(x,y) if d<1e-5 else 0
 k=a+'/'+b; data['checks'][k]=[round(d,6),round(v,5)]
 if abs(v)>.001 or (contact and d>.001):
  print('Inspect',k,d,v,flush=True);data['open'].append(k)
 return d,v
def cyl(name,p,lr=.15):
 x,y,z=p
 it=TopExp_Explorer(shape(name),TopAbs_FACE)
 ls=[]
 while it.More():
  surf=BRepAdaptor_Surface(TopoDS.Face_s(it.Current()))
  if surf.GetType()==GeomAbs_Cylinder:
   c=surf.Cylinder();loc=c.Location();d=c.Axis().Direction()
   if abs(d.Y())>.99999 and math.hypot(x-loc.X(),z-loc.Z())<lr:
    ls.append(round(2*c.Radius(),6))
  it.Next()
 return sorted(set(ls))
def overlap(a,b):
 return max(0,min(box(a)[4],box(b)[4])-max(box(a)[1],box(b)[1]))
def turn(obj,center,theta):
 tr=gp_Trsf(); tr.SetRotation(gp_Ax1(gp_Pnt(*center),gp_Dir(0,1,0)),math.radians(theta))
 return obj.Moved(TopLoc_Location(tr))
for s,plate,beam,bracket,stops in [('L','i188','s183','s184',['i198','i201']),('R','i163','s158','s159',['i173','i176'])]:
 a='cheek'+s;g='pivot-guide-'+s;h='Hinge-'+s+'-';p=reg[g]['center']
 sleeve=max(cyl(g,p)); bore=min(cyl(a,p))
 d={'fixed_mm':box(plate)[4]-box(plate)[1],'moving_mm':box(a)[4]-box(a)[1],'sleeve_diam_mm':sleeve,'bore_diam_mm':bore,'radial_gap_mm':(bore-sleeve)/2,'journal_overlap_mm':overlap(g,a)}
 data[s]=d
 pair(plate,g,True);pair(g,a);pair(plate,a);pair(plate,h+'return',True);pair(h+'return',beam,True)
 for i in ('1','-1'):
  stud=h+'stud'+i;post=s+'motor-pillar'+i;dog=h+'dog'+i
  pair(post,bracket,True);pair(post,plate,True);pair(post,stud);pair(stud,h+'head'+i);pair(stud,bracket);pair(plate,stud);pair(stud,h+'nut'+i)
  if dog in reg:
   d['dog'+i]=dict(cheek_mm=overlap(a,dog),drive_mm=overlap(h+'drive',dog))
   pair(dog,a,True);pair(dog,h+'drive',True)
 for i in stops:
  pair(i,plate);d[i+'_overlap_mm']=overlap(i,plate)
 if h+'drive' in reg:
  pair(g,h+'drive');pair(h+'drive','pivot-adapter-'+s)
 pair(g,h+'thrust');pair(h+'thrust',a);pair(a,h+'retainer')
 print(s,d,flush=True)
 save()
for s,motor,plate,side in [('1','Upper','s355','L'),('-1','Lower','s336','R')]:
 h='launch-'+s+'-';a=motor+'motor';b=motor+'drum'
 bb=box(a)
 data[a]=dict(bounds_mm=bb,side_margin_mm=327.025-max(abs(bb[1]),abs(bb[4])),long_margin_mm=327.025-max(abs(bb[0]),abs(bb[3])),shaft_overlap_mm=overlap(a,b))
 print(a,data[a],flush=True)
 for i in [plate,h+'carrier',h+'saddle',h+'guard','bank'+side,b,h+'wall',h+'lid']+[h+k+str(j) for j in range(3) for k in ('leg','tie','rail')]:
  pair(a,i,i==plate)
 if h+'guard' in reg:
  data[a]['guard_projection_mm']=max(map(abs,box(h+'guard')[1::3]))-max(abs(bb[1]),abs(bb[4]))
  for i in [0,1,2]:
   j=str(i);pair(h+'leg'+j,'bank'+side,True);pair(h+'leg'+j,plate,True);pair(h+'rail'+j,'bank'+side,True);pair(h+'rail'+j,h+'guard',True)
  pair(h+'saddle',b+'-B'+s);pair(h+'saddle',h+'carrier',True);pair(h+'carrier',plate,True)
 save()
for s,plate in [('L','i188'),('R','i163')]:
 a='cheek'+s;g='pivot-guide-'+s;h='Hinge-'+s+'-'
 if h+'return' not in reg:continue
 pivot=reg[g]['center']
 sweep={}
 for i in [g,plate,h+'return',h+'thrust','pivot-screw-'+s+'1','pivot-screw-'+s+'-1']:
  vals=[distance(turn(shape(a),pivot,j*reg[a]['pivot'][2]/12),shape(i)) for j in range(13)]
  sweep[i]=[round(min(vals),6),vals.index(min(vals))]
  if min(vals)<1e-5:data['open'].append('contact during sweep '+a+' '+i)
 data[s]['13_pose_min_gap_mm_sample']=sweep
 print(s,sweep,flush=True)
 save()
print('open',data['open'],flush=True)
