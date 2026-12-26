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
 for a,b in [('4214', '4212'), ('6162', '5049'), ('5007', '5005'), ('4077', '4064'), ('5136', '5085'), ('6148', '6104'), ('4130', '4128'), ('4131', '4088'), ('4132', '4086'), ('4132', '4131'), ('4176', '2006'), ('5132', '4179'), ('5132', '5062'), ('5131', '5029'), ('5062', '4179'), ('5062', '5049'), ('8021', '6239'), ('7247', '7020'), ('7247', '7022'), ('7247', '7163'), ('7249', '7021'), ('7249', '7022'), ('7284', '7174'), ('7291', '7024'), ('7113', '7247'), ('7113', '7112'), ('7113', '7115'), ('7001', '7290'), ('7128', '7137'), ('7228', '7248'), ('7220', '7161'), ('7229', '7161')]:
  pair=place(a).intersect(place(b))
  print(a,items[by[a]][1],b,items[by[b]][1],round(sum(abs(x.Volume()) for x in pair.Solids()),6),flush=True)
  assert sum(abs(x.Volume()) for x in pair.Solids()) < .0001,(a,b)
