"""Apply R4F profile replacements directly to the R4B AP214 host stream."""
from pathlib import Path
import re,io,gzip,hashlib,json
P=Path(__file__).resolve().parent
import os
H=Path(os.environ['BEAN_R4_CACHE']).resolve()/'R4B/host/light'
removed={*range(2,11),*range(14,23),*range(25,33),*range(35,49),377,378,379,394,395,396,*range(410,417),444,445}
tag=b'#20000001 = APPLICATION_PROTOCOL_DEFINITION'
end=b'#30000001 = APPLICATION_PROTOCOL_DEFINITION'
frozen=json.loads((H/'verified.json').read_bytes())['summary']['frame_sha256']
def sha(f):
 with f.open('rb') as h:return hashlib.file_digest(h,'sha256').hexdigest()
def readgroup(src,dst):
 # Read only the deployed transfer assembly, retaining the rest byte-for-byte.
 before=b''
 while True:
  raw=src.read(4194304)
  if not raw:raise ValueError("No mounted intake")
  part=before+raw
  if tag in part:
   first,tail=part.split(tag,1)
   if dst:dst.write(first)
   whole=tag+tail+src.read()
   block,other=whole.split(end,1)
   return block,end+other
  if dst:dst.write(part[:-len(tag)])
  before=part[-len(tag):]
def divide(block):
 idx=[m.start() for m in re.finditer(rb'(?m)^#\d+ = SHAPE_DEFINITION_REPRESENTATION\(',block)][1:]
 idx=[i for i in idx if b"PRODUCT("in block[i:i+700]]
 rows={}
 for i,next_i in zip(idx,idx[1:]+[len(block)]):
  k=int(re.search(rb"PRODUCT\(\s*'rigid-(\d+) ",block[i:i+800])[1])
  assert k not in rows,k
  rows[k]=memoryview(block)[i:next_i]
 return block[:idx[0]],rows
def anchor(i):
 return (20000011 if i<=445 else 24000011)+4*i
def block_shapes(head,keep):
 root=re.search(rb'(?s)#20000010 = SHAPE_REPRESENTATION\(.*?;\n',head)[0]
 allaxes={int(m)for m in re.findall(rb'(?m)^#(\d+) = AXIS2_PLACEMENT_3D',head)}-{20000011}
 keepaxes=[anchor(i)for i in keep]
 assert set(keepaxes)<=allaxes
 rows=','.join('#'+str(v)for v in [20000011,*keepaxes])
 part=("#20000010 = SHAPE_REPRESENTATION('',("+rows+"),#20001795);\n").encode()
 head=head.replace(root,re.sub(rb'((?:#\d+,){7})',rb'\1\n',part))
 rem={i+k for i in allaxes-set(keepaxes) for k in range(4)}
 return re.sub(rb'(?m)^#(\d+) = [^;]*;\n',lambda m:b'' if int(m[1]) in rem else m[0],head)
def shift(order,v):
 if v<=14:return 20000000+v
 if v<15+4*len(order):
  slot,off=divmod(v-15,4)
  return anchor(order[slot])+off
 assert v>=21+4*len(order),v
 return 25000000+v
def apply(src,dst):
 block,tail=readgroup(src,dst)
 head,old=divide(block)
 assert list(old)==list(range(1,446))
 patch=(P/'patch.step').read_bytes().split(b'DATA;',1)[1].split(b'ENDSEC;',1)[0]
 prefix,new=divide(patch)
 order=list(new)
 assert not set(order)&removed
 for t,k in enumerate(order):
  replacement=re.search(rb'(?ms)^#%d = AXIS2_PLACEMENT_3D.*?^#%d = DIRECTION[^;]*;\n'%(15+4*t,18+4*t),prefix)[0]
  replacement=re.sub(rb'#(\d+)',lambda m:b'#%d'%shift(order,int(m[1])),replacement)
  placement=anchor(k)
  if k<=445:
   pattern=rb'(?ms)^#%d = AXIS2_PLACEMENT_3D.*?^#%d = DIRECTION[^;]*;\n'%(placement,placement+3)
   head,n=re.subn(pattern,replacement,head)
   assert n==1
  else:head+=replacement
 hold=sorted((set(old)-removed)|set(order))
 dst.write(block_shapes(head,hold).replace(b'R2 transfer and intake',b'R4F independent roller pickup'))
 for i in hold:
  if i not in new:dst.write(old[i]);continue
  row=re.sub(rb"'(?:[^']|'')*'|#(\d+)",lambda m:m[0] if m[1] is None else b'#%d'%shift(order,int(m[1])),new[i])
  row=re.sub(rb"NEXT_ASSEMBLY_USAGE_OCCURRENCE\('\d+',",b"NEXT_ASSEMBLY_USAGE_OCCURRENCE('%d',"%(i+21),row)
  dst.write(row)
 dst.write(tail)
def verify():
 with gzip.open(P/'frame.step.gz','rb') as h:block,_=readgroup(h,None)
 head,records=divide(block)
 _,expect=divide((P/'patch.step').read_bytes().split(b'DATA;',1)[1].split(b'ENDSEC;',1)[0])
 assert set(records)==(set(range(1,446))-removed)|set(expect)
 with (P/'measured.step').open('wb') as f:
  f.write((P/'patch.step').read_bytes().split(b'DATA;',1)[0]+b'DATA;\n')
  f.write(block_shapes(head,list(expect)))
  for idx in expect:f.write(records[idx])
  f.write(b'ENDSEC;\nEND-ISO-10303-21;\n')
 print('recovered',len(expect),'of',len(records),'sha',sha(P/'frame.step.gz'),flush=True)
if __name__=='__main__':
 assert sha(H/'frame.step.gz')==frozen
 with gzip.open(H/'frame.step.gz','rb')as src,gzip.GzipFile(filename=str(P/'frame.tmp'),mode='wb',compresslevel=2,mtime=0)as dst:
  apply(src,dst)
 (P/'frame.tmp').replace(P/'frame.step.gz')
 verify()
