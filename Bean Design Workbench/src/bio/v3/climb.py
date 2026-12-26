# Barn. Four short endless crawlers share a pair of level carriers.
a=7
track=[]
for s,side in [(-1,'R'),(1,'L')]:
 link='Truck'+side
 # triangular drive drums, 96 traction bars on a nominal quarter inch pitch
 h=math.sqrt(((609.6-131-2*pi*27.5)/2)**2-65.5**2)
 for u in [-1,1]:
  x=257.5*u;pts=[(x-65.5,207),(x+65.5,207),(x,207+h)]
  y=s*338
  loop('Crawler carcass',pts,y,16,25.91,2.41,black)
  rim=MultiPoint(pts).convex_hull.buffer(27.5,quad_segs=20).exterior
  track.append([list(p) for p in rim.coords])
  for j in range(96):
   k=rim.length*j/96;pt=rim.interpolate(k);dx,dz=np.subtract(rim.interpolate((k+.4)%rim.length).coords[0],rim.interpolate((k-.4)%rim.length).coords[0])
   box('Cleated tread', (pt.x,y,pt.y),(4.4,16,3),dark if j%8 else mint,RUB,(0,-deg(atan2(dz,dx)),0),spin='T'+str(len(track)-1))
  for i,(xx,z) in enumerate(pts):
   spin=J('Pod '+side+str(u)+'-'+str(i),(xx,0,z),'y','track',1)
   spoke('Barn sprocket',xx,z,y,23.5,16,23.5,7,sky,7,NY,spin=spin)
   if i==2:purch('Pod SplineXS adapter','1118',(xx,y,z),steel,(0,0,90),spin=spin)
   else:hexrod('Tractor axle',(xx,y,z),12.7,36,steel,spin=spin)
   for sign in [-1,1]:
    bearing((xx,s*(338+sign*12),z),sign=s*sign)
    if i!=2:sleeve('Sealed collar',(xx,z),s*(338+sign*16.5),10,1.8,gold,7,spin=spin)
  for sign in [-1,1]:
   v=338+sign*12
   o=hull(pts,16).difference(window([(x-38,224),(x+38,224),(x,207+h-28)],6))
   holes=[hole(p) for p in pts]
   ties=[(x-34,207),(x+34,207),(x-14,207+h-30),(x+14,207+h-30)]
   plane('Crawler cheek',o,3.175,(0,s*v,0),gray if sign<0 else blue,AL,'y',holes+[hole(p,2.4892) for p in ties])
   for p in ties:
    if sign<0 and abs(p[0])<235 and p[1]==207:continue
    screw((p[0],s*(v+sign*1.59),p[1]),'y',s*sign,12.7)
    if sign>0:sleeve('Crawler cross tie',p,y,5,20.8,gray,2.52)
  motor('Barn traction',(x,316*s,207+h),'y',-s,'44')
  sleeve('Backstop clutch',pts[-1],318*s,16,4,gold,7,ST)
 # Rail ties the two wheel pods to the four-bar knees.
 rail('Barn carrier',(-154,207),(154,207),31,326*s,4.7625,blue,holes=[(k*154,207,2.4892) for k in [-1,1]],light=True)
 for u in [-1,1]:
  o=line([(u*85,396),(u*154,207),(u*222,207)],28)
  o=o.difference(line([(u*95,369),(u*144,234)],12))
  plane('Carrier strut',o,4.7625,(0,s*316,0),steel,AL,'y',[(x*u,207,2.4892) for x in [154,209,222]])
  for x in [154,209,222]:screw((x*u,s*313.61,207),'y',-s,12.7)
  # Bridge between the two upper bearings
  q=[(s*267,458),(s*294,412),(307*s,235)]
  o=unary_union([line(q,28),line([q[0],q[-1]],18)]+[circle(*p,18) for p in q[:2]])
  plane('Walking yoke',o,4.7625,(u*85,0,0),steel,AL,'x',[hole(p) for p in q[:2]])
  for i,(yy,zz) in enumerate([(s*267,240),(s*294,194)]):
   X=u*(99+7*i)
   link='Link'+str(i)+side
   o=line([(0,0),(0,218)],32)
   for k in range(3):o=o.difference(cham(0,48+61*k,17,48,6))
   plane('Parallel lift arm',o,6.35,(X,yy,zz),gold,AL,'x',[(0,0,8.95),(0,218,8.95)])
   for j in [0,218]:
    z=zz+j
    cyl('Arm boss',(X,yy,z),8.94,15,gray,AL,'x',6.9)
    if j:hexrod('Upper knee',(u*99,yy,z),11.85,38,steel,'x')
    cyl('Snap collar',(X+u*9,yy,z),11,3,blue,AL,'x',7)
   link='Truck'+side
   bearing((u*85,yy,zz+218),'x',sign=-u,thick=4.7625)
   link='Base'
   bearing((u*124,yy,zz),'x',thick=4.7625)
  points=[(s*267,240),(s*294,194),(s*315,118),(s*264,118)]
  o=hull(points,17).difference(window([(s*268,134),(s*302,134),(s*273,201)]))
  plane('Barn root',o,4.7625,(124*u,0,0),gray,AL,'x',[hole(p) for p in points[:2]]+[hole(p,2.4892) for p in points[2:]])
  for yy,zz in points[2:]:screw((u*126.4,yy,zz),'x',u,10)
  link='Truck'+side
 link='Base'
 for i,(yy,zz) in enumerate([(s*267,240),(s*294,194)]):
  hexrod('Synchronizer',(0,yy,zz),11.85,262,steel,'x')
 motor('Four bar drive',(-46*s,282*s,304),'x',s,'44',33)
 # Offset transmission frees the synchronizer and the magazine
 for u in [-s]:
  plane('Reduction side plate',line([(282*s,304),(267*s,240)],37),3.175,(u*66,0,0),blue,AL,'x',[(267*s,240,11.1125),(282*s,304,11.1125)])
  for y,z in [(282*s,304),(267*s,240)]:bearing((u*66,y,z),'x')
  for y,z in [(282*s,304),(267*s,240)]:
   cyl('Reduction sprocket',(u*55,y,z),16,9,gray,AL,'x',7,[(x,w,2.8) for x,w in ring(6,12)])
  pts=[(282*s,304),(267*s,240)]
  plane('Reduction chain',line(pts,38).difference(line(pts,32.34)),8,(u*55,0,0),black,'Cord','x')
  hexrod('Reduction stub',(u*61.4,282*s,304),11.85,21.2,steel,'x')
