"""Local pinch access with the launcher restrained and the battery still seated.

The palm and fingertips are rigid envelopes following the keeper about its pivot.
Excludes the gripped part. This is a clearance screen, not a model of wrist limits.
"""
from collections import Counter
from inspect_bay import *

st,L,H=scene(2.2)
@lru_cache(None)
def static(j):
 return model(j,st[j])

def pinch(g,z):
 s=1 if 'left' in g['name'] else -1
 hit=Counter()
 ts=np.unique(np.r_[np.linspace(2.2,2.45,15),np.linspace(2.45,3.25,265),np.linspace(3.25,3.5,15)])
 shapes=[('thumb',[-215,s*48,z-35],[17,17,48]),('index',[-215,s*84,z-35],[17,17,48]),
         ('hand',[-219,s*66,z],[52,72,38])]
 for t in ts:
  m=transform(g,t)
  for name,center,size in shapes:
   mid=(m@np.r_[center,1])[:3]
   b=abs(m[:3,:3])@np.array(size)/2
   shape=fcl.CollisionObject(fcl.Box(*size),fcl.Transform(m[:3,:3],mid))
   for k in np.where(((H>mid-b)&(L<mid+b)).all(1))[0]:
    if items[k][0] not in g['ids'] and coll(shape,static(k)):
     hit[(name,title(k))]+=1
 print(g['name'],'hand center Z',z,'mm before lift,',len(ts),'positions.',dict(hit) or 'Clear.')
 return hit

for g in layout['groups']:
 if g['name'].startswith('Keeper '):
  low=pinch(g,161)
  assert not low,low
  pinch(g,178)
