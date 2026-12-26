import shutil
"""Import individual STEP products by ID, retaining nested solids. All distances in mm."""
from surfaces import surface
from pathlib import Path
import hashlib,re
provenance={}; std={}; native={}; lengths=[]
def xyz(ax,s):
 return {'x':(0,s*90,0),'y':(-s*90,0,0),'z':(0 if s>0 else 180,0,0)}[ax]
def ydir(ax,s):
 return {'x':(0,0,-s*90),'y':(0,0,0 if s>0 else 180),'z':(s*90,0,0)}[ax]
def reg(k,src,kind,detail=''):
 provenance[str(k[0])]=[src,kind,detail];return k
@lru_cache(None)
def loadpart(id):
 p=Path('cache/'+id+'.brep')
 if not p.exists():raise FileNotFoundError(p)
 return cq.Shape.importBrep(str(p))
def source(k,key,part,full=False):
 if k in std:return std[k]
 idx=len(shapes);std[k]=idx;shapes.append(part)
 if full:native[idx]=key
 return idx
def purch(n,id,p,c,r=(0,0,0),kg=None,spin=None):
 k=source(id,id,None,True)
 kg=kg or {'0260':.0086,'0940H':.54431,'0941':.34019,'0799':.00862,'2057':.00998,'0264':.00236,'0265':.0028,'0266':.0032,'0197':.00032,'1361':.13245,'1281':.01361,'1238':.01542,'1239':.00771,'0564':.03175,'0992':.04536,'0707':.0313,'1754':.01996,'1420':.012,'1118':.01542}.get(id) or {'0993':.05398,'0994':.07394,'0562':.022}.get(id)
 i=add(n,k,p,c,'Supplier STEP',r,kg,spin)
 if id=='0799':i[8]=i[8]@T(r=(0,0,30))
 if id=='1118':i[8]=i[8]@T(r=(30,0,0))
 return reg(i,id,'Supplier STEP')
def stock(n,id,p,d,c,r=(0,0,0),holes=(),through=(),**kw):
 key=(id,round(d,6),tuple(holes),tuple(through))
 cachepath=Path('cache/cut-'+hashlib.sha256(repr(key).encode()).hexdigest()+'.brep')
 if key not in std and cachepath.exists():source(key,id,cq.Shape.importBrep(str(cachepath)))
 if key not in std:
  s=loadpart(id).intersect(cq.Solid.makeBox(d,120,120,(-d/2,-60,-60)))
  if holes:s=s.cut(cq.Compound.makeCompound([cq.Solid.makeCylinder(R,40,(x,y,-20),(0,0,1)) for x,y,R in holes]))
  if through:s=s.cut(cq.Compound.makeCompound([cq.Solid.makeCylinder(R,60,(x,-30,z),(0,1,0)) for x,z,R in through]))
  assert len(s.Solids())==1 and s.isValid(),n
  source(key,id,s.Solids()[0]);s.Solids()[0].exportBrep(str(cachepath))
 return reg(add(n,std[key],p,c,'7075' if id=='0914' else AL,r,**kw),id,'Machined stock',f'{d:.3f} mm cut'+(f', {len(holes)+len(through)} through holes' if holes else ''))
D['7075']=2.81;D['Supplier STEP']=2.7
def hexrod(n,p,w,d,c=steel,ax='y',mat=AL,**kw):
 return stock(n,'0914',p,d,c,(0,0,90) if ax=='y' else (0,0,0),**kw)
def bearing(p,ax='y',r=11.1125,d=7.1374,inner=6.875,sign=None,thick=3.175):
 s=sign or (1 if p['xyz'.index(ax)]>0 else -1)
 return purch('Flanged bearing','2057',shift(p,ax,s*(thick/2+1.5875)),steel,xyz(ax,s))
def screw(p,ax='y',s=1,L=12.7,n='10-32 SHCS',through=True):
 id='0264' if L<7 else '0265' if L<11 else '0266'
 purch('No. 10 washer','0197',shift(p,ax,s*.4),steel,ydir(ax,s))
 y=id=='0265'
 return purch('Rail joint SHCS' if n=='Corner rivet' else n,id,shift(p,ax,s*(.8+(0 if y else 37.543 if id=='0264' else 31.193))),dark,ydir(ax,s) if y else xyz(ax,-s))
def motor(n,p,axis,s,typ='44',gear=0):
 at=lambda u:shift(p,axis,s*u)
 if gear:
  R=22 if typ=='44' else 30
  cyl(n+' reduction space',at(gear/2),R,gear,gray,ASS,axis,10,kg=.19)
 return purch(n+' Kraken X'+typ,'0940H' if typ=='60' else '0941',at(gear+(31.241 if typ=='60' else 0)),dark,xyz(axis,-s))
def finishes():
 # Uncoated stock. Do not change material to vary a display color.
 for item in items:
  key=provenance.get(item[0],[None])[0]
  if item[5] in (AL,'7075'):item[4]='#b8bfc4'
  if item[5]==PC:item[4]=clear
  if item[5]==NY:item[4]='#303338'
  if key in {'0564','0992','0993','0994','0562','0707','1420','0799','1238','1239','1118'}:item[4]='#b8bfc4'
  if key in {'1281','1361','0941','0940H','0260','0264','0265','0266'}:item[4]='#202329'
  if key=='2212':item[4]='#252a2d'
  if item[5]=='Cord':item[4]='#24272a'
  if item[1] in ('Energy absorber','Bumper cover','Upper welt','Lower welt'):item[4]='#1253bb'
  if item[5]=='Backer':item[4]='#c49c6d'
def finish():
 finishes()
 print('Instances',len(items),'templates',len(shapes),counts,flush=True)
 solids=[];os.makedirs('brep',exist_ok=True)
 for k,s in enumerate(shapes):
  if k in native:
   key=native[k];m,q,num=surface(None if Path('cache/'+key+'.pkl').exists() else loadpart(key),key);mesh.append(m);props.append(q);solids.append(num)
   t=Path('brep/%s.brep'%k); t.unlink(missing_ok=True);shutil.copyfile(Path('cache')/(key+'.brep'),t)
  else:
   t=Path('brep/%s.brep'%k);t.unlink(missing_ok=True);s.exportBrep(str(t))
   pm=Path('cache/derived-'+hashlib.sha256(t.read_bytes()).hexdigest()+'.pkl')
   if not pm.exists():
    v,f=s.tessellate(.14,.32)
    pickle.dump(([np.array([w.toTuple() for w in v]),np.array(f,dtype=int)],(s.Volume(),np.array(s.Center().toTuple()))),pm.open('wb'))
   m,q=pickle.load(pm.open('rb'));mesh.append(m);props.append(q);solids.append(len(s.Solids()))
 for i in items:
  if i[0] not in provenance:reg(i,'','Envelope' if i[5]==ASS else 'Custom')
 with open('data.pkl','wb') as f:pickle.dump((items,mesh,props,axes),f)
 json.dump(dict(origin=provenance,native=native,solids=solids,belts=lengths),open('provenance.json','w'),indent=1)
 print('Faces',sum(len(mesh[i[3]][1]) for i in items),'solids',sum(solids[i[3]] for i in items),flush=True)
