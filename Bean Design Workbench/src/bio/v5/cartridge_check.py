"""Check the actual fixed internal phases. Valid only for the pinned supplier revision."""
from functools import lru_cache
import cadquery as cq
@lru_cache(None)
def body(k):return cq.Shape.importBrep('cache/'+k+'.brep')
def rotate(k,angle):return body(k).rotate((0,0,0),(0,0,1),angle)
def test(a,b,phase):
 left=rotate(a,phase)
 right=body(b).translate((0,0,-19.05))
 fit=left.intersect(right)
 print(a,b,phase,len(fit.Solids()),round(fit.Volume(),6),flush=True)
if __name__=='__main__':
 for ang in [180,90,270,150,30]:
  test('PXsocket','1474',ang)
 for k in ['1473','1475']:test('PXsocket',k,180)
 for k in ['1473','1474','1475']:
  test(k,'PXcoupler',-18)
