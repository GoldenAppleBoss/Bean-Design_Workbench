"""Sample the actual service animation in mm, excluding intended sliding contacts."""
from inspect_bay import *
from collections import Counter
import itertools

def sweeps():
 groups=layout['groups']
 pack=groups[0]
 assert pack['ids']==['3001','3002','3003']
 moving=[index[x] for g in groups for x in g['ids']]
 frame,lo,hi=scene(2.2)
 @lru_cache(None)
 def fixed(k):
  return model(k,frame[k])
 failures=Counter()
 reported=set()
 def finding(h,t):
  failures[h]+=1
  if h not in reported:
   print('Interference',h,'first at',round(t,5),flush=True);reported.add(h)
 def check(j,m,t,ignore):
  mn,mx=bounds(j,m)
  obj=model(j,m)
  for k in near(lo,hi,mn,mx,.0001):
   if k not in ignore and coll(obj,fixed(k)):
    # At the fully seated face, recheck the nominal contact with exact BRep volumes.
    if items[k][1]=="Keeper index block" and abs(t-2.2)<1e-7:
     from samples import place
     fit=place(items[k][0]).intersect(place(items[j][0]))
     assert sum(abs(u.Volume()) for u in fit.Solids())<.0001
     continue
    finding((title(j),title(k)),t)
 for g in groups:
  if not g['name'].startswith('Keeper'):continue
  attached={index[k] for k in g['ids']}
  arm='left' if 'left' in g['name'] else 'right'
  ignored={*attached,*[k for k,i in enumerate(items) if i[1]=='Keeper return spring '+arm]}
  for t in np.unique(np.hstack([np.linspace(2.2,2.45,15),np.linspace(2.45,3.25,265),np.linspace(3.25,3.5,15)])):
   D=transform(g,t)
   for j in attached:check(j,D@items[j][8],t,ignored)
 # Locked and indexed open pin contact is controlled by bore checks.
 print('Checked both keeper sweeps including bonded liners. 0.5 degree increments and 0.5 mm lift increments.',flush=True)
 frame,lo,hi=scene(3.5)
 fixed.cache_clear()
 ids=[index[k] for k in pack['ids']]
 count=0
 for a,b in zip(pack['frames'][:5],pack['frames'][1:6]):
  n=int(np.ceil(max(np.linalg.norm(np.subtract(a[1:4],b[1:4])),2*abs(a[4]-b[4]))))
  for t in np.linspace(a[0],b[0],n+1):
   D=transform(pack,t)
   for j in ids:
    check(j,D@items[j][8],t,ids)
   count+=1
 print('Battery, sling and handle against remaining robot at',count,'poses per direction. Return path reversed.',flush=True)
 print('Hits',failures,flush=True)
 assert not failures
if __name__=='__main__':sweeps()
