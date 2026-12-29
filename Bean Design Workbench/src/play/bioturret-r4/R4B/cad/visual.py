"""Pack the actual R4 STEP leaves in an independent view-only layer."""
from pathlib import Path
import csv,hashlib,sys,struct,gzip,json,io
import numpy as np
import build123d as b
P=Path(__file__).resolve().parent;J=P.parent
sys.path.append(str(J.parent/'R3/installed'))
from release import quantize
def sha(path):
 with path.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
def render(stem):
 src=(J/'host/light' if stem=='drive' else P)/(stem+'.step');data=json.loads(src.with_suffix('.json').read_bytes())['parts']
 caches=P/'cache';caches.mkdir(exist_ok=True)
 out=caches/(stem+'.bin');dig=sha(src)
 if out.exists()and (out.with_suffix('.txt')).read_text()==dig:return out
 root=b.import_step(src);print('Read',len(root.children),src.name,flush=True);assert len(root.children)==len(data)
 items=[];bank=[];ch=io.BytesIO()
 for j,(k,body)in enumerate(zip(data,root.children)):
  a=data[k];sku=a['source'];g=a.get('group','fixed') if stem!='drive' else 'host'
  bb=body.bounding_box()
  delta=np.max(np.abs(np.r_[list(bb.min),list(bb.max)]-a['limits']))
  assert delta<.015,(k,delta)
  material='Al';color=0xb9c3ca
  if sku in ('WCP-0941','WCP-0252','WCP-0253','WCP-0799','WCP-1405','WCP-1403','stealth50','7769 4in Stealth wheel 50A','6800-wheel25')or a['kind']=='installed envelope':
   color=0x272a2d;material='Motor' if sku=='WCP-0941' else 'Dark'
  if sku in ('WCP-2057','LYDL-A120','TTB-0130','WCP-0914','WCP-1420'):color=0x838e96
  if sku.startswith('REV-41-33') or 'Black' in sku:color=0x25272b;material='Motor'
  if sku=='am-3945':color=0x66a843;material='Urethane'
  v,t=body.tessellate(.10,.28)
  vertices=np.array([tuple(x) for x in v],dtype=float)
  org,q,v,t=quantize(vertices,np.asarray(t,dtype=np.int32),True)
  r=v.tobytes();u=t.tobytes()
  bank.append([ch.tell(),len(v),t.size,t.dtype.itemsize,q]);ch.write(r+b'\x00'*(-len(r)%4)+u+b'\x00'*(-len(u)%4))
  items.append([('RF'if stem=='B-fixed' else 'RD' if stem=='drive' else 'RH')+str(j).zfill(3),k,'R4',g,'',color,material,a['g'],[sku,a['connection'],'',''],'dry',a['kind'],sku,k,j,org])
  if j%50==0:print(j,k,flush=True)
 obj={'source':{src.name:dig},'items':items,'bank':bank}
 header=json.dumps(obj).encode()
 out.write_bytes(struct.pack('<I',len(header))+header+ch.getvalue());out.with_suffix('.txt').write_text(dig);return out
def pack(upper):
 bank=[];items=[];src={};chunks=io.BytesIO()
 for stem in ('B-fixed','drive',upper):
  v=render(stem).read_bytes();n=struct.unpack_from('<I',v)[0];r=json.loads(v[4:n+4]);src.update(r['source'])
  for a in r['items']:a[-2]+=len(bank);items.append(a)
  for a in r['bank']:a[0]+=chunks.tell();bank.append(a)
  chunks.write(v[n+4:])
 h=json.dumps(dict(bank=bank,items=items,stage='R4B powered feed',source=src,motion={})).encode()
 out=struct.pack('<4sII',b'BTR2',len(h),chunks.tell())+h+b'\x00'*(-len(h)%4)+chunks.getvalue()
 path=J/'site/r4.bin';path.parent.mkdir(parents=True,exist_ok=True)
 path.write_bytes(gzip.compress(out,compresslevel=4,mtime=0));print(path,sha(path),len(items),sum(r[2] for r in bank)//3)
if __name__=='__main__':pack(sys.argv[1] if len(sys.argv)>1 else 'B-yaw')
