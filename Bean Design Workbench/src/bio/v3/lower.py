# Chassis 28 in outside. Stock 2x1 .0625. 0.196 clear holes at half-inch pitch.
a=1
for axis,half,N in [('y',247.65,39),('x',247.65,39)]:
 pts=[(12.7*(i-N//2),z,2.4892) for i in range(N) for z in (-12.7,12.7)]
 # Leave the corner open for the WCP X2i, with five tab holes per end.
 through=[(j*(190.5+12.7*i),0.,2.4892) for j in (-1,1) for i in range(5)]
 for s in [-1,1]:
  stock('Drilled 2 × 1 rail','0921',(0,s*342.9,69.85) if axis=='y' else (s*342.9,0,69.85),half*2,gray,(90,0,0 if axis=='y' else 90),pts,through=through)

for s in [-1,1]:
 for ax in [0,1]:
  half=355.6 if ax else 432.6
  for n,d,w,h,c,mat in [('Bumper backer',371.6,15.875,115,steel,'Backer'),('Energy absorber',397,34.5,117,blue,'Bumper foam'),('Bumper cover',423.5,18.2,120,blue,'Bumper foam'),('Upper welt',423.5,18.2,4,sky,'Fabric'),('Lower welt',423.5,18.2,4,dark,'Fabric')]:
   z=145 if n.startswith('Upper') else 21 if n.startswith('Lower') else 83
   box(n,(s*d,0,z) if ax else (0,s*d,z),(w,2*half,h) if ax else (2*half,w,h),c,mat,fil=2)
  # Team number in an athletic block stencil, on all four faces.
  for j,digit in enumerate('1833'):
   x=(j-1.5)*55;strokes={'1':'bc','8':'abcdefg','3':'abcdg'}[digit]
   for v in strokes:
    X,Z,W,Ht={'a':(0,36,40,8),'b':(16,18,8,27.8),'c':(16,-18,8,27.8),'d':(0,-36,40,8),'e':(-16,-18,8,27.8),'f':(-16,18,8,27.8),'g':(0,0,40,8)}[v]
    d=(x+X)*s*(1 if ax else -1)
    box('1833 sewn digit',(432.85*s,d,Z+83) if ax else (d,432.85*s,Z+83),(.5,W,Ht) if ax else (W,.5,Ht),white,'Fabric')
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
# Factory WCP X2i corner modules with both Kraken X60s, gears and bearings.
# The factory has Y vertical. Steering axis is X=Z=0. Axle Y=-47.625.
# Corner placement is a quarter-turn pattern, never a reflection.
for u,v,yaw in [(-1,-1,0),(1,-1,90),(1,1,180),(-1,1,-90)]:
 x,y=u*292.1,v*292.1
 ident=('Front' if u==1 else 'Rear')+(' L' if v==1 else ' R')
 origin=(x,y,98.425)
 orient=(90,0,yaw)
 spin=J(ident+' wheel',(x,y,50.8),'y','wheel',1)
 # Estimate per assembled module from the vendor kit plus two 1.2 lb motors.
 purch(ident+' • Swerve X2i corner module','1702',origin,gray,r=orient,kg=2.22)
 # Counter-steer the fork to a common travel direction at every corner.
 purch(ident+' • X2i steering fork','1702F',origin,steel,r=(90,0,0),kg=.420)
 purch(ident+' • X2i wheel','1702W',origin,black,r=(90,0,0),kg=.338,spin=spin)
 # Only alternating bores on the factory lower plate have seating shoulders.
 # Head OD 9.1694 in a 9.652 mm counterbore. The seating plane is Z 41.3385.
 for d in (190.5,215.9,241.3):
  for bx,by in ((u*d,v*342.9),(u*342.9,v*d)):
   purch('X2i mount • 10-32 × 2.250 BHCS','0260',(bx,by,41.3385-2.5654),dark,r=(180,0,0))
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
