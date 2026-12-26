from state import *
from functools import lru_cache
import fcl
from pathlib import Path
layout=json.loads(Path('service.json').read_text())
def transform(g,t):
 def at(a):return np.array([np.interp(t,*([v[0] for v in a],[v[k] for v in a])) for k in range(1,len(a[0]))])
 d=at(g['frames']);origin=np.array(g.get('pivot',[0.,0.,0.]))
 angles=np.zeros(3);angles['xyz'.index(g.get('axis','z'))]=d[3]
 S=np.diag([1,1,at(g['scaleZ'])[0] if 'scaleZ' in g else 1,1])
 return T(origin+d[:3],angles)@S@T(-origin)
def move(t):
 a=np.array(layout['mechanisms'])
 q=tuple(np.interp(t,a[:,0],x) for x in a.T[1:])
 mats=state(q)
 for g in layout['groups']:
  D=transform(g,t)
  for u in g['ids']:mats[index[u]]=D@mats[index[u]]
 return mats
index={i[0]:k for k,i in enumerate(items)}
def title(k):return items[k][0]+' '+items[k][1][:28]
@lru_cache(None)
def skin(k):
 v,f=mesh[k];b=fcl.BVHModel();b.beginModel(len(v),len(f));b.addSubModel(v,f);b.endModel();return b
def model(j,m):
 return fcl.CollisionObject(skin(items[j][3]),fcl.Transform(m[:3,:3],m[:3,3]))
def bounds(j,m):
 v=mesh[items[j][3]][0]@m[:3,:3].T+m[:3,3]
 return v.min(0),v.max(0)
def scene(t):
 A=move(t);lo,hi=np.array([bounds(j,m) for j,m in enumerate(A)]).transpose(1,0,2)
 return A,lo,hi
def near(lo,hi,v,w,d=.0001):
 return np.where(((lo<w-d)&(hi>v+d)).all(1))[0]
def coll(a,b):
 return fcl.collide(a,b,fcl.CollisionRequest(),fcl.CollisionResult())
def full():
 A,lo,hi=scene(0)
 for j,i in enumerate(items):
  if i[2]!=3:continue
  print(i[0],i[1][:23],lo[j,2],[(title(k),round(np.min(np.minimum(hi[j],hi[k])-np.maximum(lo[j],lo[k])),3)) for k in near(lo,hi,lo[j],hi[j]) if k!=j and coll(model(k,A[k]),model(j,A[j]))],flush=True)
if __name__=='__main__':full()
