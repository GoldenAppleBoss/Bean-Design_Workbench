"""Check Summit F contacts in its locally generated BREP solids.
Usage: python measure.py src/lowline summit-f.json
Run from a fresh project scratch folder. Requires OCP and Python 3.11+.
"""
import json, sys, os, re, hashlib, math
from pathlib import Path
from functools import cache
from itertools import combinations
src=Path(sys.argv[1]).resolve()
sys.path[:0]=[str(src),str(src/'review-e')]
from loader import axis_box,distance,penetration,props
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
step=None
def digest(p):
 with p.open('rb') as fp:return hashlib.file_digest(fp,'sha256').hexdigest()
m=json.loads(model.read_text(encoding='utf8'))
reg={b['id']:b for b in m['parts']}
assert len(reg)==len(m['parts'])
r=dict(model_sha256=digest(model),step_sha256=digest(step) if step else None,
       method='Original named AP214 occurrences' if step else 'Local preflight only, using generated BREP',
       units='millimetres, kilograms, degrees',open=[],contacts={},hinges={},rollers={},challenges={})
def save():
 Path('measurements.json').write_text(json.dumps(r,indent=1,ensure_ascii=True)+'\n',encoding='utf8')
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
 from export import definitions
 spec=json.loads((Path(os.environ['BEAN_CAD_CACHE'])/'LowUpgrade/vendor.json').read_text(encoding='utf8'))
 made,solids=definitions([reg[k] for k in names],spec)
 data.update({n:solids[key].Moved(loc) for n,(key,loc) in made.items()})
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
admit(['cheekL','cheekR','Guard-tube','Lowerdrum','i188','i163','s183','s158','pivot-guide-L','pivot-guide-R','i198','i201','i173','i176']+[n for n in reg if n.startswith('Hinge-')])
admit(links)
pivot=reg['cheekL']['pivot']
r['pivot_in_in_deg']=pivot
r['plate_count']=sum(nsolids(data[k]) for k in ('cheekL','cheekR'))
check(r['plate_count']==2,'plates must be two single solids')
check(reg['cheekR']['pivot']==pivot,'opposed hinge axis')
r['former_rocker']=[k for k,b in reg.items() if b.get('outerPivot') or re.match(r'^(?:K-rocker|K-carrier|K-post|K-pivot)',k)]
check(not r['former_rocker'],'legacy rocker still present')
for k in links:
 check(reg[k].get('pivot')==pivot,k+' does not follow plate')
 check(not re.search(r'-W\d+',k),k+' segmented tread')
 if k in names or k.endswith('-tread'):
  for key,label in [('center','stow'),('work_center','deploy')]:
   c=transformed(xyz(data[k]),pivot,int(key=='work_center'))
   check(math.dist(c,reg[k][key])<.002,k+' '+label+' position')
for s,plate,beam,pins in [('L','i188','s183',['i198','i201']),('R','i163','s158',['i173','i176'])]:
 guide='pivot-guide-'+s;cheek='cheek'+s;h='Hinge-'+s+'-'
 axis=xyz(data[guide])
 check(near(axis[0],pivot[0]*25.4) and near(axis[2],pivot[1]*25.4),'journal center '+s)
 fixed=overlap(plate,plate);moving=overlap(cheek,cheek)
 check(near(moving,6) and near(fixed,6.35),'plate gauge '+s)
 d=r['hinges'][s]=dict(journal_center=axis,base_gauge=fixed,cheek_gauge=moving,
    radial_gap=measure(cheek,guide),axial_overlap=overlap(cheek,guide))
 check(0<d['radial_gap']<.10 and d['axial_overlap']>5.8,'journal fit '+s)
 measure(plate,guide,True)
 measure(plate,h+'return',True);measure(h+'return',beam,True)
 for pin in pins:
  gap=measure(plate,pin)
  check(gap<.10 and near(overlap(pin,plate),fixed),pin+' pin fit')
 if h+'drive' in data:
  for sign in ['1','-1']:
   dog=h+'dog'+sign
   measure(cheek,dog,True);measure(h+'drive',dog,True)
   check(overlap(dog,cheek)>5.75 and overlap(h+'drive',dog)>1.5,dog+' dowel overlap')
 # Compare installed gaps with the cheek rotated about the measured sleeve.
 d['sweep_min_13']={}
 for other in [guide,plate,h+'return',h+'thrust']:
  gaps=[distance(rotate(data[cheek],axis,pivot[2]*j/12),data[other]) for j in range(13)]
  d['sweep_min_13'][other]=min(gaps)
  check(min(gaps)>.001,'moving cheek rubs '+other)
 print(s,d,flush=True);save()
