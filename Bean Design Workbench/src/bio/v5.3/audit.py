from state import *
from pathlib import Path
import csv
route=json.load(open('route.json'))['run']['path']
ma=np.array([mass(i) for i in items])
results={}
for v,q in zip(['stowed','pickup','silo','barn'],[(0,0,0),(1,0,0),(0,1,0),(0,0,1)]):
 m,cg,lo,hi=metrics(q)
 results[v]=dict(kg=m,cg=cg.tolist(),lo=lo.tolist(),hi=hi.tolist())
def inertia(link,axis):
 sel=[i for i in items if not link or i[6]==link]
 matrices=state((1 if link=='Lift' else 0,0,0))
 center=results['stowed']['cg'] if link=='' else (H if link=='Lift' else P)
 keep=np.arange(3)!=axis
 J=0;weight=0;moment=np.zeros(3)
 for i,M in zip(items,matrices):
  if link and i[6]!=link:continue
  k=i[3];c=(M@np.r_[props[k][1],1])[:3]-center
  ext=np.ptp(mesh[k][0],axis=0)
  J+=mass(i)*((c[keep]**2).sum()+((M[:3,:3][keep]*ext)**2).sum()/12)
  moment+=mass(i)*c;weight+=mass(i)
 return [weight,J/1e6,np.linalg.norm(moment[keep])*.00981]
for l in ['','Lift','Pitch']:results[l or 'yaw']=inertia(l,1 if l else 2)
from scipy.spatial import ConvexHull
# sagittal envelope per moving link, separately for running surface and structure
group=collections.defaultdict(list)
for i in items:
 n=i[1];v=mesh[i[3]][0]@i[8][:3,:3].T+i[8][:3,3]
 key='tread' if n=='Barn traction loop' else 'wheel' if 'wheel and tread' in n else 'rigid'
 group[i[6],key].append(v)
for k,arr in group.items():
 v=np.vstack(arr)
 group[k]=v[ConvexHull(v).vertices]
rows=[]
for t,x,z,a,leg,phase in route:
 M=T((x,0,z),(0,a,0));g=collections.defaultdict(list)
 for (k,part),vs in group.items():
  A=M@pose(k,0,0,leg);v=vs@A[:3,:3].T+A[:3,3]
  g[part].append(min(v[:,2].min(),(v[:,0]*.6+v[:,2]*.8).min()))
 rows.append([t,phase,*[round(min(g[j]),4) for j in ['wheel','tread','rigid']]])
with open('route-clearance.csv','w') as f:
 w=csv.writer(f);w.writerow(['time','phase','drive mm','tread mm','structure mm']);w.writerows(rows)
results['minimum clearance']=[min(row[i] for row in rows) for i in [2,3,4]]
results['peak unsupported gap']=max(min(row[2:4]) for row in rows)
print(results)
D=json.load(open('as-built-channel.json'))
x=np.arange(629,-106,-.1);curve=np.array(D['track'])[::-1];z=np.interp(x,curve[:,0],curve[:,2])
z=np.where(x<curve[0,0],269-(x+1)*tan(rad(4)),z)
def dist(a,b,r=0):
 (u,v),(xx,zz)=a,b;l=xx-u;j=zz-v;t=np.clip(((x-u)*l+(z-v)*j)/max(1e-8,l*l+j*j),0,1)
 return np.hypot(x-u-t*l,z-v-t*j)-r
A,B,E,N=D['rollers_mm'];h,k,t=D['ramp_mm'];l=D['lip_mm']
# The working nip is preserved when moving the lower sleeve inboard.
# Report deployed CAD skin clearances, not distances to shaft centers.
deployed=state((1,0,0))
def floor_z(label):
 return min(float((mesh[i[3]][0]@M[:3,:3].T+M[:3,3])[:,2].min()) for i,M in zip(items,deployed) if i[1]==label)
assert abs(math.dist(A,B)-168.14)<.001
sleeve=next(i for i in items if i[1]=='Lift roller silicone')
assert np.linalg.norm(sleeve[8][[0,2],3]-B)<.001
results['pickup ground clearance mm']={label:round(floor_z(label),4) for label in ['Lift roller silicone','Lift gear','Slapdown truss','Internal Seed liner']}
print('Deployed clearance',results['pickup ground clearance mm'])
assert abs(results['pickup ground clearance mm']['Lift roller silicone']-30.125)<.05
top=np.minimum.reduce([dist(A,E,24.199),dist(E,N,20.199),dist(*D['crown_mm']),dist(D['rear_mm'],D['rear_mm'],33.748),dist(P[::2],D['meter_mm'][0],33.748)])
bt=np.minimum.reduce([z,dist(B,B,15.875),dist(h,k),dist(k,t),dist(*D['bridge_mm']),dist(*D['floor_mm']),dist(D['base_mm'],D['base_mm'],33.748),dist(l,l,17.037),dist((-38.11,168.35),D['meter_mm'][1],33.748)])
for d in [124.46,147.32,170.18]:
 vals=(min((d*.5-top).min(),(d*.5-bt).min()),(d-top-bt).max(),float(np.mean((top<d/2)&(bt<d/2))))
 print(d,vals);results[str(d)]=vals
print(curve[:2])
json.dump(results,open('metrics.json','w'),indent=2)
