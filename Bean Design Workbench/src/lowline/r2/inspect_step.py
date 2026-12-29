import build123d as bd, gzip, csv, json, hashlib
from pathlib import Path
root=Path('baseline')
src=root/'dist/play/2910'
rows=list(csv.DictReader(open(src/'lowline.csv')))
pack=json.loads(gzip.decompress((src/'lowline.bin').read_bytes()))
def load():
 data=gzip.decompress((src/'lowline.step.gz').read_bytes())
 assert hashlib.sha256(data).hexdigest()==rows[0]['step_sha256']
 from tempfile import NamedTemporaryFile
 with NamedTemporaryFile(suffix='.step',delete_on_close=False) as temp:
  temp.write(data);temp.close()
  return list(bd.import_step(temp.name).solids())
if __name__=='__main__':
 ss=load()
 print(len(ss),sum(abs(s.volume-float(r['volume_mm3']))>.1 for s,r in zip(ss,rows)))
 for i in [0,216,373,385]:
  s=ss[i];print(i+1,s.volume,s.bounding_box(),[round(e.length,2) for e in s.edges()][:14])
 print([(i+1,r['component']) for i,r in enumerate(rows) if r['family']=='receiver keeper'])
