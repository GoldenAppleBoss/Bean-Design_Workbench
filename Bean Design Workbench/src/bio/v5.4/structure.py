"""Static mounting details for BioBean. Loaded from lower.py with model and supply."""
# WCP tube 1 x 2, 1/16 wall. Model hardware on its actual supplier seat datums.
skin=1.5875
rail_inner=330.2
rail_outer=355.6
wood_in=363.6625
wood_out=379.5375
deck_z=44.45
pan_bottom=deck_z-skin
pad=wood_in-rail_outer
boltrow=[(j*d,z) for j in (-1,1) for d,z in [(101.6,57.15),(63.5,82.55)]]
cornerrow=[(j*330.2,z) for j in (-1,1) for z in (54,112)]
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

def deck_xy(ax,s,u):
 return (342.9*s,u) if ax=='x' else (u,342.9*s)

def flat_pan():
 # One 1/16 in 6061 blank. The last 25.4 mm of each leg seats directly
 # under the tube. Roll the plan-view inside corners, no formed returns.
 outline=unary_union([rect(-rail_outer,-145,rail_outer,145),rect(-135,-rail_outer,135,rail_outer)])
 for ax,w in [('x',145),('y',135)]:
  half=pan_stations[ax][-1]+10
  wing=poly([(254,-w),(321,-half),(rail_outer,-half),(rail_outer,half),(321,half),(254,w)])
  for angle in ([0,180] if ax=='x' else [90,270]):
   outline=outline.union(affinity.rotate(wing,angle,origin=(0,0)))
 profile=outline.simplify(.0001,preserve_topology=True)
 wire=cq.Wire.makePolygon([cq.Vector(x,y,pan_bottom) for x,y in list(profile.exterior.coords)[:-1]],close=True)
 floor=cq.Solid.extrudeLinear(wire,[],(0,0,skin))
 def corners(body,select):
  return [e for e in body.Edges() if abs(e.Length()-skin)<1e-5 and select(abs(e.Center().x),abs(e.Center().y))]
 floor=floor.fillet(25.4,corners(floor,lambda x,y:x<136 and y<146))
 floor=floor.fillet(6.35,corners(floor,lambda x,y:max(x,y)>250))
 cutters=[cq.Solid.makeCylinder(2.55,5,(*deck_xy(ax,s,u),pan_bottom-1))
          for ax,stations in pan_stations.items() for s in (-1,1) for u in stations]
 floor=cut_holes(floor,cutters)
 # Flat through cuts, no recesses or bends. Preserve diagonal bridges, guides and electronics.
 for x,y,w,h in [(-172,0,100,46),(-67,0,80,46),(-294,0,80,95),
                 (95,0,90,106),(200,0,82,40),(303,0,58,112),
                 (206,121,135,26),(206,-121,135,26),
                 (0,120,110,26),(0,-120,110,26),
                 (-102,214,32,126),(102,214,32,126),(0,308,190,24),
                 (0,-306,195,32)]:
  cutter=cq.Solid.makeBox(w,h,6,(x-w/2,y-h/2,41))
  cutter=cutter.fillet(10,[e for e in cutter.Edges() if abs(e.Length()-6)<.001])
  floor=floor.cut(cutter)
 pan=pan_access(floor)
 key=structural_shape('flat pan',pan)
 reg(add('Flat bellypan • 6061',key,(0,0,0),gray,AL),'','Custom',
     'Flat 1.5875 mm 6061 aluminum sheet. 40 × Ø5.10 rail bores. No bends.')

def permanent_clamp(ax,s,u):
 x,y=deck_xy(ax,s,u)
 # Driver from below, locking nut and washer inside the tube.
 seat=pan_bottom-(skin if ax=='x' and abs(abs(u)-76.2)<1e-5 else 0)
 purch('Frame washer','0197',(x,y,seat-.4),steel,ydir('z',1))
 purch('Permanent deck clamp','0266',(x,y,seat-.8-31.193),dark,xyz('z',1))
 purch('Frame washer','0197',(x,y,deck_z+skin+.4),steel,ydir('z',1))
 purch('Frame thin lock nut','0326',(x,y,deck_z+skin+.8+2.3749),steel,ydir('z',1),kg=.00136)

def structure_fasteners():
 # Mating planes run from the outside face of the wood to the inside wall of the rail.
 for ax in ('x','y'):
  for s in (-1,1):
   def point(r,u,z):return (s*r,u,z) if ax=='x' else (u,s*r,z)
   def washer(r,u,z):
    purch('Frame washer','0197',point(r,u,z),steel,ydir(ax,s))
   def nut(r,u,z,d):
    purch('Frame thin lock nut','0326',point(r,u,z),steel,ydir(ax,d),kg=.00136)
   permanent_clamp(ax,s,0)
   # Relieved packers spread impact load across the outer face of the 2 x 1.
   for j in (-1,1):
    mounts=[(101.6*j,57.15),(63.5*j,82.55)]
    # One relieved window between the two full clamping lands.
    axis=np.subtract(*mounts)
    mid=np.mean(mounts,axis=0)
    d=axis/np.linalg.norm(axis)
    padoutline=hull(mounts,11.1).difference(line([mid-7*d,mid+7*d],13.2))
    plane('Backer load spreader',padoutline,pad,point((wood_in+rail_outer)/2,0,0),gray,AL,ax,[(u,z,2.55) for u,z in mounts])
   for u,z in boltrow:
    # The tube is sleeved between its two walls. Insert from the open
    # rail ends before fitting the SDS corners.
    stock('Rail crush tube','0226',point(342.9,u,z),25.4-2*skin,gray,(0,0,0 if ax=='x' else 90))
    outer=wood_out-cb_depth
    washer(outer+.4,u,z)
    purch('Backer captive through bolt','0259',point(outer+.8+2.5654,u,z),dark,xyz(ax,s),kg=.00635)
    washer(rail_inner-.4,u,z)
    nut(rail_inner-.8-2.3749,u,z,-s)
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

 # Center stations were placed first to keep the bumper IDs stable.
 for ax,stations in pan_stations.items():
  for s in (-1,1):
   for u in stations:
    if u:permanent_clamp(ax,s,u)
