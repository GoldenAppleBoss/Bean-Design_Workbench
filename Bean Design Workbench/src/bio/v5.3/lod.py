"""Generate a secondary tessellation for six-bot matches. Retain full preview meshes for inspection."""
import json,numpy as np,pickle,fast_simplification as simp
items,mesh,_,_=pickle.load(open('data.pkl','rb'))
meta=json.load(open('provenance.json'));out={}
def reduce(a,b,N):
 a,i=np.unique(np.round(a,4),axis=0,return_inverse=True)
 b=i.reshape(-1)[b]
 # Retain the actual surfaces at short distances and cluster only for match view.
 V,F=a,b
 for step in np.geomspace(.18, max(1.0,np.ptp(a,axis=0).max()*.14),19):
  _,keep,idx=np.unique(np.rint(a/step).astype(int),axis=0,return_index=True,return_inverse=True)
  f=idx.reshape(-1)[b]
  f=f[(f[:,0]!=f[:,1]) & (f[:,1]!=f[:,2]) & (f[:,0]!=f[:,2])]
  if len(f)<N*.44:break
  vv=a[keep]
  if np.any(np.ptp(vv,0)<.76*np.ptp(a,0)):break
  V,F=vv,f
  if len(F)<N*1.1:break
 if not np.isfinite(V).all() or np.any(np.ptp(V,0)<.5*np.ptp(a,0)):return a,b
 V=np.clip(V,a.min(0),a.max(0))
 V=(V-V.min(0))/np.maximum(np.ptp(V,0),1e-8)*np.ptp(a,0)+a.min(0)
 return V,F
# Thin returns and isolation pads can disappear if both sides of a
# surface fall in a single simplification cell. Use the STEP meshes.
full={row[3] for row in items if row[1].startswith(('Barn shield','Battery pad ')) or
      (row[6].startswith('Truck') and row[5]=='Cord')}
faces=0
for k,(a,b) in enumerate(mesh):
 key=meta['native'].get(str(k))
 n={'MK5nA':3600,'MK5nB':3600,'MK5nAF':1350,'MK5nBF':1350,'MK5nAW':900,'MK5nBW':900,'0940H':1650,'0941':1200,'am-3000a':1800,'1361':500,'0992':330,'0564':320,'0994':310,'0562':300,'1420':240,'0707':650,'1118':130,'PDH':1100,'0260':120}.get(key,600 if key else 1200)
 if k not in full and len(b)>1.2*n:
  print(k,key,len(b),flush=True);a,b=reduce(a,b,n)
  out[str(k)]=[np.rint(a*100).astype(int).flatten().tolist(),b.flatten().tolist()]
 faces+=len(b)*sum(i[3]==k for i in items)
print(len(out),faces,'triangles before small-part culling')
json.dump(out,open('play.json','w'),separators=(',',':'))
