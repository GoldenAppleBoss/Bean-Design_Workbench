"""Check the original Summit F STEP and run geometric challenges after measure.py.
Usage: python native.py src/lowline summit-f.json Lowline-Summit-F.step
Run from a fresh project scratch folder. Requires OCP and Python 3.11+.
"""
import json, sys, os, re, hashlib, math
from pathlib import Path
from functools import cache
from itertools import combinations
src=Path(sys.argv[1]).resolve()
sys.path[:0]=[str(src),str(src/'review-e')]
from loader import axis_box,distance,penetration,props
from selection import subset
from OCP.TopAbs import TopAbs_FACE, TopAbs_SOLID
from OCP.TopExp import TopExp_Explorer
from OCP.TopoDS import TopoDS
from OCP.BRepAdaptor import BRepAdaptor_Surface
from OCP.GeomAbs import GeomAbs_Cylinder
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.gp import gp_Trsf,gp_Ax1,gp_Pnt,gp_Dir,gp_Vec
from OCP.TopLoc import TopLoc_Location
from OCP.BRepBuilderAPI import BRepBuilderAPI_Transform
from OCP.IFSelect import IFSelect_RetDone
from OCP.STEPControl import STEPControl_Writer,STEPControl_Reader,STEPControl_AsIs
from tempfile import TemporaryDirectory
model=Path(sys.argv[2])
step=Path(sys.argv[3])
def digest(p):
 with p.open('rb') as fp:return hashlib.file_digest(fp,'sha256').hexdigest()
m=json.loads(model.read_text(encoding='utf8'))
reg={b['id']:b for b in m['parts']}
assert len(reg)==len(m['parts'])
r=dict(model_sha256=digest(model),step_sha256=digest(step) if step else None,
       method='Original named AP214 occurrences' if step else 'Local preflight only, using generated BREP',
       units='millimetres, kilograms, degrees',open=[],contacts={},hinges={},rollers={},challenges={})
def save():
 Path('selected.json').write_text(json.dumps(r,indent=1,ensure_ascii=True)+'\n',encoding='utf8')
def check(cond,item):
 if not cond:
  r['open'].append(item)
  print('OPEN',item,flush=True)
def near(a,b,tol=.001):return abs(a-b)<tol
def xyz(o):
 b=axis_box(o)
 return [(p+q)/2 for p,q in zip(b[:3],b[3:])]
def diameters(obj,at):
 rows=[]
 it=TopExp_Explorer(obj,TopAbs_FACE)
 while it.More():
  s=BRepAdaptor_Surface(TopoDS.Face_s(it.Current()))
  if s.GetType()==GeomAbs_Cylinder:
   c=s.Cylinder();d=c.Axis().Direction();p=c.Location()
   if abs(d.Y())>.99999 and math.hypot(at[0]-p.X(),at[2]-p.Z())<.002:
    rows.append(round(2*c.Radius(),6))
  it.Next()
 return sorted(set(rows))
def nsolids(obj):
 exp=TopExp_Explorer(obj,TopAbs_SOLID);n=0
 while exp.More():
  n+=1;exp.Next()
 return n
data={}
def admit(names):
 names=sorted(set(names)-data.keys())
 assert set(names)<=reg.keys(),set(names)-reg.keys()
 if not names:return
 data.update(subset(step,names))
@cache
def box(i):return axis_box(data[i])
def overlap(a,b):return max(0,min(box(a)[4],box(b)[4])-max(box(a)[1],box(b)[1]))
def measure(a,b,seat=False,tol=.001):
 u,v=data[a],data[b]
 gap=distance(u,v);inter=penetration(u,v) if gap<1e-5 else 0.
 name=a+'/'+b
 r['contacts'][name]=dict(gap=round(gap,6),common_mm3=round(inter,6))
 check(abs(inter)<=tol,name+' common volume')
 if seat:check(gap<.001,name+' seating')
 return gap
def rotate(o,p,ang):
 tr=gp_Trsf();tr.SetRotation(gp_Ax1(gp_Pnt(*p),gp_Dir(0,1,0)),math.radians(ang))
 return o.Moved(TopLoc_Location(tr))
def transformed(c,pivot,t):
 X,Z,A=pivot
 dx,dz=c[0]-X*25.4,c[2]-Z*25.4
 ang=t*math.radians(A);sn,co=math.sin(ang),math.cos(ang)
 return [X*25.4+co*dx+sn*dz,c[1],Z*25.4-sn*dx+co*dz]
names=['nose','bend','crest','kick','bridge']
links={id for id in reg if re.match(r'^(?:nose|bend|crest|kick|bridge)(?:-|$)',id)}

assert step
pre=json.loads(Path('measurements.json').read_text())
assert pre['model_sha256']==r['model_sha256'] and not pre['open'] and pre['step_sha256'] is None
r.update({k:v for k,v in pre.items() if k not in ('method','challenges','model_sha256','step_sha256','measured_occurrences')})
r['method']='Selected original STEP geometry, including all five treads, bores in each side plate and both hinge guide axes. Contact common volumes and distances use regenerated BREP with the same model SHA, see measurements.json.'
admit(['cheekL','cheekR','Guard-tube','Lowerdrum','i188','i163','s183','s158','pivot-guide-L','pivot-guide-R','i198','i201','i173','i176','Hinge-L-return','Hinge-R-return']+[n+'-tread' for n in names])
r['native']={}
deployed={}
pivot=reg['cheekL']['pivot']
for side,plate,beam in [('L','i188','s183'),('R','i163','s158')]:
 c='cheek'+side;h='Hinge-'+side+'-return';g='pivot-guide-'+side
 assert nsolids(data[c])==1 and near(overlap(c,c),6)
 assert near(overlap(plate,plate),6.35)
 assert near(overlap(c,g),r['hinges'][side]['axial_overlap'])
 r['native'][side]=dict(pivot=xyz(data[g]),seat_gaps=[distance(data[i],data[j]) for i,j in [(beam,h),(h,plate),(plate,g)]])
 assert max(r['native'][side]['seat_gaps'])<.001
