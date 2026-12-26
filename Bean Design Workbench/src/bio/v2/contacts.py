from state import *
from pathlib import Path
from functools import lru_cache
@lru_cache(None)
def body(id):
 i=next(i for i in items if i[0]==id)
 M=pose(i[6])@i[8];r=Rotation.from_matrix(M[:3,:3]).as_rotvec();d=float(np.linalg.norm(r));axis=(r/d if d>1e-7 else [0,0,1])
 return cq.Shape.importBrep('brep/%s.brep'%i[3]).located(cq.Location(cq.Vector(*M[:3,3]),cq.Vector(*axis),deg(d)))
for row in Path('all.log').read_text().splitlines():
 label,seq=row.split('|')
 x,y,*_=seq.split()
 if 'TruckL' in label or 'Link0L' in label or 'Link1L' in label:continue
 try:
  v=body(x).intersect(body(y)).Volume()
  if v>.001:print(round(v,3),x,y,label.strip(),flush=True)
 except Exception as e:print('Review',x,y,label,flush=True)
