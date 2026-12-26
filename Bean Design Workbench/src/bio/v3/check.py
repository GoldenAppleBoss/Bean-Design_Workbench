from state import *
import fcl
models=[];bb=[]
for v,f in mesh:
 m=fcl.BVHModel();m.beginModel(len(f),len(v));m.addSubModel(v*.999,f);m.endModel();models.append(m)
 bb.append(np.array([v.min(0),v.max(0)]))
boxes=np.array([bb[i[3]] for i in items]);cent=boxes.mean(1);r=(boxes[:,1]-boxes[:,0])/2
links=np.array([i[6] for i in items]);table={}
def scan(q,target):
 mat=state(q);rot=mat[:,:3,:3];pos=mat[:,:3,3]
 C=np.einsum('ijk,ik->ij',rot,cent)+pos;D=np.einsum('ijk,ik->ij',np.abs(rot),r)
 lo=C-D;hi=C+D
 objects={}
 def obj(i):
  if i not in objects:objects[i]=fcl.CollisionObject(models[items[i][3]],fcl.Transform(rot[i],pos[i]))
  return objects[i]
 for i in range(len(items)):
  if target and not links[i].startswith(target):continue
  candidates=np.flatnonzero(((lo[i]+.22<hi)&(hi[i]-.22>lo)).all(axis=1))
  for j in candidates:
   if (not target and j>=i) or (target and links[j]==links[i]):continue
   k=(links[i],items[i][1],links[j],items[j][1])
   if k in table:continue
   if fcl.collide(obj(i),obj(j),fcl.CollisionRequest(),fcl.CollisionResult()):
    table[k]=q;print(*k,'|',items[i][0],items[j][0],q,flush=True)
if 'all' in sys.argv:scan((0,0,0),None)
else:
 for t in np.linspace(0,1,61).round(5).tolist():
  scan((t,0,0),'Lift');scan((0,t,0),'Pitch');scan((0,0,t),('Truck','Link'))