deployed={}
for id in names:
 x=id+'-tread';core=id+'-tube';center=xyz(data[x]);D=box(x)
 width=D[4]-D[1];od=D[3]-D[0];travel=transformed(center,pivot,1)
 check(near(od,D[5]-D[2]) and width>500 and nsolids(data[x])==1,x+' continuity')
 check(min(diameters(data[x],center))>0 and near(max(diameters(data[x],center)),od),x+' bonded cylinder')
 check(near(box(core)[4]-box(core)[1],width),core+' width')
 measure(core,x,True)
 check(near(overlap(core,x),width),x+' interrupted core')
 key='kicker' if id=='kick' else id
 deployed[id]=travel
 shipped=m['deployment']['contact'][key]
 check(math.dist([travel[0],travel[2],od/2],[25.4*v for v in shipped])<.002,key+' dynamics surface')
 check(math.dist([D[1],D[4]],[25.4*v for v in m['deployment']['contact']['bands'][key][:2]])<.002,key+' finite width')
 row=r['rollers'][id]=dict(deployed_center=travel,stowed_center=center,working_width=width,od=od,
    lower_surface_height=travel[2]-od/2,registration={})
 for side,sign in [('L','1'),('R','-1')]:
  bearing=id+'-B'+sign;cheek='cheek'+side;hub=id+'-hub'+side;spacer=id+'-spacer'+side
  holes=diameters(data[cheek],center)
  check(any(near(v,.875*25.4) for v in holes),cheek+' bearing bore for '+id)
  c=xyz(data[bearing]);ab=xyz(data[id])
  err=max(math.hypot(center[0]-c[0],center[2]-c[2]),math.hypot(center[0]-ab[0],center[2]-ab[2]))
  check(err<.002,id+' shaft registration '+side)
  b=overlap(bearing,cheek);check(b>5,bearing+' seated depth')
  # Supplier flange abuts the plate. A nominal rounded STEP seat may yield
  # a micron-scale numerical residual. Record volume for fit judgment.
  measure(bearing,cheek,True,.005)
  shaft_gap=measure(id,bearing)
  check(0<shaft_gap<.05,bearing+' shaft gap')
  measure(hub,core,True)
  check(0<measure(id,hub)<.1,hub+' shaft fit')
  check(0<measure(id,spacer)<.1,spacer+' shaft fit')
  axial=measure(bearing,spacer)
  check(0<axial<.2,bearing+' spacer end clearance')
  if id+'-seat'+side not in data:measure(spacer,hub,True)
  row['registration'][side]=dict(bore_diameters=holes,axial_overlap=b,axis_error=err,spacer_gap=axial,shaft_gap=shaft_gap)
 print(id,row,flush=True);save()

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

r['fixed_axis_pairs']={}
for a,b in combinations(names,2):
 d=[math.dist(transformed(xyz(data[a+'-tread']),pivot,j/90),transformed(xyz(data[b+'-tread']),pivot,j/90)) for j in range(91)]
 gap=min(d)-(r['rollers'][a]['od']+r['rollers'][b]['od'])/2
 r['fixed_axis_pairs'][a+'/'+b]=[min(d),max(d)-min(d),gap]
 check(max(d)-min(d)<1e-6 and gap>0,a+' to '+b+' roller spacing')
r['measured_occurrences']=len(data)
save()

# Bearings, belts and countershaft. Verify the actual axis positions in
# the installed STEP, independently of the label text in the viewer.
admit(['K-stub','K-seat','K-spacer','K-reverse0','K-reverse1','K-P0','K-P1','B-P0','B-P1','i131','i132','i114','i149','i150'])
for a,b in [('K-stub','K-seat'),('K-stub','K-spacer'),('K-stub','K-reverse1'),('nose','K-reverse0'),
            ('K-stub','K-P0'),('kick','K-P1'),('crest','B-P0'),('bridge','B-P1'),('nose','i131'),('nose','i114'),('bend','i132'),('bend','i149'),('crest','i150')]:
 g=measure(a,b)
 check(g>0 and g<.1 and near(overlap(a,b),overlap(b,b)),a+'/'+b+' engagement')
for a,b in [('K-reverse0','K-reverse1'),('K-reverse1','nose-tread'),('K-reverse1','nose-spacerL'),('K-P0','i131'),('K-seat','nose-B1')]:
 check(measure(a,b)>0,a+'/'+b+' running clearance')
measure('K-seat','cheekL',True,.005)
measure('K-reverse0','nose-seatL',True)
measure('K-reverse0','nose-spacerL',True)
measure('K-spacer','K-reverse1',True)
r['drive_centers']={}
for a,b in [('K-P0','K-P1'),('B-P0','B-P1'),('K-reverse0','K-reverse1')]:
 x,y,z=xyz(data[a]);u,v,w=xyz(data[b])
 row=r['drive_centers'][a+'/'+b]=dict(axial_offset=abs(v-y),center_distance=math.hypot(x-u,z-w))
 check(row['axial_offset']<.001,a+' drive alignment')
 if a=='K-reverse0':check(near(row['center_distance'],50.8),'gear center spacing')
 else:
  row['pitch_length']=row['center_distance']*2+18*5
  row['pitch_residual_mm']=row['pitch_length']-round(row['pitch_length']/5)*5
  check(abs(row['pitch_residual_mm'])<.5,a+' belt pitch')

admit(['s184','s159','t261','t205','s362','s181','i199','i174','i198','i173'])
for a,b in [('s184','i198'),('s184','t261'),('s184','s362'),('i199','s362'),('Hinge-L-stud-1','t261'),
            ('Hinge-L-nut-1','t261'),('Hinge-L-nut1','t261'),('s362','s181'),('s159','t205'),
            ('s159','i173'),('s159','s362'),('i174','s362'),('Hinge-R-stud-1','t205'),
            ('Hinge-R-nut-1','t205'),('Hinge-R-nut1','t205')]:
 check(measure(a,b)>0,a+'/'+b+' interference')
for beam in ['s183','s158']:measure(beam,'s362',True)
pillars=[k for k in reg if k.startswith('Shield-') and ('stem' in k or 'post' in k)]
admit(pillars)
for i in pillars:
 side='L' if reg[i]['center'][1]>0 else 'R'
 gap=measure('cheek'+side,i,'post' in i)
 if 'stem' in i:check(0<gap<.1,i+' shroud fastener seating')

r['measured_occurrences']=len(data)
save()
print('BREP checks',len(r['contacts']),'open',r['open'])
