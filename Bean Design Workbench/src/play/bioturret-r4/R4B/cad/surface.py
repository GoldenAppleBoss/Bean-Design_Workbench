"""Independent mesh check. Distances are scaled lower bounds to ideal, unloaded Seed at sampled states."""
import json,numpy as np,gzip,struct,math
from pathlib import Path
P=Path(__file__).resolve().parent
raw=gzip.decompress((P.parents[4]/'dist/play/bioturret-r4/r4.bin').read_bytes())
n=struct.unpack_from('<I',raw,4)[0];h=json.loads(raw[12:12+n]);start=12+n+(-n)%4
# At yaw zero in the launcher frame the +x axis points toward the Silo.
def tris():
 for item in h['items']:
  _,name,_,g,_,_,_,_,_,_,kind,sku,_,idx,org=item
  off,nv,nidx,t,q=h['bank'][idx]
  v=np.frombuffer(raw,'<i2',3*nv,offset=start+off).reshape((-1,3))/q+org
  faces=np.frombuffer(raw,'<u%d'%t,nidx,offset=start+off+nv*6+(-nv*6)%4).reshape((-1,3))
  yield name,g,sku,v[faces]
