from inspect_step import *
import numpy as np, base64, math, re
from tempfile import NamedTemporaryFile
from nanocct.BRepTools import BRepTools
from nanocct.BRepGProp import BRepGProp
from nanocct.GProp import GProp_GProps
from nanocct.gp import gp_Ax1,gp_Pnt,gp_Dir
from nanocct.BRepCheck import BRepCheck_Analyzer
from nanocct.STEPControl import STEPControl_Writer,STEPControl_AsIs
from nanocct.IFSelect import IFSelect_RetDone
from nanocct.Interface import Interface_Static
def props(s,x,z):
 g=GProp_GProps();BRepGProp.VolumeProperties_s(s.wrapped,g)
 c=g.CentreOfMass()
 return np.array([g.Mass(),g.Mass()*(-c.Y()-x)*.001,g.Mass()*(c.Z()-z)*.001,g.MomentOfInertia(gp_Ax1(gp_Pnt(0,-x,z),gp_Dir(1,0,0)))*1e-6])*1.2e-6
def enc(a):return base64.b64encode(a.tobytes()).decode()
def mesh(s):
 BRepTools.Clean_s(s.wrapped)
 v,t=s.tessellate(.06,.16)
 v=np.asarray([[-q.Y,q.X,q.Z] for q in v],dtype='<f4')*.001
 t=np.asarray(t,dtype='<u4')
 assert np.isfinite(v).all() and t.max()<len(v)
 a,b,c=v[t].transpose(1,0,2)
 t=t[np.linalg.norm(np.cross(b-a,c-a),axis=1)>1e-15]
 assert len(t)
 return v,t
