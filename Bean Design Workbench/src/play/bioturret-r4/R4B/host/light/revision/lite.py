"""Retain every occurrence and exact extrema. Reduce only revised powered-head surfaces."""
from pathlib import Path
import argparse,gzip,hashlib,json,struct,runpy
import numpy as np
P=Path(__file__).resolve().parent
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--play',type=Path,default=P.parents[4])
cli.add_argument('--source',type=Path,default=P/'host.bin')
cli.add_argument('--out',type=Path,default=P/'lite.bin')
a=cli.parse_args()
assert a.source.resolve()!=a.out.resolve()
lod=runpy.run_path(str(a.play/'bioturret-lod.py'),run_name='lod')
read,unpack,reduce_surface,limits=[lod[k]for k in ('read','unpack','reduce_surface','limits')]
h,raw=read(a.source)
rev={'rigid-'+k for k in json.loads((P/'parts.json').read_bytes())}
new={row[-2]for row in h['items']if row[0]in rev}
assert not new.intersection(row[-2]for row in h['items']if row[0]not in rev)
bank,data=[],bytearray()
for i,row in enumerate(h['bank']):
 v,f=unpack(raw,row)
 q=row[4]
 # Give small sprockets a larger screen-space budget. Only source vertices survive.
 xyz,faces=reduce_surface(v,f,max(1,q/4))if i in new and len(f)>1050 else (v,f)
 assert np.array_equal(limits(xyz),limits(v))
 width=2 if len(xyz)<65536 else 4
 bank.append([len(data),len(xyz),int(faces.size),width,q])
 for arr in (xyz.astype('<i2'),faces.astype('<u'+str(width))):
  data.extend(arr.tobytes());data.extend(bytes(-len(data)%4))
header=dict(h,bank=bank)
text=json.dumps(header,ensure_ascii=False,separators=(',',':')).encode()
buffer=struct.pack('<4sII',b'BTR2',len(text),len(data))+text+bytes(-len(text)%4)+data
blob=gzip.compress(buffer,compresslevel=6,mtime=0)
a.out.write_bytes(blob)
g,payload=read(a.out)
assert g==header
for i,(original,packed)in enumerate(zip(h['bank'],bank,strict=True)):
 v,f=unpack(raw,original)
 xyz,tris=unpack(payload,packed)
 assert original[-1]==packed[-1]and np.array_equal(limits(v),limits(xyz))
 assert len(tris)<=len(f)
 if i not in new:assert np.array_equal(v,xyz) and np.array_equal(f,tris)
def count(m,amended=False):return sum(m['bank'][r[-2]][2]//3 for r in m['items'] if not amended or r[0]in rev)
evidence=dict(inspector=count(h),match=count(g),amended=count(g,True),meshes=len(bank),revised=len(new),byteCount=len(blob),source=hashlib.sha256(a.source.read_bytes()).hexdigest(),lite=hashlib.sha256(blob).hexdigest())
print(evidence)
(P/'lite.json').write_text(json.dumps(evidence,indent=2)+'\n')

