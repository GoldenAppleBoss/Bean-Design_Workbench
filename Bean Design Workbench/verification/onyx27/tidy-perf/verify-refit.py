import gzip,sys,csv,json,subprocess,base64,tempfile,mmap
from pathlib import Path
# Pass the generated CAD folder, or src/crystal in the public checkout.
here=Path(__file__).resolve().parent
p=Path(sys.argv[1]).resolve()
from refit import rewrite
with (p/'Onyx-27.html').open('rb') as source:
    with mmap.mmap(source.fileno(),0,access=mmap.ACCESS_READ) as buf:
        tag=b'id="asset-play">'
        i=buf.find(tag)+len(tag)
        j=buf.find(b'<',i)
        code=gzip.decompress(base64.b64decode(buf[i:j])).decode('utf8')
wanted={"S0615","S0826","S1200","T0165","DR-E248B4-0","DR-MOUNTL-0"}
lookup={int(row['Mesh']):row['ID'] for row in csv.DictReader((p/'r9-parts.csv').open(encoding='utf8')) if row["ID"] in wanted}
with gzip.open(p/'onyx-r9.bin') as f:
 b=f.read(9)
 assert b==b'{"mesh":['
 data=b'';mesh={};n=0
 while n<=max(lookup):
  x=f.read(262144)
  assert x
  parts=(data+x).split(b']],[')
  data=parts.pop()
  for part in parts:
   if n in lookup:
    obj=json.loads((b'[' if n else b'')+part+b']]')
    print(n,lookup[n],len(obj),len(obj[0])//3,len(obj[1])//3)
    mesh[lookup[n]]=obj
   n+=1

assert set(mesh)==wanted
with tempfile.TemporaryDirectory() as tmp:
    q=Path(tmp)
    (q/'samples.json').write_text(json.dumps(mesh,separators=(',',':')))
    (q/'rev.js').write_bytes(code.encode())
    (q/'proto.js').write_bytes(rewrite(code).encode())
    subprocess.run(['node','--max-old-space-size=128',str(here/'prove.cjs')],cwd=q,check=True)
