"""Simplify only new parts in the six-robot viewer. Preserve the physics and STEP meshes."""
import gzip,json,sys
import numpy as np
import fast_simplification as simp
from pathlib import Path
root=Path(sys.argv[1])
file=root/'src/play/onyx-match.bin'
d=json.loads(gzip.decompress(file.read_bytes()))
wheels={r[3] for r in d['items'] if r[0].startswith('DR-ROOT-')}
for k in sorted({row[3] for row in d['items'] if row[0].startswith('DR-')}):
 v,t=d['mesh'][k]
 if len(t)<780:continue
 p,i=np.unique(np.array(v,dtype=float).reshape(-1,3),axis=0,return_inverse=True)
 if k in wheels:
  import cadquery as cq
  points,faces=cq.importers.importStep('ROOT.step').val().tessellate(.2,.48)
  q=np.array([v.toTuple() for v in points])*1000/25.4
  f=np.array(faces)
 else:
  q,f=simp.simplify(p,i.ravel()[np.array(t)].reshape(-1,3).astype(np.int32),target_count=max(170,len(t)//12))
 if not np.allclose(np.ptp(q,axis=0),np.ptp(p,axis=0),atol=22):continue
 d['mesh'][k]=[np.rint(q).astype(int).flatten().tolist(),f.flatten().tolist()]
print(sum(len(d['mesh'][r[3]][1])//3 for r in d['items']))
file.write_bytes(gzip.compress(json.dumps(d,separators=(',',':'),ensure_ascii=False).encode(),mtime=0))
