"""Additional limits of the rear service motion. Geometry in mm. Static estimates only."""
from inspect_bay import *
from scipy.spatial.transform import Rotation

def hand_check():
 # Clearance for a gloved grip and reach. The palm wraps the sewn loop.
 # Exclude the three pack members. Test the fixed bay with keepers open.
 g=layout['groups'][0]
 st,L,H=scene(3.5)
 keep=np.where(((H>[-940,-116,46])&(L<[-125,116,331])).all(1))[0]
 keep=[j for j in keep if items[j][0] not in g['ids']]
 @lru_cache(None)
 def static(j):return model(j,st[j])
 def check_shape(what,shape,mid,b,t):
  for k in keep:
   if (L[k]<mid+b).all() and (H[k]>mid-b).all() and coll(shape,static(k)):
    raise ValueError((t,what,title(k)))
 n=0
 for a,b in zip(g['frames'][:5],g['frames'][1:6]):
  count=int(np.ceil(np.linalg.norm(np.subtract(b[1:4],a[1:4]))))
  for t in np.linspace(a[0],b[0],count+1):
   M=transform(g,t);R=M[:3,:3]
   center=(M@np.array([-244.,0.,102.,1.]))[:3]
   size=np.array([58.,96.,58.])
   shape=fcl.CollisionObject(fcl.Box(*size),fcl.Transform(R,center))
   check_shape('palm',shape,center,abs(R)@size/2,t)
   far=np.array([min(-442.,center[0]-100.),0.,277.])
   axis=far-center;mid=(far+center)/2
   rot=Rotation.from_euler('y',np.arctan2(axis[0],axis[2])).as_matrix()
   shape=fcl.CollisionObject(fcl.Capsule(33.,float(np.linalg.norm(axis))),fcl.Transform(rot,mid))
   check_shape('reach',shape,mid,np.abs(axis)*.5+33,t)
   n+=1
 print('Grip and forearm checked at',n,'positions, 58 x 96 x 58 mm hand, Ø66 reach capsule. Excludes the held assembly.')
def estimates():
 # Approximate two simply supported angle sections, point load at midspan.
 b,h,t,L=31.75,19.05,1.5875,685.8
 strips=[(b,t,t/2),(t,h-t,(h+t)/2)]
 area=sum(w*d for w,d,_ in strips)
 z=sum(w*d*y for w,d,y in strips)/area
 I=sum(w*d**3/12+w*d*(y-z)**2 for w,d,y in strips)
 m=sum(mass(items[index[k]]) for k in layout['groups'][0]['ids'])
 force=m*9.80665/2
 print('Loaded pack incl. sling %.3f kg. Support pair estimated mass %.1f g.'%(m,sum(mass(i) for i in items if i[1]=='Battery support angle')*1000))
 print('One angle gross I %.1f mm^4. Each takes %.2f N at midspan. Deflection %.2f mm. Bending %.1f MPa.'%(I,force,force*L**3/(48*69000*I),force*L/4*(h-z)/I))
 print('Model assumes equal load share, E=69 GPa. Excludes sheet stiffness, angle twist, holes, joint flexibility, other components and impact.')
 for g in layout['groups']:
  if g['name'].startswith('Keeper '):
   print(g['name'],'mass %.1f g'%(mass(items[index[g['ids'][0]]])*1000))
 k=79000*1.2**4/(8*12**3*7)
 print('Estimated spring rate %.2f N/mm. Assuming 24 mm free length, 21 mm installed and 14 mm pulled: %.2f N seated, %.2f N pulled per keeper.'%(k,3*k,10*k))
 print('Verify actual preload, travel and retention on a restrained prototype.')
if __name__=='__main__':
 estimates()
 hand_check()
