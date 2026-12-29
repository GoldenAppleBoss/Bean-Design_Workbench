import build123d as b,numpy as np, json,csv,gzip,math,hashlib,base64,sys,importlib
from nanocct.BRepTools import BRepTools
from nanocct.BRepGProp import BRepGProp
from nanocct.GProp import GProp_GProps
from nanocct.gp import gp_Ax1,gp_Pnt,gp_Dir
from nanocct.BRepCheck import BRepCheck_Analyzer
from nanocct.STEPControl import STEPControl_Writer,STEPControl_AsIs
from nanocct.IFSelect import IFSelect_RetDone
from pathlib import Path
from tempfile import NamedTemporaryFile
R1=Path.cwd()
dest=Path('output')
dest.mkdir(exist_ok=True)
def load(data):
 with NamedTemporaryFile(suffix='.step',delete_on_close=False) as f:
  f.write(data);f.close();return list(b.import_step(f.name).solids())
def props(s,x,z,rho):
 g=GProp_GProps();BRepGProp.VolumeProperties_s(s.wrapped,g)
 c=g.CentreOfMass()
 return np.array([g.Mass(),g.Mass()*(-c.Y()-x)*.001,g.Mass()*(c.Z()-z)*.001,g.MomentOfInertia(gp_Ax1(gp_Pnt(0,-x,z),gp_Dir(1,0,0)))*1e-6])*rho*1e-9
def mesh(s):
 BRepTools.Clean_s(s.wrapped)
 v,t=s.tessellate(.045,.14)
 v=np.asarray([[-q.Y,q.X,q.Z] for q in v],dtype='<f4')*.001
 t=np.asarray(t,dtype='<u4')
 assert np.isfinite(v).all() and t.max()<len(v)
 a,c,d=v[t].transpose(1,0,2)
 t=t[np.linalg.norm(np.cross(c-a,d-a),axis=1)>1e-15]
 assert len(t)
 return dict(v=base64.b64encode(v.tobytes()).decode(),t=base64.b64encode(t.tobytes()).decode())
def center(s,group):
 c=s.center(b.CenterOf.MASS)
 x,y,z=-c.Y,c.X,c.Z;deployed=[x,y,z]
 def rot(x,z,X,Z,deg):
  a=math.radians(deg);u,v=x-X,z-Z
  return X+u*math.cos(a)-v*math.sin(a),Z+u*math.sin(a)+v*math.cos(a)
 if group=='guide':x,z=rot(x,z,590,152,56)
 if group!='fixed':x,z=rot(x,z,*pack['J'],124.8)
 return dict(center=[x,y,z],work_center=deployed)
