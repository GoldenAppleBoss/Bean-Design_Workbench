"""Verify tower tie STEPs against the installed Onyx model. Arguments: tie directory and onyx-r9.bin."""
import sys,gzip,json
from pathlib import Path
import numpy as np,fcl,cadquery as cq
o=Path(sys.argv[1]);d=json.load(gzip.open(sys.argv[2]))
def init(v,f):
 return (v,np.asarray(f).reshape(-1,3),v.min(0),v.max(0))
def obj(v,t,*_):
 m=fcl.BVHModel()
 m.beginModel(len(v),len(t));m.addSubModel(v,t);m.endModel()
 return fcl.CollisionObject(m)
g={}
for r in d['items']:
 v,t=d['mesh'][r[3]]
 v=np.array(v).reshape(-1,3)*.001
 for i,a in enumerate(r[6]):
  j,k=(i+1)%3,(i+2)%3
  v[:,[j,k]]=v[:,[j,k]]@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
 v+=r[5]
 g[r[0]]=init(v,t)
new={}
for r in json.loads((o/'manifest.json').read_text()):
 k=r['id']
 part,=cq.importers.importStep(str(o/(k+'.step'))).solids().vals()
 assert part.isValid()
 m,t=part.tessellate(.020,.08)
 v=np.array([p.toTuple() for p in m])/25.4
 assert k in g,k
 if k.startswith('P32'):
  assert all(np.allclose(j,b,atol=.0015) for j,b in zip(init(v,t)[2:],g[k][2:])),k
  new[k]=part
assert len(new)==14
def req(k):
 side=k.split('-')[-1][0]
 idx=k.split('-')[-1]
 if 'TIE' in k:return {'S0002','DR-FOOT'+side+'-0','P32-CLAMP-'+side+'0','P32-CLAMP-'+side+'1'}
 if 'WASH' in k:return {'S0002','P32-CLAMP-'+idx}
 if 'CRUSH' in k:return {'S0002'}
 return {'P32-TIE-'+side,'P32-WASH-'+idx}
report={}
for k in new:
 a=obj(*g[k])
 near={}
 for key,(v,t,lo,hi) in g.items():
  if k==key or (lo>g[k][3]+.4).any() or (hi<g[k][2]-.4).any():continue
  b=obj(v,t);dist=fcl.distance(a,b,fcl.DistanceRequest(),fcl.DistanceResult())
  if dist<.25:near[key]=round(dist,6)
 touching={key for key,dist in near.items() if dist<.00001}
 assert touching==req(k),(k,near,req(k))
 for key in touching:
  if key in new:
   assert new[k].intersect(new[key]).Volume()<1e-5
 report[k]=near
for side,sgn in [('L',1),('R',-1)]:
 key='P32-TIE-'+side
 rail=g['S0002'][0]
 for j in range(2):
  id=side+str(j)
  b='P32-CLAMP-'+id
  assert .0025<report[b]['S0002']<.0035
  assert report[b]['P32-CRUSH-'+id]>.0055
  assert report['P32-WASH-'+id]['H0478']>.030
  assert np.allclose(g[b][2],[-12.65625,sgn*(7.25+.5*j)-.15625,1.52],atol=.0015)
  assert abs(g[b][3][2]-4.210)<.0001
  assert abs(g[key][2][2]-3.750)<.0001
  radial=np.linalg.norm(rail[:,:2]-[-12.5,sgn*(7.25+.5*j)],axis=1)
  assert np.allclose(np.unique(np.round(rail[radial<.100,2],4)),[1.75,1.8125,3.6875,3.75])
 assert abs(g[key][3][2]-g['DR-FOOT'+side+'-0'][2][2])<.0001
 assert min(v for k,v in report[key].items() if k not in req(key))>.040
print(json.dumps(report,indent=2))
