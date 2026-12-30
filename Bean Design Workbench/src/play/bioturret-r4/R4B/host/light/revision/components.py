from pathlib import Path
import sys,math,json,csv,gzip,hashlib,re,struct
from functools import lru_cache
import numpy as np
import build123d as b
import os
P=Path(__file__).resolve().parent
D=Path(os.environ['BEAN_R4_CACHE']).resolve()
R=D/'R4F/intake';A=D/'R4B';H=A/'host/light';C=D/'R4D';E=D/'R4E';Q=E/'preview/src/play';M=C/'preview/dist/play/bioturret-r4'
a={r['id']:r for r in json.loads((H/'active.json').read_bytes())};m={r['ID']:r for r in csv.DictReader((H/'host.csv').open(encoding='cp1252'))}
F=D.parent/'FrontStow/SeedRepair/r2/foldcad';IM=D/'intakeMass';swaps=json.loads((IM/'replacements.json').read_bytes())
L=D.parent/'Dumper-F/Library';U=D.parent/'bio27/vendor'
parts={f.stem:f for sub in [L/'transmission',L/'hardware',L/'chain',U]for f in sub.glob('WCP-*.step')}

@lru_cache(maxsize=120)
def original(i):
 path=IM/swaps[str(i)] if str(i) in swaps else F/(str(i)+'.brep')
 return b.import_brep(path).rotate(b.Axis.Z,90)
def bb(o):return np.r_[list(o.bounding_box().min),list(o.bounding_box().max)]
def vec(v):return np.round(v,3).tolist()
def desc(v):return ' '.join(str(round(float(t),3)) for t in v)
def name(i):return 'rigid-'+str(i)
@lru_cache(maxsize=28)
def vendor(k):
 f=parts['WCP-%04d'%k]
 return b.import_step(f)
if __name__=='__main__':
 for k in [2057,1239,1238,914,1420,564,993,1270,1271,1272,1264,2371,77,135,153,222,237,238,241,242,420,371,427,376]:
  o=vendor(k) if k>1000 or k in (564,993,914) else original(k)
  print(k,len(o.solids()),desc(bb(o)),round(o.volume,1))
  if k in [1420,564,993,2057,1239,914,237,242,420,371,222,238,241]:
   for f in sorted(o.faces().filter_by(b.GeomType.CYLINDER),key=lambda x:-x.area)[:7]:print(' r',round(f.radius,4),desc(bb(f)))

