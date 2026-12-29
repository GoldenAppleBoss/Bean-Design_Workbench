"""One-piece machined rib replaces the straight host tube. Forward, left, up in mm."""
import build123d as b
def build(solids):
 def stock(x0,x1,y0,y1,z0,z1):
  return b.Solid.make_box(y1-y0,x1-x0,z1-z0,b.Plane(origin=(y0,-x1,z0)))
 # At the right end, overfly the exposed shaft between its end and pinion.
 jog=stock(136.65,149.35,-200.025,-171.5,450.977,463.677)
 pad=stock(136.65,149.35,-200.025,-184.5,447.802,450.977)
 top=stock(136.65,172.9,-182.25,-167.5,455,463.677)
 beam=stock(160.2,172.9,-169,200.025,450.977,463.677)
 rib=beam.fuse(top,jog,pad).clean()
 for x,y in ((143,-192.405),(166.55,192.405)):
  bore=b.Solid.make_cylinder(4.05,15,b.Plane(origin=(y,-x,450.977)))
  rib=rib.cut(bore)
  if y<0:rib=rib.cut(b.Solid.make_cylinder(3.175,5,b.Plane(origin=(y,-x,447))))
 assert rib.is_valid and len(rib.solids())==1
 return set(),[('Keeper stepped front rib','fixed','aluminum',2700,rib.solids()[0])]
