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
 for a,b in [('5059','5057'),('4134','4132'),('4136','4092'),('3022','1041'),('3023','1041'),('8083','6263'),('6186','5061'),('7131','7021'),('7136','7135'),('7139','7141'),('5007','5005'),('4083','4070'),('5140','5095'),('6172','6128'),('7005','7003'),('7137','7181')]:
  pair=place(a).intersect(place(b))
  print(a,items[by[a]][1],b,items[by[b]][1],round(sum(abs(x.Volume()) for x in pair.Solids()),6),flush=True)
  assert sum(abs(x.Volume()) for x in pair.Solids()) < .0001,(a,b)