link='Base'
json.dump(track,open('tracks.json','w'))
# Removable drive side panels and gussets. Two limelight-sized sight volumes.
a=8
for s in [-1,1]:
 for u in [-1,1]:
  link=('TruckL' if s>0 else 'TruckR')
  for x in [154,209,222]:
   sleeve('Beam shim',(x*u,207),s*321,5,5.2,steel,2.6)
  link='Base'
  for z in [57.15,82.55]:
   for x in [204,242]:
    plane('Bumper hardpoint',cham(0,0,22,18),8,(x*u,s*359.6,z),gray,AL,'y',[(j*6,0,2.4892) for j in [-1,1]])
    for side1 in [-1,1]:cyl('Keeper pin',(x*u+side1*6,s*359.6,z),2.4,8,dark,ST)
 # Sight line points through the open end below the feed lip
 box('Vision mounting foot',(339,83*s,130),(21,61,4),gray)
 box('Optical housing',(339,83*s,151),(24,59,38),dark,ASS,fil=4,kg=.074)
 cyl('Vision ring',(353,83*s,151),13,4,steel,AL,'x',10)
 cyl('Glass',(353,83*s,151),10,4,green,PC,'x')
 for k in [-1,1]:
  cyl('Status light',(352,s*83+22*k,151),3,2,mint,NY,'x')
  screw((351,s*83+22*k,139),'x',1,12.7,through=False)
 # belt guard outboard of the lifting plates
 link='Lift'
 o=hull([N,E],22).difference(line([N,E],29))
 plane('Belt edge guard',o,1.5875,(0,s*216.5,0),sky,PC)
 for X in [N,E,A]:
  for k in [1,-1]:
   x,z=X
   cyl('Outer plate rivet',(x+15*k,s*211.65,z),2.25,2,steel,AL)
 link='Pitch'
 # Upper polycarb skin mounts to the launcher cheeks
 for x,z in [(-294,482),(-228,477)]:
  def under(q):return 486-(q+318)*8/108-.79375*hypot(108,8)/108
  plane('Shield stand',poly([(x-5,418),(x+5,418),(x+5,under(x+5)),(x-5,under(x-5))]),4,(0,s*164,0),gray,AL,'y',[(x,h,2.4892) for h in [424,452]])
  for h in [424,452]:screw((x,s*167,h),'y',s,6.35,through=False)
 link='Base'
