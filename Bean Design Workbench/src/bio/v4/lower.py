# 28 in OD. Four identical WCP rails with 0.200 in end bevels for full azimuth.
# End at +/-9.750 in. Last side hole at +/-9.000 leaves the clipped ends intact.
a=1
def mk5n_rail():
 half=247.65
 bevel=5.08
 # Local X runs along the tube, Y spans the 2 in height and Z the 1 in width.
 h=12.7
 outline=[(-half,-h+bevel),(-half+bevel,-h),(half-bevel,-h),(half,-h+bevel),
          (half,h-bevel),(half-bevel,h),(-half+bevel,h),(-half,h-bevel)]
 wire=cq.Wire.makePolygon([cq.Vector(x,-40,z) for x,z in outline],close=True)
 blank=loadpart('0921').intersect(cq.Solid.extrudeLinear(wire,[],cq.Vector(0,80,0)))
 # 10-32 mounting pattern. The four original SDS fasteners pass through the rail.
 holes=[cq.Solid.makeCylinder(2.4892,40,(12.7*i,y,-20),(0,0,1))
        for i in range(-18,19) for y in (-12.7,12.7)]
 holes.extend(cq.Solid.makeCylinder(2.55,60,(x,-30,0),(0,1,0))
              for x in (-241.3,-203.2,203.2,241.3))
 rail=blank.cut(cq.Compound.makeCompound(holes))
 assert len(rail.Solids())==1 and rail.isValid()
 return source(('0921','mk5n-rail',half,bevel),'0921',rail.Solids()[0])
rail_profile=mk5n_rail()
for axis in ('y','x'):
 for s in (-1,1):
  p=(0,s*342.9,69.85) if axis=='y' else (s*342.9,0,69.85)
  r=(90,0,0 if axis=='y' else 90)
  reg(add('Drilled 2 × 1 rail',rail_profile,p,gray,AL,r),'0921','Machined stock',
      '495.30 mm cut, 5.08 mm × 45° bevels on both sides of each end, 74 lateral and 4 vertical bores')

def foam(half,ax,s):
 key=('2497',half)
 if key not in std:
  t=52.0625
  pad=loadpart('2497').intersect(cq.Solid.makeBox(half*2,120,t,(-half,-60,-t/2)))
  assert pad.isValid() and len(pad.Solids())==1
  source(key,'2497',pad.Solids()[0])
 f=add('Energy absorber',std[key],(s*405.56875,0,83) if ax else (0,s*405.56875,83),blue,'Bumper foam',(90,0,90 if ax else 0))
 reg(f,'2497','Machined stock',f'WCP 3 lb foam cut to {2*half:.1f} by 120 by 52.0625 mm. Rip to depth before wrapping.')
for s in [-1,1]:
 for ax in [0,1]:
  half=355.6 if ax else 432.6
  foam(half,ax,s)
  for n,d,w,h,c,mat in [('Bumper backer',371.6,15.875,115,steel,'Backer'),('Bumper cover',432.1,1,120,blue,'Fabric'),('Upper welt',423.5,18.2,4,sky,'Fabric'),('Lower welt',423.5,18.2,4,dark,'Fabric')]:
   z=145 if n.startswith('Upper') else 21 if n.startswith('Lower') else 83
   box(n,(s*d,0,z) if ax else (0,s*d,z),(w,2*half,h) if ax else (2*half,w,h),c,mat,fil=min(w/3,2))
  # Heat-transfer athletic numerals. One continuous outline per digit,
  # with closed counters and a forward shear in local reading direction.
  def oval(x,y,w,h,r):
   return poly([(x-w/2+r,y-h/2),(x+w/2-r,y-h/2),(x+w/2,y-h/2+r),
    (x+w/2,y+h/2-r),(x+w/2-r,y+h/2),(x-w/2+r,y+h/2),
    (x-w/2,y+h/2-r),(x-w/2,y-h/2+r)])
  digits={
   "1":poly([(-21,28),(-6,42),(11,42),(11,-27),(20,-27),(20,-42),
             (-21,-42),(-21,-27),(-7,-27),(-7,20),(-21,11)]),
   "8":oval(0,0,59,84,10).difference(unary_union([oval(0,y,24,19,3) for y in (-17,17)])),
   "3":poly([(-29,42),(19,42),(30,31),(30,9),(22,0),(30,-8),
           (30,-31),(19,-42),(-29,-42),(-29,-26),(10,-26),(13,-23),
           (13,-11),(10,-8),(-13,-8),(-13,8),(10,8),(13,11),(13,23),
           (10,26),(-29,26)])}
  for offset,n in zip([-108,-44,24,92],"1833"):
   digit=affinity.skew(digits[n],xs=10,origin=(0,0))
   point=(432.85*s,offset*s,83) if ax else (-offset*s,432.85*s,83)
   add("BEAN 1833 numeral "+n,shape2(digit,.5),point,white,"Fabric",(90,0,90*s if ax else 90+90*s))
# A single open service tray leaving space for all four steering sweeps.
o=unary_union([rect(-326,-145,326,145),rect(-135,-330,135,330)])
for s in [-1,1]:
 for j in [-1,1]:
  for z in range(4):o=o.difference(cham(s*(148+z*42),j*124,32,20,4))
plane('Cross pan • router profile',o,1.5875,(0,0,27),dark,AL,'z')
for s in [-1,1]:
 box('Pan return',(s*328,0,58),(4,288,64),gray)
 for y in (-114,-76,-38,0,38,76,114):screw((s*326,y,57.15),'x',-s,6.35,through=False)
a=2
exec(compile(Path('swerve.py').read_text(),'swerve.py','exec'))
a=3
# Vendor STEP insertion datums. Axes in mm, base plate top face at 27.79375.
deck_z=27+1.5875/2
purch('Battery • MK ES17-12 horizontal service bay','1492',(0,-10.541,deck_z+37.973),black,kg=5.847)
for s in (-1,1):
 box('Battery angle stop',(94*s,0,deck_z+17),(6,176,34),gray)
 box('Pull strap',(40*s,0,deck_z+77.446),(24,174,3),blue,'Fabric')
 for j in (-1,1):
  box('Strap return',(40*s,j*85.5,deck_z+37.973),(24,3,75.946),blue,'Fabric')
  box('Tiedown eye',(40*s,104*j,deck_z+2),(29,20,4),gray)
  screw((40*s,j*104,deck_z+4),'z',1,10,through=False)
# PDH exterior subset. Robot coordinates are +X forward, +Y left, +Z up.
purch('PDH • REV-11-1850 enclosure, board and display','PDH',(0,-212,deck_z),dark,r=(90,0,90),kg=.58)
purch('roboRIO • NI 2.0','am-3000a',(0,210,deck_z+9.65204),black,kg=.39)
purch('Radio • VH-109 V2','2212',(213.9,-60,deck_z),blue,kg=.20)
purch('Main breaker • Eaton Bussmann 120 A','am-0282',(-234,0,deck_z+4.826),gray,r=(90,0,0),kg=.25)
purch('CAN bridge • CTRE CANivore','CANivore',(230.92312,68,deck_z-4.42981),black,r=(0,0,-90),kg=.055)

purch('Chassis IMU','Pigeon',(-149,12,deck_z+5.981),black,kg=.033)
# Two removable mounting blocks on each end, seating against the backers.
for s in [-1,1]:
 for u in [-1,1]:
  box('End bumper dovetail',(s*359.63125,u*114.3,69.85),(8.0625,34,42),steel)
