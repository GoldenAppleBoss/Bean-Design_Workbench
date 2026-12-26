"""Static mounting details for BioBean. Loaded from lower.py with model and supply."""
# WCP tube 1 x 2, 1/16 wall. Model hardware on its actual supplier seat datums.
skin=1.5875
rail_inner=330.2
rail_outer=355.6
wood_in=363.6625
wood_out=379.5375
pan_face=rail_inner-skin
pad=wood_in-rail_outer
boltrow=[(j*d,z) for j in (-1,1) for d,z in [(101.6,57.15),(63.5,82.55)]]
cornerrow=[(j*330.2,z) for j in (-1,1) for z in (54,112)]
side_bore=2.4892
cb_depth=8.2
tap_depth=9.45
def structural_shape(key,part):
 assert len(part.Solids())==1 and part.isValid(),key
 return source(('frame',key),None,part.Solids()[0])
def cut_holes(part,tools):
 return part.cut(cq.Compound.makeCompound(tools))
def structure_backer(ax,s):
 # Side boards overlap the ends. Full-depth foam laps over the exposed end grain.
 half=wood_in if ax else wood_out
 key=('board',half)
 if key not in cache:
  part=cq.Solid.makeBox(15.875,2*half,115,(wood_in,-half,25.5))
  cuts=[]
  for row,depth in [(boltrow,cb_depth),(cornerrow,tap_depth)]:
   for u,z in row:
    cuts.append(cq.Solid.makeCylinder(2.60,20,(wood_in-1,u,z),(1,0,0)))
    cuts.append(cq.Solid.makeCylinder(5.4,depth+1,(wood_out-depth,u,z),(1,0,0)))
  cache[key]=structural_shape(key,cut_holes(part,cuts))
 yaw=(0 if ax else 90)+(180 if s<0 else 0)
 add('Bumper backer',cache[key],(0,0,0),steel,'Backer',(0,0,yaw))

def formed_pan():
 # 1.5 t inside bend. Quarter-cylinders are tangent to both the deck and
 # the rail flanges. The physical pan is one solid, with no welded corners.
 ri=1.5*skin
 ro=ri+skin
 edge=rail_inner-ro
 bottom=27-skin/2
 zc=bottom+ro
 o=unary_union([rect(-edge,-145,edge,145),rect(-135,-edge,135,edge)])
 for s in (-1,1):
  for j in (-1,1):
   for z in range(4):o=o.difference(cham(s*(148+z*42),j*124,32,20,4))
 # Construct as one shape. No separate rail returns or hidden straps.
 def loop(q):
  return cq.Wire.makePolygon([cq.Vector(x,y,bottom) for x,y in list(q.coords)[:-1]],close=True)
 o=shapely.geometry.polygon.orient(o)
 floor=cq.Solid.extrudeLinear(loop(o.exterior),[loop(q) for q in o.interiors],(0,0,skin))
 anchors=[(x,y) for x in (-40,40) for y in (-104,104)]
 anchors.extend((x,y) for x in (-97,97) for y in (-63.5,63.5))
 floor=cut_holes(floor,[cq.Solid.makeCylinder(2.55,10,(x,y,24)) for x,y in anchors])
 tabs=[]
 for h,ang in [(145,0),(135,90)]:
  elbow=(cq.Workplane('XZ',origin=(0,h,0)).moveTo(edge,bottom)
   .threePointArc((edge+ro/2**.5,zc-ro/2**.5),(rail_inner,zc))
   .lineTo(pan_face,zc)
   .threePointArc((edge+ri/2**.5,zc-ri/2**.5),(edge,bottom+skin))
   .close().extrude(2*h).val())
  # The ears use the high row. The two end clamps and captive center bolt use
  # the low row. Leave the adjacent saddle and fold towers unobstructed.
  outline=[(-h,zc),(h,zc),(h,61),(h-9,70),(89,70),(74,91),(53,91),
           (38,70),(-38,70),(-53,91),(-74,91),(-89,70),(-h+9,70),(-h,61)]
  wire=cq.Wire.makePolygon([cq.Vector(pan_face,y,z) for y,z in outline],close=True)
  flange=cq.Solid.extrudeLinear(wire,[],(skin,0,0))
  flange=cut_holes(flange,[cq.Solid.makeCylinder(side_bore,4,(pan_face-1,u,z),(1,0,0)) for u,z in boltrow+[(0,57.15)]])
  for yaw in (ang,ang+180):
   tabs.extend(t.rotate((0,0,0),(0,0,1),yaw) for t in [elbow,flange])
 pan=floor.fuse(*tabs).clean()
 p=structural_shape('formed pan',pan)
 add('Cross pan • integral bent flanges',p,(0,0,0),gray,AL)

