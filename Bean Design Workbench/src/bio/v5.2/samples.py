"""Quantify selected potential static overlaps from the preliminary triangle log, mm^3."""
from state import *
from functools import lru_cache
poses=state((0,0,0))
by={row[0]:i for i,row in enumerate(items)}
@lru_cache(None)
def place(k):
 j=by[k]
 raw=cq.Shape.importBrep('brep/%s.brep'%items[j][3])
 M=poses[j];r=Rotation.from_matrix(M[:3,:3]).as_rotvec()
 d=float(np.linalg.norm(r));axis=r/d if d>1e-7 else [0,0,1]
 return raw.moved(cq.Location(cq.Vector(*M[:3,3]),cq.Vector(*axis),deg(d)))
if __name__=='__main__':
 for a,b in [('4220', '4218'), ('6186', '5063'), ('7164', '7021'), ('7169', '7168'), ('7172', '7174'), ('5007', '5005'), ('4083', '4070'), ('5150', '5099'), ('6172', '6128'), ('7005', '7003'), ('7170', '7214'), ('4136', '4134'), ('4137', '4094'), ('4138', '4092'), ('4138', '4137'), ('4182', '2006'), ('5146', '4185'), ('5146', '5076'), ('5145', '5043'), ('5076', '4185'), ('5076', '5063'), ('7151', '7145'), ('7161', '7155'), ('8021', '6263'), ('3046', '1041'), ('3047', '1041'), ('3007','3009'), ('3014','3016'), ('3001','3002'), ('3001','3005'), ('3001','3009'), ('3001','3012'), ('3001','3016')]:
  pair=place(a).intersect(place(b))
  print(a,items[by[a]][1],b,items[by[b]][1],round(sum(abs(x.Volume()) for x in pair.Solids()),6),flush=True)
  assert sum(abs(x.Volume()) for x in pair.Solids()) < .0001,(a,b)
