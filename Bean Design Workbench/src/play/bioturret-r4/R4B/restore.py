"""Reassemble the native STEP in the current directory. Refuse to overwrite a file."""
import gzip, json, hashlib, pathlib, shutil, tempfile
from verify import site, read
source=site/'step'
m=read(source/'manifest.json')
target=pathlib.Path('BioTurret-R4B.step')
with tempfile.TemporaryFile() as joined:
 for f in m['files']:
  chunk=(source/f['name']).read_bytes()
  if hashlib.sha256(chunk).hexdigest()!=f['sha256']:raise ValueError(f['name'])
  joined.write(chunk)
 joined.seek(0)
 h=hashlib.sha256()
 with gzip.GzipFile(fileobj=joined) as data, target.open('xb') as out:
  while block:=data.read(1<<20):
   h.update(block)
   out.write(block)
 if h.hexdigest()!=read('cad/references-final.json')['uncompressedSHA256']:raise ValueError('STEP checksum mismatch')
print('Verified',target,h.hexdigest())