def main():
 ss=load();assert len(ss)==len(rows)==388
 w={r['id']:r for r in pack['mass']['added']}
 oldfold=np.array(pack['mass']['fold']);fold=oldfold.copy()
 guide=np.array([.0413567021,-.0564146964*.0413567021,-.00207025754*.0413567021,.000253036198])
 checks=[];profile=[]
 for i in (373,385):
  s=ss[i];assert 'forward blade' in rows[i]['component']
  # Leave the entire upper horn land intact. Round the two exposed lower corners.
  edges=[e for e in s.edges() if abs(e.length-2.54)<.001 and e.center().Z<145]
  assert len(edges)==2
  sg=1 if i==373 else -1
  pts=[(sg*(8.07+2.5*u)*25.4-1.27,-(12.6+10.7*u)*25.4,(15-9*u if top else 10-8*u)*25.4) for u,top in [(.558,False),(1,False),(1,True),(.558,True)]]
  face=bd.Face(bd.Wire.make_polygon(pts))
  rounded=face.fillet_2d(9,[v for v in face.vertices() if v.Z<145])
  new=bd.Solid.extrude(rounded,(2.54,0,0))
  assert len(new.solids())==1 and new.is_valid and new.volume<s.volume
  outside=sum(o.volume for o in (new-s).solids())
  assert outside<.001
  horn=ss[i-1]
  assert 'horn' in rows[i-1]['component']
  # Preserve both bonding pads by proving no material removed in horn region
  removed=s-new
  checks.append(dict(side=rows[i]['component'][0],original=s.volume,volume=new.volume,outside=outside,removedBounds=[[list(q.bounding_box().min),list(q.bounding_box().max)] for q in removed.solids()]))
  assert all(q.bounding_box().max.Z<129 or q.bounding_box().min.Y>-530 for q in removed.solids())
  ss[i]=new
  fold+=props(new,*pack['J'])-props(s,*pack['J'])
  if i==373:
   guide+=props(new,590,152)-props(s,590,152)
   # Tangent-plane coordinates: forward distance along the sloping panel, height.
   for e in new.edges():
    def point(q):return ((-q.Y-320.04)*math.hypot(10.7,2.5)/10.7,q.Z)
    if e.length<3 and abs(e.center().X-((8.07+2.5*((-e.center().Y/25.4-12.6)/10.7))*25.4))<.01:continue
    for u in np.linspace(0,1,17 if e.geom_type==bd.GeomType.CIRCLE else 2):
     profile.append(point(e.position_at(float(u))))
  rec=w['carrier-'+rows[i]['component']]
  delta=new.volume*1.2e-6-rec['kg'];rec['kg']+=delta
  for k in ['installedKg','addedKg']:pack['mass'][k]+=delta
  pack['mass']['dryEstimateLb']+=delta/.45359237
  c=new.center(bd.CenterOf.MASS);old=rec['work_center']
  rec['work_center']=[-c.Y,c.X,c.Z]
  dx,dy,dz=np.subtract(rec['work_center'],old)
  a=math.radians(124.8+56)
  rec['center']=list(np.add(rec['center'],[dx*math.cos(a)-dz*math.sin(a),dy,dx*math.sin(a)+dz*math.cos(a)]))
  rows[i]['volume_mm3']=f'{new.volume:.5f}'
 from scipy.spatial import ConvexHull
 profile=np.array(profile);profile=profile[ConvexHull(profile).vertices]/25.4
 pack['mass']['fold']=fold.tolist()
 guide[1:3]/=guide[0]
 print('guides',checks,flush=True)
 with NamedTemporaryFile(suffix='.step',delete_on_close=False) as f:
  f.close()
  writer=STEPControl_Writer()
  assert writer.Transfer(bd.Compound(children=ss).wrapped,STEPControl_AsIs)==IFSelect_RetDone
  assert writer.Write(f.name)==IFSelect_RetDone
  data=Path(f.name).read_bytes()
  check=list(bd.import_step(f.name).solids())
  assert len(check)==388
  bad=[(i,s.volume,r['volume_mm3']) for i,(s,r) in enumerate(zip(check,rows)) if abs(s.volume-float(r['volume_mm3']))>.1]
  print('round trip',bad[:4],flush=True);assert not bad
  ss=check
 digest=hashlib.sha256(data).hexdigest()
 Path('Lowline-R1.step.gz').write_bytes(gzip.compress(data,compresslevel=4,mtime=0))
 inventory=[];parts={(p['label'],p['group']):p for p in pack['parts']}
 assert len(parts)==384
 bad=[];tri=0;prior=0
 for i,(s,r) in enumerate(zip(ss,rows)):
  r['step_sha256']=digest
  if not BRepCheck_Analyzer(s.wrapped).IsValid():bad.append(i+1)
  label=r['component'].replace('2910 solid ','2910 · ')
  p=parts.get((label,r['motion_group']))
  if p is None:
   assert r['family']=='receiver keeper'
   key=['Q1','Q64','H-roof','H-roof'][i-211];count='host'
  else:
   key=p['key'];prior+=len(base64.b64decode(p['t']))//12
   v,t=mesh(s)
   original=np.frombuffer(base64.b64decode(p['v']),dtype='<f4').reshape(-1,3)
   difference=max(np.max(abs(op(v,axis=0)-op(original,axis=0))) for op in [np.min,np.max])*1000
   if i not in (373,385) and difference>1:raise ValueError((i,label,difference))
   p.update(v=enc(v),t=enc(t));count=len(t);tri+=count
  box=s.bounding_box().size
  inventory.append(dict(order=i+1,key=key,name=label,material=w[key]['material'],triangles=count,mm=[round(x,3) for x in box]))
  if i%50==0:print(i,flush=True)
 Path('inventory.json').write_text(json.dumps(inventory,ensure_ascii=False),encoding='utf8')
 Path('Lowline-R1.bin').write_bytes(gzip.compress(json.dumps(pack,separators=(',',':')).encode(),compresslevel=5,mtime=0))
 with open('Lowline-R1.csv','w',newline='') as f:
  out=csv.DictWriter(f,fieldnames=list(rows[0]));out.writeheader();out.writerows(rows)
 report=dict(guides=checks,fold=fold.tolist(),guide=guide.tolist(),profile=profile.round(8).tolist(),invalid=bad,triangles=tri,previous=prior,sha256=digest)
 Path('check.json').write_text(json.dumps(report,indent=2));print('mesh',tri,prior,bad)
if __name__=='__main__':main()