def make(ss,modules,final):
 global pack
 pack=json.loads(gzip.decompress((R1/'Lowline-R1.bin').read_bytes()))
 mass=pack['mass'];fold=np.array(mass['fold'])
 rows=list(csv.DictReader(open(R1/'Lowline-R1.csv')))
 meta={r['order']:r['key'] for r in json.load(open(R1/'inventory.json',encoding='utf8'))}
 weights={p['id']:p for p in mass['added']}
 parts={p['key']:p for p in pack['parts']}
 assembled=[];table=[];changes=[];guide=np.zeros(4);register=[]
 if 'bridge' in modules:
  model=json.loads((Path(__file__).resolve().parents[3]/'dist/assets/lowline/summit-h.json').read_bytes())
  old=next(p for p in model['parts'] if p['id']=='H-cross2')
  mass['removed'].append(old['id']);mass['removedCount']+=1;mass['retainedCount']-=1
  mass['removedKg']+=old['kg'];mass['retainedKg']-=old['kg'];mass['dryEstimateLb']-=old['kg']/.45359237
  mass['shifted']=[p for p in mass['shifted'] if p['id']!=old['id']]
  for p in mass['shifted']:
   if p['id'].startswith('H-2R-'):p['shift']=-66.55
 remove=set();add=[];repl={}
 for module in modules:
  mod=importlib.reload(importlib.import_module(module))
  if module=='pins':repl=mod.build(ss);continue
  cut,more=mod.build(ss);assert not cut & remove;remove.update(cut);add+=more
 print('prepared',len(add),len(remove),flush=True)
 def account(s,w,group,sign):
  nonlocal fold,guide
  if group!='fixed':
   rho=w['kg']*1e9/s.volume
   fold+=sign*props(s,*pack['J'],rho)
   if sign>0 and group=='guide' and w['work_center'][1]>0:guide+=props(s,590,152,rho)
 for i,(s,row) in enumerate(zip(ss,rows),1):
  key=meta[i];w=weights[key];group=row['motion_group']
  if i in remove or i in repl:
   account(s,w,group,-1)
   if i in remove:del weights[key];del parts[key];continue
   new=repl[i];w['kg']*=new.volume/s.volume;s=new
   w.update(center(s,group));parts[key].update(mesh(s));changes.append(key)
   account(s,w,group,1)
  elif group=='guide' and w['work_center'][1]>0:guide+=props(s,590,152,w['kg']*1e9/s.volume)
  if i in (212,213,214,215):
   if i in (212,213): w.update(center(s,group))
   if i==215:
    plates=b.Compound(children=ss[213:215])
    w.update(center(plates,group));w['kg']=plates.volume*1.2e-6
   if key not in changes:changes.append(key)
  register.append([key,row['component']])
  assembled.append(s);table.append(row)
 for label,group,material,rho,s in add:
  assert ',' not in label and group in ('guide','fixed','input') and len(s.solids())==1 and s.is_valid
  s=s.solids()[0];key='R2-'+label;assert key not in weights
  w=weights[key]=dict(id=key,kg=s.volume*rho*1e-9,material=material,**center(s,group))
  account(s,w,group,1)
  parts[key]=dict(label=label,key=key,custom=True,group=group,**mesh(s))
  changes.append(key);assembled.append(s)
  register.append([key,label])
  table.append(dict(component=label,family='supplier CAD' if 'WCP-0941' in label or 'REV-41-3336' in label else 'R2 hardware',motion_group=group))
 mass['added']=list(weights.values());pack['parts']=list(parts.values());mass['register']=register
 total=sum(w['kg'] for w in weights.values());delta=total-mass['addedKg']
 mass.update(addedKg=total,installedKg=total+mass['retainedKg'],dryEstimateLb=mass['dryEstimateLb']+delta/.45359237,fold=fold.tolist())
 guide[1:3]/=guide[0]
 info=dict(count=len(assembled),fold=fold.tolist(),guide=guide.tolist(),mass=mass['installedKg'],changed=changes)
 if final:
  with NamedTemporaryFile(suffix='.step',delete_on_close=False) as f:
   f.close();writer=STEPControl_Writer()
   assert writer.Transfer(b.Compound(children=assembled).wrapped,STEPControl_AsIs)==IFSelect_RetDone
   assert writer.Write(f.name)==IFSelect_RetDone
   data=Path(f.name).read_bytes()
  digest=hashlib.sha256(data).hexdigest()
  info['sha256']=digest
  chk=load(data)
  assert len(chk)==len(table)
  for i,(r,s,o) in enumerate(zip(table,chk,assembled),1):
   assert BRepCheck_Analyzer(s.wrapped).IsValid() and s.volume>0,(i,r,'invalid reopened solid')
   if abs(s.volume-o.volume)>=.1:print('volume change',i,s.volume,o.volume,flush=True)
   assert abs(s.volume-o.volume)<max(.1,.0001*o.volume),(i,r,s.volume,o.volume)
   r.update(step_order=i,volume_mm3=f'{s.volume:.5f}',step_sha256=digest)
  with open(dest/'lowline.csv','w',newline='') as f:
   out=csv.DictWriter(f,fieldnames=list(rows[0]));out.writeheader();out.writerows(table)
  (dest/'lowline.step.gz').write_bytes(gzip.compress(data,compresslevel=6,mtime=0))
  print('roundtrip',digest,flush=True)
 print(info['count'],info['mass'],info['fold'],info['guide'],flush=True)
 Path('state.json').write_text(json.dumps(info,indent=2))
 (dest/'lowline.bin').write_bytes(gzip.compress(json.dumps(pack,separators=(',',':')).encode(),compresslevel=5,mtime=0))
if __name__=='__main__':
 ss=load(gzip.decompress((R1/'Lowline-R1.step.gz').read_bytes()))
 make(ss,['motor','servos','pins','hopper','bridge'],True)
