"""R4B match drawing LOD. Run from src/play with no CAD or network access."""
from pathlib import Path
import argparse
import hashlib
import json
import gzip
import struct
import runpy
import numpy as np

parser=argparse.ArgumentParser(description=__doc__)
here=Path(__file__).resolve().parent
parser.add_argument('--play',type=Path,default=here)
parser.add_argument('--assets',type=Path,default=here.parents[1]/'dist/play/bioturret-r4')
parser.add_argument('--out',type=Path)
args=parser.parse_args()
lod=runpy.run_path(str(args.play/'bioturret-lod.py'),run_name='lod')
read,unpack,reduce_surface,limits=[lod[k] for k in ('read','unpack','reduce_surface','limits')]

def build():
 source=args.assets/'r4.bin'
 dest=args.out or args.assets/'match.bin'
 assert source.resolve()!=dest.resolve()
 h,raw=read(source)
 assert h['stage']=='R4B powered feed' and len(h['items'])==689
 assert h['source']['B-yaw.step'].startswith('1420b8fc4a6d')
 bank,data=[],bytearray()
 for row in h['bank']:
  v,f=unpack(raw,row)
  q=row[4]
  xyz,faces=reduce_surface(v,f,q)
  assert np.array_equal(limits(xyz),limits(v))
  width=2 if len(xyz)<65536 else 4
  bank.append([len(data),len(xyz),int(faces.size),width,q])
  for a in (xyz.astype('<i2'),faces.astype('<u'+str(width))):
   data.extend(a.tobytes())
   data.extend(bytes(-len(data)%4))
 header=dict(h,stage='R4B match',bank=bank)
 text=json.dumps(header,ensure_ascii=False,separators=(',',':')).encode()
 buffer=struct.pack('<4sII',b'BTR2',len(text),len(data))+text+bytes(-len(text)%4)+data
 blob=gzip.compress(buffer,compresslevel=6,mtime=0)
 dest.write_bytes(blob)
 new,payload=read(dest)
 assert new==header and new['items']==h['items']
 for original,packed in zip(h['bank'],bank,strict=True):
  v,f=unpack(raw,original)
  xyz,tris=unpack(payload,packed)
  assert original[-1]==packed[-1] and np.array_equal(limits(v),limits(xyz))
  assert len(tris)<=len(f)
 def count(m):return sum(m['bank'][r[-2]][2]//3 for r in m['items'])
 rest=sum(count(read(args.assets/(part+'.bin'))[0]) for part in ('host','panels'))
 print(json.dumps(dict(fullTriangles=rest+count(h),matchTriangles=sum(count(read(args.assets/(part+'.bin'))[0]) for part in ('lite','panels'))+count(new),movingModuleMeshes=len(bank),
   byteCount=len(blob),sha256=hashlib.sha256(blob).hexdigest()),indent=2))

if __name__=='__main__':build()
