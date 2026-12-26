"""Verify cushion placement using actual BReps, including the battery's cover step."""
from samples import by,items,mass,place,cq
import json
from pathlib import Path

service=json.loads(Path('service.json').read_text())
shell=place('3001')
def volume(shape):
 return sum(abs(s.Volume()) for s in shape.Solids())
def overlap(a,b):
 return volume(a.intersect(b))
def label(k):
 return items[by[k]][1]
def near(a,b,tol=.001):
 assert abs(a-b)<tol,(a,b)
def step(shape,d,scale):
 return shape.translate(cq.Vector(*(v*scale for v in d)))

pads=[k for k in by if label(k).startswith('Battery pad ')]
assert pads==[str(i) for i in range(3070,3080)]
tot=0
thickness=1.59
axis={'front':(-1,0,0),'rear':(1,0,0),'lip':(0,0,-1)}
print('Nominal cut-stock fit, all linear dimensions in mm.')
print('ID     role              gap     bonded area   initial contact patch (mm^2)')
for side,hook,keeper in [('left','3005','3009'),('right','3012','3016')]:
 group=next(g for g in service['groups'] if g['name']=='Keeper '+side)
 for k in pads[:5] if side=='left' else pads[5:]:
  role=label(k)[12:]
  p=place(k)
  rear=role.startswith('rear')
  assert (k in group['ids'])==rear
  if not rear:assert not any(k in g['ids'] for g in service['groups'])
  substrate=place(keeper if rear else hook)
  normal=axis['lip' if role.endswith('lip') else role.split()[0]]
  # Full adhesive footprint on aluminum. Test using a 0.1 mm interference copy.
  area=volume(p)/thickness
  near(p.distance(substrate),0)
  near(overlap(p,substrate),0)
  near(overlap(step(p,normal,-.1),substrate)/.1,area)
  gap=p.distance(shell)
  near(gap,.664 if normal[2] else .610)
  # The exact battery model includes edge radii, so flat contact can be
  # smaller than the full pad. Measure with a 0.01 mm seating probe.
  bearing=overlap(step(p,normal,gap+.01),shell)/.01
  assert 0.75*area < bearing < area+.01,(k,bearing,area)
  for j in pads:
   if j<k:assert p.distance(place(j))>.01
  tot+=mass(items[by[k]])
  print('%s   %-16s  %.3f     %6.1f               %6.1f'%(k,role,gap,area,bearing))
print('Ten pads, estimated mass %.3f g, density 0.64 g/cm^3.'%(1000*tot))
pack=sum(mass(items[by[k]]) for k in ('3001','3002','3003'))
for label,a,b in [('One end',1,.61),('Upward',1.054,.664)]:
 old,new=(pack*9.80665*g for g in [a,b])
 print('%s travel at 1 g net relative acceleration, starting at rest. Energy at first contact %.2f to %.2f mJ (%.1f%% less).'%(label,old,new,100*(1-new/old)))
print('No static preload. Illustrative travel model only. Delivered force, retention and bond life require testing.')