def structure_fasteners():
 # Mating planes run from the outside face of the wood to the inside face of the pan.
 for ax in ('x','y'):
  for s in (-1,1):
   def point(r,u,z):return (s*r,u,z) if ax=='x' else (u,s*r,z)
   def washer(r,u,z):
    purch('Frame washer','0197',point(r,u,z),steel,ydir(ax,s))
   def nut(r,u,z,d):
    purch('Frame thin lock nut','0326',point(r,u,z),steel,ydir(ax,d),kg=.00136)
   # A captured nut in the rail retains each pan leg when bumpers are removed.
   washer(pan_face-.4,0,57.15)
   purch('Permanent deck clamp','0266',point(pan_face-.8-31.193,0,57.15),dark,xyz(ax,s))
   washer(rail_inner+skin+.4,0,57.15)
   nut(rail_inner+skin+.8+2.3749,0,57.15,s)
   # Relieved packers spread impact load across the outer face of the 2 x 1.
   for j in (-1,1):
    mounts=[(101.6*j,57.15),(63.5*j,82.55)]
    padoutline=hull(mounts,11.1)
    plane('Backer load spreader',padoutline,pad,point((wood_in+rail_outer)/2,0,0),gray,AL,ax,[(u,z,2.55) for u,z in mounts])
   for u,z in boltrow:
    # The tube is sleeved between its two walls. Insert from the open
    # rail ends before fitting the SDS corners.
    stock('Rail crush tube','0226',point(342.9,u,z),25.4-2*skin,gray,(0,0,0 if ax=='x' else 90))
    outer=wood_out-cb_depth
    washer(outer+.4,u,z)
    purch('Backer captive through bolt','0259',point(outer+.8+2.5654,u,z),dark,xyz(ax,s),kg=.00635)
    washer(pan_face-.4,u,z)
    nut(pan_face-.8-2.3749,u,z,-s)
   for u,z in cornerrow:
    f=wood_out-tap_depth
    washer(f+.4,u,z)
    purch('Corner splice SHCS','0266',point(f+.8+31.193,u,z),dark,xyz(ax,-s))
 # Legs are within the gap between the frame and the backers. Threads
 # are represented by their nominal major diameter, not explicit helices.
 aa=wood_in-6.35
 end=wood_in-50.8
 corner=poly([(end,aa),(aa-3,aa),(aa,aa-3),(aa,end),(wood_in,end),(wood_in,wood_in),(end,wood_in)])
 wire=cq.Wire.makePolygon([cq.Vector(x,y,42) for x,y in list(corner.exterior.coords)[:-1]],close=True)
 angle=cq.Solid.extrudeLinear(wire,[],(0,0,82))
 tools=[]
 for z in (54,112):
  tools.extend([cq.Solid.makeCylinder(2.413,10,(aa-1,330.2,z),(1,0,0)),
                cq.Solid.makeCylinder(2.413,10,(330.2,aa-1,z),(0,1,0))])
 key=structural_shape('corner splice',cut_holes(angle,tools))
 for yaw in (0,90,180,270):
  add('Bumper corner splice • tapped',key,(0,0,0),gray,AL,(0,0,yaw))

def battery_stop(s,z):
 # A tapped 12 mm web, seated and clamped to the pan. The central windows
 # leave a full section above each screw station.
 web=rect(-88,z,88,z+34)
 for y in (-31,0,31):web=web.difference(cham(y,z+17,25,21,6))
 wire=lambda q:cq.Wire.makePolygon([cq.Vector(-6,y,h) for y,h in list(q.coords)[:-1]],close=True)
 if 'stop web' not in cache:
  part=cq.Solid.extrudeLinear(wire(web.exterior),[wire(q) for q in web.interiors],(12,0,0))
  part=cut_holes(part,[cq.Solid.makeCylinder(2.413,13,(0,y,z-1)) for y in (-63.5,63.5)])
  cache['stop web']=structural_shape('windowed stop',part)
 add('Battery angle stop',cache['stop web'],(s*97,0,0),gray,AL)
