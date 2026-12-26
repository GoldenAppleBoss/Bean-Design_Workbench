"""Find physical contact islands from unshrunk triangle skins, in assembly coordinates."""
from state import *
import fcl,sys
from scipy.sparse.csgraph import connected_components
from scipy.sparse import coo_matrix
models=[]
for v,f in mesh:
 m=fcl.BVHModel();m.beginModel(len(f),len(v));m.addSubModel(v,f);m.endModel();models.append(m)
def graph(q=(0.,0.,0.),tol=.25,detail=False):
 mat=state(q);objects=[];lo=[];hi=[]
 for i,M in zip(items,mat):
  obj=fcl.CollisionObject(models[i[3]],fcl.Transform(M[:3,:3],M[:3,3]))
  objects.append(obj)
  pts=mesh[i[3]][0]@M[:3,:3].T+M[:3,3]
  lo.append(pts.min(0));hi.append(pts.max(0))
 lo=np.array(lo);hi=np.array(hi)
 rows=[]
 for i in range(len(items)):
  ind=np.flatnonzero(np.all((lo[i]<=hi[:i]+tol)&(hi[i]>=lo[:i]-tol),axis=1))
  for j in ind:
   d=fcl.distance(objects[i],objects[j],fcl.DistanceRequest(),fcl.DistanceResult())
   if d<=tol: rows.append((int(i),int(j),round(d,6)))
 r,c,d=zip(*rows)
 N,L=connected_components(coo_matrix((np.ones(len(r)),(r,c)),shape=(len(items),len(items))),directed=False)
 groups=sorted([np.flatnonzero(L==j).tolist() for j in range(N)],key=len,reverse=True)
 summary=[(len(g),items[g[0]][0],items[g[0]][1]) for g in groups]
 print('Pose',q,'contact allowance',tol,'mm,',len(items),'records,',len(rows),'pairs,',N,'islands',summary[:8],flush=True)
 if detail:
  c=collections.Counter()
  for g in groups[1:]:
   m=items[g[0]]
   c[(m[6],m[1],len(g))]+=1
  for name,count in c.items():print(count,*name)
  json.dump(dict(edges=rows,groups=groups,lo=np.round(lo,3).tolist(),hi=np.round(hi,3).tolist()),open('connections.json','w'))
 return N,groups
if __name__=='__main__':
 tol=float(sys.argv[1]) if len(sys.argv)>1 else .25
 graph(tol=tol,detail=True)
 if 'sweep' in sys.argv:
  for q in [(1,0,0),(.5,.5,.5),(0,1,0),(0,0,1),(1,1,1)]:graph(q,tol)
