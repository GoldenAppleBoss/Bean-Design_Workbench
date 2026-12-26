"""Right-side service fixture receiver. Loaded by flow.py after pitch geometry.

The shop pin is a removable tool, excluded from the running robot. See
service_pin.py for the pin solid, service coordinates and installation checks.
"""
def service_receiver():
 # Single 6061 billet. The guide supports the pin nearly to the moving cheek.
 # Two offset #10-32 taps and a coaxial M12 x 1.75 seat are shown at their
 # nominal major diameters, matching the other hardware in this assembly.
 cy=-243.4125
 end=-177.5
 ears=[(-31,345),(-51,320)]
 def boss(x,z,r,y,d):
  return cq.Solid.makeCylinder(r,d,(x,y,z),(0,1,0))
 outline=hull(ears+[(-45,336)],6.5)
 loop=cq.Wire.makePolygon([cq.Vector(x,cy,z) for x,z in list(outline.exterior.coords)[:-1]],close=True)
 flange=cq.Solid.extrudeLinear(loop,[],(0,10.5,0))
 body=flange.fuse(boss(-45,336,12,cy,end-cy)).clean()
 bore=boss(-45,336,5.05,cy-1,end-cy+2)
 seat=boss(-45,336,6,cy-1,11)
 body=body.cut(bore).cut(seat)
 for x,z in ears:
  body=body.cut(boss(x,z,2.413,cy-1,12.5))
 body=body.clean()
 assert len(body.Solids())==1 and body.isValid()
 add('Pit lock • fixed pin receiver',len(shapes),(0,0,0),gray,AL)
 shapes.append(body.Solids()[0])
 for x,z in ears:
  screw((x,-246.5875,z),'y',-1,12.7,n='Pit lock receiver screw')
service_receiver()
