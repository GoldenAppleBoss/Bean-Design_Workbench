from audit import *
import numpy as np
def wrist(j):
 return j=='Wrist' or (j in d['links'] and wrist(d['links'][j]['parent']))
total=0;moment=np.zeros(3)
center=np.array(d['links']['Wrist']['center'])
for t in d['items']:
 id,_,j,key,_,pos,ang=t[:7]
 if not wrist(j): continue
 mass=active[id]*.45359237
 if not mass:continue
 points,tri=d['mesh'][key]
 p=np.array(points).reshape((-1,3))*.001
 pts=p[np.array(tri).reshape((-1,3))]
 weights=np.linalg.det(pts)
 if abs(sum(weights))<1e-9:print("use part origin",id)
 c=np.zeros(3) if abs(sum(weights))<1e-9 else np.average(pts.sum(axis=1)/4,axis=0,weights=weights)
 for i,angle in enumerate(ang):
  u,w=(i+1)%3,(i+2)%3
  co,si=math.cos(angle),math.sin(angle)
  c[u],c[w]=co*c[u]-si*c[w],si*c[u]+co*c[w]
 total+=mass;moment+=(c+pos-center)*mass*.0254
print('home mass kg, COM offset m',total,moment/total)
p=.00635;r=p/(2*math.sin(math.pi/22))
pins=np.array(d['armLoop']['pins'])*.0254
length=lambda a:np.linalg.norm(a-np.roll(a,1,axis=0),axis=1)
assert np.max(abs(length(pins)-p))<1e-8
print('free path surplus mm',1000*p*(90-21.5-2*8.4/.25-1/(4*math.pi**2*8.4/.25)))
for h in [0,.5,1,1.8]:
 q=pins.copy()
 for left,right,direction in [(7,30,1),(52,75,-1)]:
  q[left:right,1]+=direction*h/1000
  q[left-7:left,1]+=direction*h*np.arange(7)/7000
  q[right:right+7,1]+=direction*h*np.arange(6,-1,-1)/7000
 print('outward mm both guides vs loop growth mm',h,1000*(length(q).sum()-90*p))
# Distances to every segment of the installed runner profiles, both pin stations and rolling samples.
for k,key in M['keys'].items():
 if not k.startswith('guide'):continue
 sign=1 if k.endswith('8') else -1
 vtx=np.array(d['mesh'][key][0]).reshape((-1,3))*.001
 runner=np.unique(vtx[(abs(vtx[:,1])>.45)&(sign*vtx[:,2]>.06)][:,[0,2]],axis=0)
 runner=runner[np.argsort(runner[:,0])]+[4.2,.91*sign]
 path=pins[:37]/.0254*[1,sign]
 def gap(sample):
  u=np.diff(runner,axis=0)
  v=sample[:,None,:]-runner[None,:-1,:]
  t=np.clip(np.sum(v*u,axis=2)/np.sum(u*u,axis=1),0,1)
  return (np.min(np.linalg.norm(v-t[:,:,None]*u,axis=2),axis=1)-.065)*25.4
 samples=np.vstack([path[:-1]+t*np.diff(path,axis=0) for t in np.linspace(0,1,101)])
 print(k,len(runner),'mm min at pins, between pins',min(gap(path)),min(gap(samples)))
 assert min(gap(samples))>0
with open(v/'tension.csv','w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['ax amplitude g','ring kg','seconds','ax m/s2','effective az m/s2','Nm','equal share signed delta N','one loop signed delta N','minimum symmetric preload for both taut per loop N'])
 for payload in [0,1.746783495]:
  x,y,z=moment+payload*np.array([6.65,0,-3.35])*.0254
  # Rigid level wrist. Apply bidirectional base acceleration and coincident vertical surge.
  print('payload, static Nm / delta N shared / single / 2g single',payload,9.81*x,9.81*x/(2*r),9.81*x/r,19.62*x/r)
  for g in [1,5]:
   values=[]
   for i in range(481):
    seconds=i/240
    ax=g*9.81*math.sin(2*math.pi*seconds)
    az=9.81*(1+.5*math.sin(4*math.pi*seconds))
    torque=x*az-z*ax
    values.append(torque/r)
    w.writerow([g,payload,seconds,ax,az,torque,torque/(2*r),torque/r,abs(torque)/(4*r)])
   print('horizontal g, one-loop range N',g,min(values),max(values))
