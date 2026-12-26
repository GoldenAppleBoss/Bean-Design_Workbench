"""Check actual deck, tower, tie, collar and Barn root joints after build.py."""
from samples import items,place,np
from structure_check import bore
from itertools import product
def subset(n):return [r for r in items if r[1]==n]
def find(n,*p):
 rows=[r for r in subset(n) if np.allclose(r[8][:3,3],p,atol=.0001,rtol=0)]
 assert len(rows)==1,(n,p)
 return rows[0]
def interface(a,b,lo=0,hi=.001):
 u,v=place(a[0]),place(b[0]);distance=u.distance(v)
 volume=sum(abs(c.Volume()) for c in u.intersect(v).Solids()) if distance<1e-6 else 0
 print(a[0],a[1],b[0],b[1],round(distance,6),round(volume,6),flush=True)
 assert lo<=distance<=hi and volume<.0001,(a[0],b[0],distance,volume)
Y=(0,1,0);X=(1,0,0)
print('Parts / closest distance (mm) / overlap (mm^3)')
assert len(subset('Hopper through tie'))==2
assert len(subset('Magazine locating collar'))==8
assert len(subset('Barn root screw'))==8
assert len(subset('Hopper rail anchor'))==8
for s in [-1,1]:
 rail=find('Drilled 2 × 1 rail',0,s*342.9,69.85)
 saddle=next(i for i in subset('Rail saddle and nut bar') if place(i[0]).Center().y*s>0)
 tower=find('Common tower',0,245*s,0)
 web=find('Magazine web',0,150*s,0)
 interface(rail,saddle)
 interface(saddle,tower)
 for x in (-114.3,-101.6,101.6,114.3):
  bore(rail,np.array((x,s*330.2,82.55)),Y,2.4892)
  bore(saddle,np.array((x,s*330.2,82.55)),Y,2.0193)
  find('Hopper rail anchor',x,363.7805*s,82.55)
 for x in (-107,-62,-17,28,73,106):
  find('10-32 SHCS',x,s*278.5805,113)
  seat=np.array((x,s*243.4125,113))
  bore(tower,seat,Y,2.4892)
  if x<73:
   bore(saddle,seat,Y,2.0193)
   continue
  tie=find('Hopper through tie',x,0,113)
  bore(tie,seat,Y,2.0193)
  interface(tie,tower)
  interface(tie,web,.04,.05)
  for y in (145.2375,154.7625):
   collar=find('Magazine locating collar',x,s*y,113)
   interface(collar,web,0,.01)
 for u in [-1,1]:
  root=next(r for r in subset('Barn root') if place(r[0]).Center().y*s>0 and r[8][0,3]*u>0)
  interface(root,saddle)
  for y in (264,315):
   seat=np.array((u*121.61875,s*y,118))
   bore(root,seat,X,2.4892);bore(saddle,seat,X,2.0193)
   find('Barn root screw',u*158.37425,s*y,118)
print('8 rail anchors, 8 tower screws, 4 tie ends, 8 locating collars, 8 Barn root screws')
