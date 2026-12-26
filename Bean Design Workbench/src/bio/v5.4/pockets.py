"""Rear-face router reliefs. Preserve all seats and plate outlines.
Stock is the full depth. Pocket floors are internal dimensions in mm.
"""
cuts={}
# Full-thickness perimeter rib, minimum clearance outside the bore, residual floor
spec={'Crawler cheek':(4,5,1.5875),'Barn shield carrier web':(4,6,1.5875),
 'Barn shield rear bridge':(5,5,1.5875),'Barn shield relay cheek':(5,5,1.5875),
 'Pitch cheek':(5,6,1.5875),'Magazine web':(4,6,1.5875),
 'Slapdown truss':(5,6,1.5875),'Common tower':(5,6,1.5875),
 'Carrier strut':(5,6,3.175),'Walking yoke':(5,6,3.175),
 'Barn root':(6,7,3.175)}
def relief(name,k,out,d,holes):
 if name not in spec:return k
 if k in cuts:return cuts[k]
 rib,land,floor=spec[name]
 zone=out.buffer(-rib,join_style=1,quad_segs=4)
 for x,z,r in holes:zone=zone.difference(circle(x,z,r+land))
 # Full-thickness through-bearing lands. Keep additional webs at link attachments.
 if name=='Pitch cheek':
  for center in (A1,A2):
   for offz in (-29,29):zone=zone.difference(circle(center[0],center[1]+offz,8))
 if name=='Walking yoke':zone=zone.difference(rect(-325,375,325,402))
 if name=='Carrier strut':zone=zone.difference(rect(-125,367,125,411))
 if name=='Common tower':zone=zone.difference(rect(-160,90,155,130))
 if name=='Magazine web':zone=zone.difference(rect(55,90,134,149))
 if name=='Slapdown truss':zone=zone.difference(rect(310,305,368,370))
 zone=zone.buffer(-3.15).buffer(3.15,quad_segs=3).simplify(.18,preserve_topology=True)
 tools=[]
 for o in getattr(zone,'geoms',[zone]):
  if o.area<95:continue
  def wire(r):return cq.Wire.makePolygon([cq.Vector(x,y,-d/2-1) for x,y in list(r.coords)[:-1]],close=True)
  tools.append(cq.Solid.extrudeLinear(wire(o.exterior),[wire(w) for w in o.interiors],cq.Vector(0,0,1+d-floor)))
 if not tools:return k
 raw=shapes[k];part=raw.cut(cq.Compound.makeCompound(tools))
 assert len(part.Solids())==1 and part.isValid(),name
 print('Relief',name,round((raw.Volume()-part.Volume())*.0027,2),'g')
 # Keep a single definition per routed outline.
 cuts[k]=len(shapes);shapes.append(part.Solids()[0]);return cuts[k]
