"""Write the static mesh, BOM and multi-volume transfer for Workbench."""
from pathlib import Path
import gzip,json,hashlib,sys,shutil
src=Path(sys.argv[1]);dest=Path(sys.argv[2]);dest.mkdir(exist_ok=True,parents=True)
doc=json.loads(gzip.decompress((src/'biobean5.1.bin').read_bytes()))
doc['play']=json.load(open('play.json'))
(dest/'biobean5.1.bin').write_bytes(gzip.compress(json.dumps(doc,separators=(',',':')).encode(),7,mtime=0))
shutil.copyfile(src/'BOM.csv',dest/'biobean5.1.csv')
shutil.copyfile(src/'exceptions.csv',dest/'biobean5.1-custom.csv')
d=dest/'biobean5.1-step';d.mkdir(exist_ok=True)
parts=[]
with open(src/'BioBean-v5.1.step.gz','rb') as f:
 while data:=f.read(2400000):
  path=d/('%03d.bin'%len(parts));path.write_bytes(data)
  parts.append([path.relative_to(dest).as_posix(),len(data)])
(dest/'BioBean-v5.1.step.json').write_text(json.dumps(dict(files=parts,sha256=doc['source'],length=(src/'BioBean-v5.1.step').stat().st_size)))
print('chunks',len(parts))
