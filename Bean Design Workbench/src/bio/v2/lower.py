# Chassis 28 in outside. Stock 2x1 .0625. 0.196 clear holes at half-inch pitch.
a=1
for axis,half,N in [('y',355.6,55),('x',330.2,51)]:
 pts=[(12.7*(i-N//2),z,2.4892) for i in range(N) for z in (-12.7,12.7)]
 # Independent pierced skins. The top and bottom complete the hollow section.
 for s in [-1,1]:
  for face in [-1,1]:
   d=342.9*s+face*11.90625
   plane('2 × 1 box tube • pierced wall',rect(-half,-23.8125,half,23.8125),1.5875,(0,d,76.2) if axis=='y' else (d,0,76.2),gray,AL,axis,pts,kg=None)
  for top in [-1,1]:
   box('Longitudinal cap' if axis=='y' else 'End rail cap',(0,342.9*s,76.2+top*24.60625) if axis=='y' else (342.9*s,0,76.2+top*24.60625),(2*half,25.4,1.5875) if axis=='y' else (25.4,2*half,1.5875),gray)
  for j in [-1,1]:
   for u in range(3):
    for z in [63.5,88.9]:
     d=(half-12.7*(u+1))*j
     screw((d,s*355.6,z) if axis=='y' else (s*355.6,d,z),axis,s,12.7,'Corner rivet')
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
 for y in (-114,-76,-38,0,38,76,114):screw((s*326,y,64),'x',-s,6.35,through=False)
# MK5n mounting and steering envelopes with individual wheel, fork, bearings,
# motor barrels, azimuth ring and bolted hub stack. Verify bolt circle from native CAD.
a=2
for u in [-1,1]:
 for v in [-1,1]:
  x=u*264;y=v*264;id=('Front' if u==1 else 'Rear')+(' L' if v==1 else ' R')
  def wheel(s):return (x,y+s,50.8)
  spin=J(id+' wheel',wheel(0),'y','wheel',1)
  cyl('4 in replaceable tread',wheel(0),50.8,38,black,RUB,b=44,spin=spin)
  for t in [-1,1]:
   cyl('Wheel rim',wheel(9.5*t),44,19,gray,AL,b=37,spin=spin)
   cyl('Billet spider',wheel(5*t),37,10,blue,AL,b=9,holes=[(a1,b1,7.6) for a1,b1 in ring(8,23)],spin=spin)
   cyl('Drive spacer',wheel(16*t),14,12,steel,AL,b=8.5,spin=spin)
   for dx,dz in ring(8,32,pi/8):
    cyl('Rim screw',(x+dx,y+11*t,50.8+dz),2.3,2,steel,ST,spin=spin)
   plane('Azimuth fork',hull([(0,0),(-25,44),(25,44)],12).intersection(rect(-42,-18,42,50)),7.14,wheel(t*26),gray,AL,'y',[(0,0,11.1125)])
   bearing(wheel(t*26))
   cyl('Axle collar',wheel(t*31),10,2.8,black,ST,b=6.8)
  hexrod('Module spindle',wheel(0),11.7,66)
  cyl('Azimuth crown',(x,y,105.5),61,9,black,AL,'z',32,[(dx,dy,6) for dx,dy in ring(12,45)])
  for r0,r1,h,c in [(55,60,5,steel),(48,55,5,gray),(32,48,5,black)]:cyl('Turntable race',(x,y,112.5),r1,h,c,ST if c==steel else AL,'z',r0)
  cyl('Cover',(x,y,117),60,4,blue,AL,'z',11,[(dx,dy,4.6) for dx,dy in ring(12,50)])
  for dx,dy in ring(12,39):
   screw((x+dx,y+dy,119),'z',1,9.525,through=False)
  # inboard motors, terminals facing up
  for j in (0,1):
   X=x-98*u;Y=y+(j*2-1)*33
   cyl('Reducer pocket',(X,Y,85),31,34,gray,ASS,'z',kg=.12)
   cyl('Input pulley',(X,Y,61),22,14,black,NY,'z',7)
   motor('Drive' if j==0 else 'Steer',(X,Y,102),'z',1,'60' if j==0 else '44')
  for j in [-1,1]:
   box('Motor carrier tang',(x-54*u,y+62*j,95),(43,7,9),steel)
   box('Module frame anchor',(x+55*u,y+j*36,87),(22,37,18),steel,fil=4)
a=3
box('Battery • horizontal service bay',(0,0,66.2),(181,166,76),black,ASS,fil=5,kg=6.35)
for s in [-1,1]:
 box('Battery angle stop',(94*s,0,45),(6,176,34),gray)
 box('Battery terminal boot',(70*s,91,72),(22,16,28),red if s==1 else dark,NY,fil=3)
 box('Pull strap',(40*s,0,106),(24,173,3),blue,'Fabric')
 for j in [-1,1]:
  box('Strap return',(40*s,j*85,66),(24,3,76),blue,'Fabric')
  box('Tiedown eye',(40*s,104*j,30),(29,20,4),gray)
  screw((40*s,j*104,32),'z',1,10,through=False)
for n,x,y,w,h,z,c,mass in [('PDH',0,-212,198,105,35,dark,.58),('roboRIO',0,210,151,121,37,black,.39),('Radio',215,-60,103,71,34,blue,.26),('Main breaker',-234,0,92,48,41,gray,.25),('CAN bridge',232,68,83,46,23,black,.13)]:
 box(n,(x,y,28+z/2),(w,h,z),c,ASS,fil=5,kg=mass)
 for side in [-1,1]:
  N=12 if n=='PDH' else 8 if n=='roboRIO' else 2
  for i in range(N):
   X=x+(i-(N-1)/2)*min(14,w/N);Y=y+side*(h/2-11)
   box(n+' terminal',(X,Y,28+z+3),(11,13,6),black,NY,fil=1)
   for j in [-1,1]:
    box(n+' lever',(X+2.5*j,Y,28+z+7),(3.3,8,2),orange if j>0 else gray,NY)
 for j in range(4):cyl(n+' indicator',(x-12+8*j,y,28+z+.5),2,1,mint if j<3 else gold,NY,'z')
for s in [-1,1]:
 for j in [-1,1]:
  for k in range(3):
   X=s*(128+6*k);Y=j*120
   box('Power loom',(X,0,38.5),(5,198,5),red if k==0 else black,'Cord') if j==1 else None
   box('Harness saddle',(s*(112+k*26),j*103,37),(15,6,17),dark,NY)
