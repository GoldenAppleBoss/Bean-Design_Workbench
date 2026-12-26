"""Chassis-mounted transfer bridge. All dimensions in mm.
The fixed hopper and rotating cassette share towers, never a rigid tie
across the pitch hinge. The feeds retain independent rollers and belts.
"""
from lockcam import tower_mount
cross_x=(73.,106.)
def side_bridge(s):
 # Machined seat, feet and nut bars. Faces at ±330.2 butt against
 # the inner walls of the side rails, not the removable pan.
 def cub(x0,x1,y0,y1,z0,z1):
  return cq.Solid.makeBox(x1-x0,y1-y0,z1-z0,(x0,min(s*y0,s*y1),z0))
 block=cub(-126.5,126.5,222,264,89.6,101.6)
 # Integral, tapped Barn cheek lands extend up from the rail arms.
 # Rear tower nut rail and diagonal intake strut foot.
 tabs=[cub(-117,41,231.4125,243.4125,101.6,122.5),cub(114,138,226.175,239.175,101.6,126)]
 for u in (-1,1):
  ends=sorted([u*94.9,u*121.55])
  tabs += [cub(*ends,264,330.2,89.6,101.6),cub(*ends,316.2,330.2,75.25,89.6)]
  pads=sorted([u*107.9,u*121.61875])
  tabs.append(cub(*pads,256,323,101.6,125.5))
 assembled=block.fuse(*tabs).clean()
 def tap(x,y,z,sign,length):
  return cq.Solid.makeCylinder(2.0193,length,(x,s*y,z),(0,sign*s,0))
 cuts=[tap(u*x,330.2,82.55,-1,12.4) for u in (-1,1) for x in (101.6,114.3)]
 cuts+=[tap(x,243.4125,113,-1,11) for x in (-107,-62,-17,28)]
 cuts+=[tap(x,226.175,115,1,11) for x in (119,131)]
 cuts+=[cq.Solid.makeCylinder(2.0193,11,(u*121.61875,s*y,118),(-u,0,0))
        for u in (-1,1) for y in (264,315)]
 # Router windows behind the tapped areas. Leave continuous edges.
 def windowcut(x,X,y,Y,z,Z):
  box=cub(x,X,y,Y,z,Z)
  return box.fillet(3.2,[e for e in box.Edges() if abs(e.Length()-(Z-z))<.001])
 for x,X in [(-90,-4),(4,90)]:cuts.append(windowcut(x,X,247,259,88,104))
 for u in (-1,1):
  x,X=sorted((u*99,u*117))
  cuts.append(windowcut(x,X,273,306,88,120))
 for x,X in [(-96,-73),(-51,-28),(-6,17)]:
  cuts.append(windowcut(x,X,230,245,106,125))
 billet=assembled.cut(cq.Compound.makeCompound(cuts)).clean()
 assert len(billet.Solids())==1 and billet.isValid()
 add('Rail saddle and nut bar',len(shapes),(0,0,0),gray,AL)
 shapes.append(billet.Solids()[0])
 for u in (-1,1):
  # Install before bumper fit. Insert screws inside the open tube.
  for x in (101.6,114.3):
   screw((u*x,331.7875*s,82.55),'y',s,12.7,n='Hopper rail anchor')
 for x in cross_x:
  for y,dirn in [(145.2375,-1),(154.7625,1)]:
   purch('Magazine locating collar','0799',(x,s*y,113),dark,xyz('y',s*dirn))
def tie_shafts():
 # 1/2 in 7075 hex, stock #10-32 tap drill. Accept bolts from the
 # outer faces of the two 1/8 in towers. One collar each side of each web.
 for x in cross_x:
  i=hexrod('Hopper through tie',(x,0,113),12.7,486.825,steel)
  provenance[i[0]][2]+=' Tap both ends #10-32 to 11 mm. Capture each web between two WCP-0799 collars.'
