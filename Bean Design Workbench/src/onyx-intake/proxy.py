"""Decimate the imported AM wheel for the six-robot Playground view only."""
import gzip,json,sys
import numpy as np
import fast_simplification as simp
from pathlib import Path
root=Path(sys.argv[1])
file=root/'src/play/onyx-match.bin'
d=json.loads(gzip.decompress(file.read_bytes()))
k=next(row[3] for row in d['items'] if row[0]=='V20-W0-0')
v,t=d['mesh'][k]
p,i=np.unique(np.array(v,dtype=float).reshape(-1,3),axis=0,return_inverse=True)
q,f=simp.simplify(p,i.ravel()[np.array(t)].reshape(-1,3).astype(np.int32),target_count=680)
assert np.allclose(np.ptp(q,axis=0),[2250,2250,1000],atol=32)
d['mesh'][k]=[np.rint(q).astype(int).flatten().tolist(),f.flatten().tolist()]
file.write_bytes(gzip.compress(json.dumps(d,separators=(',',':'),ensure_ascii=False).encode(),mtime=0))
