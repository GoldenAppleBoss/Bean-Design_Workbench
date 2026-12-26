"""Lay out both sets of five adhesive stop pads from the actual built parts."""
from samples import by,items,place
import ezdxf
import math

name='BioBean-v5.4-pads.dxf'
drawing=ezdxf.new('R2010')
drawing.units=ezdxf.units.MM
model=drawing.modelspace()
r=1.5
arc=math.tan(math.pi/8)
def outline(w,h):
 # CCW polyline with four true quarter-circle corners. DXF bulge is tan(theta/4).
 return [(r,0,0),(w-r,0,arc),(w,r,0),(w,h-r,arc),
         (w-r,h,0),(r,h,arc),(0,h-r,0),(0,r,arc)]
area=0
for row in range(2):
 x=2
 for j in range(5):
  k=str(3070+row*5+j)
  pad=place(k)
  b=pad.BoundingBox()
  role=items[by[k]][1]
  assert role.startswith('Battery pad ')
  w,h=(b.xlen,b.ylen) if role.endswith('lip') else (b.zlen,b.ylen)
  w,h=round(w,4),round(h,4)
  mm2=w*h-(4-math.pi)*r*r
  assert abs(mm2*1.59-pad.Volume())<.001
  area+=mm2
  model.add_lwpolyline([(x+a,2+row*23+b,t) for a,b,t in outline(w,h)],format='xyb',close=True)
  x+=w+3
drawing.saveas(name)
check=ezdxf.readfile(name)
assert not check.audit().has_errors and check.units==ezdxf.units.MM
loops=list(check.modelspace())
assert len(loops)==10 and all(p.closed and p.dxftype()=='LWPOLYLINE' for p in loops)
assert all(sum(abs(x[2]-arc)<1e-9 for x in p.get_points('xyb'))==4 for p in loops)
print(f'{name}, mm. {len(loops)} closed cuts, four R{r} corners each. Net area {area:.2f} mm^2.')
