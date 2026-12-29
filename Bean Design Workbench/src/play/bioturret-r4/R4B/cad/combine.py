"""Join the parked stock assemblies to the frozen BioTurret chassis without remeshing any part."""
import gzip,json,hashlib,re,sys,mmap
from pathlib import Path
P=Path(__file__).resolve().parent
host=P.parent/'host/light'/'frame.step.gz'
files=[P/'B-fixed.step',P/'B-yaw.step',host.parent/'drive.step',P.parent/'panels/R4B-sponsors.step']
dest=P/'BioTurret-R4B.step.gz'
E=b'ENDSEC;\nEND-ISO-10303-21;\n'
def digest(f):
 with f.open('rb') as fp:return hashlib.file_digest(fp,'sha256').hexdigest()
def run():
 assert digest(host)==json.loads((host.parent/'verified.json').read_bytes())['summary']['frame_sha256']
 with gzip.open(dest,'wb',compresslevel=2)as g,gzip.open(host,'rb')as f:
  first=f.read(20000)
  assert first.count(b'BioTurret R2 retained host')==3
  g.write(first.replace(b'BioTurret R2 retained host',b'BioTurret R4B'))
  while block:=f.read(4194304):
   if not f.peek(1):
    assert block.endswith(E)
    block=block[:-len(E)]
   g.write(block)
  for j,src in enumerate(files):
   shift=40000000+10000000*j;id=14991000+10*j
   g.write(f"""
#{id} = CONTEXT_DEPENDENT_SHAPE_REPRESENTATION(#{id+1},#{id+3});
#{id+1} = ( REPRESENTATION_RELATIONSHIP('','',#{shift+10},#10) REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION(#{id+2}) SHAPE_REPRESENTATION_RELATIONSHIP() );
#{id+2} = ITEM_DEFINED_TRANSFORMATION('','',#{shift+11},#11);
#{id+3} = PRODUCT_DEFINITION_SHAPE('Placement','',#{id+4});
#{id+4} = NEXT_ASSEMBLY_USAGE_OCCURRENCE('{9990+j}','{src.stem}','',#5,#{shift+5},$);
""".encode())
   with src.open('rb')as raw,mmap.mmap(raw.fileno(),0,access=mmap.ACCESS_READ) as m:
    assert b'#5 = PRODUCT_DEFINITION('in m[:2800] and b'#10 = SHAPE_REPRESENTATION('in m[:2800]
    start=m.find(b'DATA;')+5;end=m.find(b'ENDSEC;',start);assert start>5 and end>start
    while start<end:
     to=min(end,start+1048576)
     if to<end:
      nex=m.find(b';\n#',to,end)
      to=nex+1 if nex>0 else end
     g.write(re.sub(rb"'(?:[^']|'')*'|#(\d+)",lambda a:a[0] if a[1] is None else b'#%d'%(shift+int(a[1])),m[start:to]))
     start=to
    print('installed',src.name,flush=True)
  g.write(E)
 d={f.name:digest(f) for f in [host,*files,dest]}
 (P/'package.json').write_text(json.dumps(d,indent=2));print(d)
if __name__=='__main__':run()