for k in names:
 obj=data[k+'-tread'];center=xyz(obj);b=axis_box(obj)
 deployed[k]=transformed(center,pivot,1)
 assert math.dist(deployed[k],r['rollers'][k]['deployed_center'])<.001
 assert near(b[4]-b[1],r['rollers'][k]['working_width'])
 assert near(b[3]-b[0],r['rollers'][k]['od'])
 assert nsolids(obj)==1
 r['native'][k]=dict(od=b[3]-b[0],face=b[4]-b[1],center=center,installed_bores=[diameters(data['cheek'+s],center) for s in ('L','R')])
 assert all(22.225 in ls for ls in r['native'][k]['installed_bores'])
r['measured_occurrences']=len(data)

# Fit the installed nose-to-kicker relief back to the two source datums.
# Inverse-scale the incident vertices about the measured floor axis.
from OCP.TopAbs import TopAbs_VERTEX
from OCP.BRep import BRep_Tool
p2910=json.loads((src/'source-2910.json').read_text(encoding='utf8'))
p1678=json.loads((src/'source-1678.json').read_text(encoding='utf8'))
upper,lower=[next(x['center_mm'] for x in p2910['rollers'] if x['location']==n) for n in ('nose','floor')]
u,v=deployed['nose'],deployed['kick']
base=(u[0]-v[0])/(upper[0]-lower[0])
r['source_transfer']={'team2910_source_step_sha256':p2910['source']['sha256'],
 'team1678_source_step_sha256':p1678['source']['sha256'],'horizontal_scale':base,
 'drop_mm':u[2]-v[2],'reference_drop_mm':upper[1]-lower[1]}
check(near(u[2]-v[2],upper[1]-lower[1]),'2910 installed drop')
for side,solid,back in [('L','111','115'),('R','128','124')]:
 modelVertices=[]
 it=TopExp_Explorer(data['cheek'+side],TopAbs_VERTEX)
 while it.More():
  c=transformed(BRep_Tool.Pnt_s(TopoDS.Vertex_s(it.Current())).Coord(),pivot,1)
  modelVertices.append((lower[0]+(c[0]-v[0])/base,lower[1]+c[2]-v[2]))
  it.Next()
 verify=p2910['common_moving_plates']['outline_mm'][15:26]
 errors=[min(math.dist(pt,q) for q in modelVertices) for pt in verify]
 r['source_transfer'][side]=dict(ref_vertex_count=len(verify),max_inverse_fit_mm=max(errors))
 check(max(errors)<.002,'2910 relief transfer '+side)
 d=p1678['plate_dimensions_XYZ_mm']
 check(near(r['hinges'][side]['cheek_gauge'],d[solid][0]) and near(r['hinges'][side]['base_gauge'],d[back][0]),'1678 plate gauge '+side)

# Apply geometric faults to isolated, installed solids. Round-trip both
# control and modified shapes through STEP in a temporary file. The later
# dynamics replay consumes the recovered displacements, never the requested
# shifts. These faults are diagnostic, not suggested replacement geometry.
def trial(shape,delta):
 tr=gp_Trsf();tr.SetTranslation(gp_Vec(*delta))
 moved=BRepBuilderAPI_Transform(shape,tr,True).Shape()
 with TemporaryDirectory(dir=Path.cwd()) as temp:
  output=Path(temp)/'trial.step'
  writer=STEPControl_Writer()
  assert writer.Transfer(moved,STEPControl_AsIs)==IFSelect_RetDone
  assert writer.Write(str(output))==IFSelect_RetDone
  reader=STEPControl_Reader()
  assert reader.ReadFile(str(output))==IFSelect_RetDone
  assert reader.TransferRoots()==1
  obj=reader.OneShape()
  assert BRepCheck_Analyzer(obj).IsValid()
  p=props(obj)
  return dict(centroid=p.CentreOfMass().Coord(),bounds=axis_box(obj),volume=p.Mass())
for label,offset in [('kick-tread',[0,0,35]),('kick-tread-jam',[0,0,80]),('nose-tread',[0,0,35]),('bridge-tread',[0,0,35]),('Guard-tube',[0,0,-58]),('Lowerdrum',[0,0,-30]),('cheekL',[50,0,0]),('cheekL-vertical',[0,0,50])]:
 id=label.removesuffix('-jam').removesuffix('-vertical')
 reference=trial(data[id],[0,0,0])
 dx,dy,dz=offset
 a=math.radians((reg[id].get('pivot') or [0,0,0])[2])
 move=[dx*math.cos(a)-dz*math.sin(a),dy,dz*math.cos(a)+dx*math.sin(a)]
 challenge=trial(data[id],move)
 recovered=[x-y for x,y in zip(challenge['centroid'],reference['centroid'])]
 assert math.dist(move,recovered)<.001 and near(challenge['volume']/reference['volume'],1,1e-5)
 r['challenges'][label]=dict(occurrence=id,control=reference,perturbed=challenge,stowed_delta=recovered,deployed_request=offset)
 save()
print('Completed',r['measured_occurrences'],'selected occurrences;',len(r['contacts']),'interface checks;',len(r['open']),'open.',flush=True)
