"""Generate closed display meshes from the supplied motor STEP files.
Sew the main shell, close residual seams, split at the spline, trim the exposed
shaft to fit the installed drive and simplify by manifold-preserving edge collapse.
The original Onshape geometry is retained in the source files without changes.
"""
from motors import *
def clip(v,t,z,positive):
 # Trim one side of a plane while retaining the original outside surface.
 keep=v[:,2]>=z if positive else v[:,2]<=z
 n=keep[t].sum(axis=1)
 out=t[n==3].tolist();p=v.tolist()
 for tri in t[(n>0)&(n<3)]:
  loop=[]
  for i,j in zip(tri,[tri[1],tri[2],tri[0]]):
   if keep[i]:loop.append(i)
   if keep[i]!=keep[j]:
    pos=v[i]+(v[j]-v[i])*((z-v[i,2])/(v[j,2]-v[i,2]))
    loop.append(len(p));p.append(pos.tolist())
  for j in range(1,len(loop)-1):out.append([loop[0],loop[j],loop[j+1]])
 return clean(np.array(p),np.array(out))
def patch(v,t):
 c=Counter(tuple(sorted((a,b))) for f in t for a,b in zip(f,[f[1],f[2],f[0]]))
 adj=defaultdict(set);ed=set()
 for a,b,d in t:
  for i,j in [(a,b),(b,d),(d,a)]:
   if c[tuple(sorted((i,j)))]==1:
    adj[i].add(j);adj[j].add(i);ed.add((i,j))
 p=v.tolist();f=t.tolist()
 while adj:
  start=next(iter(adj));loop=[start];i=start
  while True:
   j=min(adj[i]);adj[i].remove(j);adj[j].remove(i)
   if not adj[i]:del adj[i]
   if not adj[j] and j!=i:del adj[j]
   if j==start:break
   i=j;loop.append(i)
  if (loop[0],loop[1]) in ed:loop.reverse()
  # Boundary mean keeps all spline / mounting face caps concentric.
  center=v[loop].mean(axis=0)
  if len(loop)==3:f.append(loop)
  else:
   k=len(p);p.append(center.tolist())
   f.extend([[a,b,k] for a,b in zip(loop,loop[1:]+loop[:1])])
  if len(loop)>25:print('patch',len(loop),center.round(4))
 return np.array(p),np.array(f)
def reduce(v,t,goal):
 # Use local face planes for ranking. Collapse to existing points only.
 v=v.round(6)
 for iteration in range(40):
  if len(t)<=goal:break
  q=v[t];n=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])
  n/=np.maximum(np.linalg.norm(n,axis=1),1e-14)[:,None]
  normal=np.zeros((len(v),3,3))
  for i in range(3):np.add.at(normal,t[:,i],n[:,:,None]*n[:,None,:])
  edges=np.vstack([t[:,[i,(i+1)%3]] for i in range(3)])
  l,r=edges.T;delta=v[l]-v[r]
  cost=np.einsum('ij,ijk,ik->i',delta,normal[l],delta)+.002*(delta*delta).sum(axis=1)
  blocked=set();remap=np.arange(len(v));total=0
  neigh=defaultdict(set);faces=defaultdict(list)
  for i,(a,b,c) in enumerate(t.tolist()):
   for a0,b0,c0 in ((a,b,c),(b,c,a),(c,a,b)):
    neigh[a0].update((b0,c0));faces[a0].append((i,b0,c0))
  points=v.tolist();norm=n.tolist()
  for index in cost.argsort():
   a,b=int(l[index]),int(r[index])
   if a in blocked or b in blocked:continue
   # Never erase the mounting face, pilot shoulder or fitted bore.
   if abs(points[a][2])<.00001 or (abs((points[a][0]**2+points[a][1]**2)-.375**2)<.00001 and points[a][2]>0):continue
   if len(neigh[a]&neigh[b])!=2 or len(neigh[a]|neigh[b])<5:continue
   x,y,z=points[b]
   for i,c,d in faces[a]:
    if c==b or d==b:continue
    u,w,h=points[c];f,g,j=points[d];U,V,W=norm[i]
    A=(w-y)*(j-z)-(h-z)*(g-y);B=(h-z)*(f-x)-(u-x)*(j-z);C=(u-x)*(g-y)-(w-y)*(f-x)
    if A*U+B*V+C*W<=.05*(A*A+B*B+C*C)**.5:break
   else:
    remap[a]=b;blocked.update(neigh[a]);blocked.add(a);total+=1
    if len(t)-2*total<=goal:break
  if total==0:break
  t=remap[t];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]
  v,tidx=np.unique(t,return_inverse=True);t=tidx.reshape(t.shape);v=np.array(points)[v]
 return v,t
def convert(model,split=.22013,end=.47):
 path='motors_'+model+'.npz'
 if not Path(path).exists():np.savez(path,*triangulate(source(model)))
 d=np.load(path);v,t=clean(d['arr_0'],d['arr_1']);print(model,v.min(0),v.max(0))
 if model=='X44':
  v=np.stack([v[:,0],-v[:,2],v[:,1]],axis=1)
  end=.40
 result={}
 for key,positive,goal in [('case',False,8300),('shaft',True,850)]:
  p,f=clip(v,t,split,positive)
  if positive:p,f=clip(p,f,end,False)
  p,f=patch(p,f);inspect(p,f)
  p,f=reduce(p,f,goal);inspect(p,f)
  result[key]=[(p*1000).round(4).flatten().tolist(),f.flatten().tolist()]
 Path('motors_'+model+'.json').write_text(json.dumps(result,separators=(',',':')))
if __name__=='__main__':
 for model in sys.argv[1:]:convert(model)
