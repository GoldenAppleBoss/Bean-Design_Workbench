# Barn. Four short endless crawlers share a pair of level carriers.
a=7
exec(compile(Path('lock.py').read_text(),'lock.py','exec'))
track=[]
for s,side in [(-1,'R'),(1,'L')]:
 link='Truck'+side
 # Three equal stock pulleys. Belt pitch line = triangle perimeter + 30 pitches.
 # Leave the two lower axes in place. Solve upper axis height for 110 teeth.
 teeth=30
 h=math.sqrt(((550-131-5*teeth)/2)**2-65.5**2)
 for u in [-1,1]:
  x=257.5*u;pts=[(x-65.5,207),(x+65.5,207),(x,207+h)]
  # Register the shoulder of the 4.7625 mm carrier strut at y=316.
  # Outer WCP spacer plus both cheek plates fix pulley separation.
  pod=316+4.7625/2+3.175+28.575/2
  y=s*pod
  axis=MultiPoint(pts).convex_hull
  assert abs(axis.length+5*teeth-550)<1e-8
  rim=axis.buffer(pitch(teeth),quad_segs=48)
  track.append([list(p) for p in rim.exterior.coords])
  # Match coated runs in flow.py. Belt thickness includes a backing allowance.
  o=axis.buffer(pitch(teeth)+5.1,quad_segs=48).difference(axis.buffer(pitch(teeth)-.48,quad_segs=48))
  item=plane('Barn traction loop',o,15,(0,y,0),black,'Cord',kg=.067)
  reg(item,'2291','Routed belt','110T, 550 mm pitch path, three 30T WCP-0993s. Tooth detail omitted.')
  lengths.append(dict(run='Barn traction '+side+str(u),count=1,part='WCP-2291',pulleys=[30,30,30],
    teeth=110,pitch_length_mm=550,width_mm=15,centers_mm=[131,134.5,134.5]))
  # 22.225 pulley body + bearing intrusions on both sides. Check axial stack.
  half=(28.575+3.175)/2
  assert half-(7.142-3.175)-11.1125>.5
  for i,(xx,z) in enumerate(pts):
   spin=J('Pod '+side+str(u)+'-'+str(i),(xx,0,z),'y','track',1)
   purch('Barn traction 30T HTD','0993',(xx,y,z),steel,(90,0,0),spin=spin)
   if i==2:
    pxjournal('Tandem output',pts[-1],s*(pod-half-4.3),s*(432.6 if u>0 else 414),spin)
    if u<0:rearPod=spin
    else:frontPod=spin
   else:hexrod('Tractor axle',(xx,y,z),12.7,43,steel,spin=spin)
   for sign in [-1,1]:
    bearing((xx,s*(pod+sign*half),z),sign=s*sign)
    if i!=2:purch('Idler spacer','0787',(xx,s*(pod+sign*(half+3.96875)),z),black,(90,0,0),spin=spin)
  for sign in [-1,1]:
   v=pod+sign*half
   o=hull(pts,16).difference(window([(x-38,224),(x+38,224),(x,207+h-28)],6))
   holes=[hole(p) for p in pts]
   ties=[(u*t,207) for t in (226,244,289)]+[(x-14,207+h-30),(x+14,207+h-30)]
   plane('Crawler cheek',o,3.175,(0,s*v,0),gray if sign<0 else blue,AL,'y',holes+[hole(p,2.4892) for p in ties])
  # Stock spacers carry clamp load. Two of the through bolts on each
  # pod clamp the carrier directly. Heads face the field, nuts inboard.
  for xx,zz in ties:
   clamp=zz==207 and abs(xx)<250
   outer=pod+half+1.5875
   inner=pod-half-1.5875-(4.7625 if clamp else 0)
   def at(y):return xx,s*y,zz
   purch('Pod cross spacer','0226',at(pod),steel,(0,0,90),kg=.00408)
   purch('Pod BHCS','0259' if clamp else '0258',at(outer+.7874+2.5654),dark,xyz('y',s),kg=.00635 if clamp else .00544)
   for yc in [outer+.3937,inner-.3937]:purch('No. 10 washer','0197',at(yc),steel,ydir('y',s))
   purch('Pod locking nut','0326',at(inner-.7874-2.3749),steel,ydir('y',-s),kg=.00136)
   assert 2*25.4/32 < (50.8 if clamp else 44.45)-(outer-inner)-2*.7874-4.7498 < 5
  if u<0:purch('Pod keeper','0799',(x,410.8*s,207+h),blue,xyz('y',s),spin=spin)
  else:hexhub('Pod keeper plate',(x,431.25*s,207+h),10.5,2.48,steel,spin=spin)
 # Both end rolls are mechanically synchronized. An offset input frees the launcher.
 lead=(257.5,207+h);inputX=146.20;inp=(inputX,lead[1]+math.sqrt(115**2-(lead[0]-inputX)**2))
 reducerSpin=J('Tandem input '+side,(inp[0],0,inp[1]),'y','track',1)
 hexhub('Input keeper plate',(inp[0],431.25*s,inp[1]),10.5,2.48,steel,spin=reducerSpin)
 motor('Barn traction',(inp[0],382*s,inp[1]),'y',-s,'44',1)
 pxjournal('Tandem input axle',inp,370.2*s,432.6*s,reducerSpin)
 pxfixed(inp,382*s,D=3.175,direction=-s)
 rout('Tandem',(-257.5,207+h),lead,[s*396.5],rearPod,frontPod,24,24,230,15,'1787')
 rout('Track input',inp,lead,[s*419],reducerSpin,frontPod,24,24,70,15,'0645')
 toe=[(136,238),(156,213)]
 o=cham(*inp,52,52,6).union(line([*toe,inp],26)).union(line([toe[0],(inp[0]-12,inp[1])],16))
 plane('Traction mounting plate',o,3.175,(0,383.5875*s,0),blue,AL,'y',[hole(inp,9)]+pxholes(inp)+[hole(p,2.55) for p in toe])
 for p0 in toe:
  sleeve('Traction post',p0,s*355.190625,6,53.61875,gray,2.6)
  screw((p0[0],385.175*s,p0[1]),'y',s,12.7)
 # External support for the long tandem shafts
 for x0 in [-257.5,257.5]:
  z0=207+h;ax0=(x0,z0)
  if x0>0:
   # Extended in one piece to carry the traction anti-rollback cartridge.
   spine=line([(x0,280),ax0,(x0+4,z0+46)],35)
   plane('Outrigger bearing plate',spine,3.175,(0,367*s,0),gray,AL,'y',
    [hole(ax0)]+[(x0-u,z0+v,2.1) for u in [-13.5,5.] for v in [26.,46.]])
  else:rail('Outrigger bearing plate',ax0,(x0,280),32,367*s,3.175,gray,holes=[hole(ax0)])
  bearing((x0,s*367,z0),sign=s)
  for zz in [280,301]:sleeve('Bearing bridge post',(x0,zz),359.359375*s,6,12.10625,gray,2.55)
 barn_locks(s,side,lead,frontPod)
 # Rail ties the two wheel pods to the four-bar knees.
 # Shorten just the rounded tips outside the 154 mm bolt centers. This
 # leaves clearance to the 30T flanges of the innermost idler on each side.
 carrier=line([(-154,207),(154,207)],31).intersection(rect(-164,190,164,224))
 for k in range(4):carrier=carrier.difference(cham((k-1.5)*68,207,58,13.5,4))
 plane('Barn carrier',carrier,4.7625,(0,326*s,0),blue,AL,'y',[(k*154,207,2.4892) for k in [-1,1]])
 plane('Traction brace',line([toe[0],(135,207)],22).intersection(rect(110,222.5,170,260)),4.7625,(0,326*s,0),blue,AL)
 for u in [-1,1]:
  # The forward strut clears the reducer's input plate at the higher
  # motor station. Maintain an uninterrupted web around the slot.
  path=[(u*85,396),(u*(98 if u>0 else 111),325),(u*154,207),(u*244,207)]
  o=line(path,28)
  o=o.difference(line([(u*(90 if u>0 else 95),369),path[1],(u*143,231)],12))
  if u>0:o=o.difference(rect(30,215,88,354))  # clear moving yoke up to the attachment pad
  # Relief around the inner tractor bearing and axle. Keep more than 5 mm of web.
  o=unary_union([o,circle(u*192,207,19.5)])
  plane('Carrier strut',o,4.7625,(0,s*316,0),steel,AL,'y',[(x*u,207,2.4892) for x in [154,226,244]]+[(192*u,207,13.98)])
  for x in [154]:screw((x*u,s*313.61875,207),'y',-s,12.7)
  # Bridge between the two upper bearings
  q=[(s*267,458),(s*294,412),(307*s,235)]
  o=unary_union([line(q,28),line([q[0],q[-1]],18)]+[circle(*p,18) for p in q[:2]])
  o=o.union(rect(min(s*299,s*313.61875),378,max(s*299,s*313.61875),397))
  plane('Walking yoke',o,4.7625,(u*85,0,0),steel,AL,'x',[hole(p) for p in q[:2]])
  for i,(yy,zz) in enumerate([(s*267,240),(s*294,194)]):
   X=u*(99+7*i)
   link='Link'+str(i)+side
   o=line([(0,0),(0,218)],32)
   for k in range(3):o=o.difference(cham(0,48+61*k,17,48,6))
   plane('Parallel lift arm',o,6.35,(X,yy,zz),gold,AL,'x',[(0,0,8.95),(0,218,8.95)])
   for j in [0,218]:
    z=zz+j
    # Positive-drive shaft. Boss is keyed and welded into the arm.
    hexhub('Arm boss',(X,yy,z),8.95,15,gray,'x')
    if j:hexrod('Upper knee',(u*99,yy,z),11.85,38,steel,'x')
    purch('Arm thrust spacer','0788',(X+u*9.0875,yy,z),black,(90,0,90))
   link='Truck'+side
   bearing((u*85,yy,zz+218),'x',sign=-u,thick=4.7625)
   link='Base'
   bearing((u*124,yy,zz),'x',thick=4.7625)
  points=[(s*267,240),(s*294,194),(s*315,118),(s*264,118)]
  o=hull(points,17).intersection(rect(-340,101.6,340,290)).difference(window([(s*268,134),(s*302,134),(s*273,201)]))
  plane('Barn root',o,4.7625,(124*u,0,0),gray,AL,'x',[hole(p) for p in points[:2]]+[hole(p,2.4892) for p in points[2:]])
  for yy,zz in points[2:]:screw((u*126.38125,yy,zz),'x',u,12.7,n='Barn root screw')
  link='Truck'+side
 link='Base'
 for i,(yy,zz) in enumerate([(s*267,240),(s*294,194)]):
  link='Link'+str(i)+side
  if i==0:hexrod('Synchronizer',(0,yy,zz),12.7,262,steel,'x')
  else:
   for v in [-1,1]:hexrod('Follower pivot',(109*v,yy,zz),12.7,44,steel,'x')
 link='Base'
 # Stock 20-DP steel final gears. 96 teeth sum, tooth-vs-space
 # phase 6.5 * 360/96 degrees with .08 mm additional center distance.
 d=25.4*(28+68)/(2*20)+.08;th=rad(24.375)
 pin=((267-d*cos(th))*s,240+d*sin(th));drum=(267*s,240)
 u=-s
 pinionAxis=J('Barn pinion '+side,(0,*pin),'x','liftLeg',s*68/28)
 motor('Four bar drive',(38*u,*pin),'x',s,'44',1)
 for yy,zz,code,kg in [(*pin,'0738',.145),(*drum,'1431',.357)]:
  if code=='1431':link='Link0'+side
  purch('Barn '+('28T pinion' if code=='0738' else '68T final gear'),code,(55.5*u,yy,zz),steel,(90,0,90),kg=kg*.45359237,spin=pinionAxis if code=='0738' else '')
  link='Base'
 hexrod('Reduction stub',((71+38-px_reach)/2*u,*pin),11.85,71-38+px_reach,steel,'x',spin=pinionAxis)
 anchor=(231*s,308)
 o=hull([pin,drum],17).union(line([pin,anchor],20))
 # The anchor block keys both plates to the fixed tower.
 plane('Barn anchor block',rect(-11.325,-8,11.325,8),14.4125,(u*54.0875,s*236.20625,308),steel,AL,'y',[(u*-.0875+k,k,2.0193) for k in [-4,4]])
 plate=o.union(cham(*pin,49.5,49.5,5))
 plane('Barn drive plate',plate,4.7625,(u*40.38125,0,0),blue,AL,'x',pxholes(pin)+[hole(pin,8),hole(drum)])
 pxfixed(pin,-38*s,'x',4.7625,direction=s)
 plane('Reduction side plate',o,3.175,(u*67,0,0),blue,AL,'x',[hole(pin),hole(drum)])
 for yy,zz in (pin,drum):bearing((u*67,yy,zz),'x')
 # The four-bar cartridge output clock differs by 90 degrees. Rotate the
 # mated hex, bearing and pinion as one group. Seven teeth on 28T.
 for part in items:
  if part[1] in ('Barn 28T pinion','Reduction stub','Flanged bearing') and np.allclose(part[8][1:3,3],pin):
   part[8]=turn((0,*pin),(-90*s,0,0))@part[8]
link='Base'
json.dump(track,open('tracks.json','w'))
# Removable drive side panels and gussets. Two limelight-sized sight volumes.
a=8
for s in [-1,1]:
 for u in [-1,1]:
  link=('TruckL' if s>0 else 'TruckR')
  for x in [154]:
   sleeve('Beam shim',(x*u,207),s*321,5,5.2,steel,2.6)
  link='Base'
 # Moving guards attach to their parent assemblies.
 # belt guard outboard of the lifting plates
 link='Lift'
 o=hull([N,E],22).difference(line([N,E],29))
 o=o.difference(circle(*N,32))
 plane('Belt edge guard',o,1.5875,(0,s*216.5,0),sky,PC)
 for X in [E]:
  for k in [1,-1]:
   x,z=X
   cyl('Outer plate rivet',(x+17*k,s*213.15,z),2.25,5.12,steel,AL)
 link='Base'

# Rear-facing LL4. The camera, guards and both stays pitch with the cassette.
# The 1/16 inch sheet carries two 16 mm returns down its full span.
link='Pitch'
def camera_bridge():
 t=1.5875
 inside=482.
 top=inside+t
 left,right=-318.,-202.
 yend=166.4125
 ri=1.5*t
 ro=ri+t
 zc=top-ro
 edge=inside-14.4125
 a0,a1=left+ro,right-ro
 d=2**.5
 shoe=[(x,y) for x in (-260.6,-244.6) for y in (-31,31)]
 stays=[(x,y) for x in (-298,-221) for y in (-160.0625,160.0625)]
 channel=(cq.Workplane('XZ',origin=(0,yend,0))
  .moveTo(left,edge).lineTo(left,zc)
  .threePointArc((a0-ro/d,zc+ro/d),(a0,top)).lineTo(a1,top)
  .threePointArc((a1+ro/d,zc+ro/d),(right,zc)).lineTo(right,edge)
  .lineTo(right-t,edge).lineTo(right-t,zc)
  .threePointArc((a1+ri/d,zc+ri/d),(a1,inside)).lineTo(a0,inside)
  .threePointArc((a0-ri/d,zc+ri/d),(left+t,zc)).lineTo(left+t,edge)
  .close().extrude(2*yend).val())
 def vertical(part,points,r,z,L):
  tools=[cq.Solid.makeCylinder(r,L,(x,y,z)) for x,y in points]
  return part.cut(cq.Compound.makeCompound(tools)).clean()
 channel=vertical(channel,shoe+stays,2.5527,481,4)
 guard=next(i for i in items if i[1]=='Upper launcher guard')
 assert sum(i[3]==guard[3] for i in items)==1
 assert channel.isValid() and len(channel.Solids())==1
 shapes[guard[3]]=channel.Solids()[0]
 guard[1]='Formed aluminum camera bridge'
 guard[4:6]=[gray,AL]
 guard[8]=np.eye(4)
 # Use existing cheek screws and their actual drill pattern. A stepped
 # 1/2 inch billet is pocketed down to a 1/4 inch web below the top pads.
 feet=[tuple((np.array(A1)*u+np.array(U)*(3-u))/3) for u in (2,1)]
 for s in (-1,1):
  rows=[i for i in items if i[1]=='10-32 SHCS' and i[6]=='Pitch' and
        any(np.linalg.norm(i[8][:3,3]-[x,s*170.39,z])<.01 for x,z in feet)]
  assert len(rows)==2
  web=unary_union([line(feet,14),line([feet[0],(-239,437),(-298,474)],12),
       line([feet[1],(-221,474)],12),line([feet[0],(-223,440)],10),
       line([(-239,437),(-221,474)],10),rect(-305,468,-214,inside)])
  cut=shape2(web,6.35,[(x,z,2.413) for x,z in feet])
  part=shapes[cut].rotate((0,0,0),(1,0,0),90).translate((0,s*163.2375,0))
  for x,y in stays:
   if s*y>0:part=part.fuse(cq.Solid.makeBox(14,6.35,14,(x-7,min(s*160.0625,s*153.7125),468)))
  part=vertical(part,[(x,y) for x,y in stays if s*y>0],2.413,469,14)
  assert part.isValid() and len(part.Solids())==1
  add('Camera bridge stay',source(('camera stay',s),None,part.Solids()[0]),(0,0,0),gray,AL)
  for x,y in stays:
   if s*y>0:screw((x,y,top),'z',1,12.7,n='Bridge stay screw')
 # The camera through holes run along X. U-shaped machined base gives
 # rear connector access and places the guard bolts below the camera.
 foot=cq.Solid.makeBox(28.7,88,12.7,(-266.95,-44,top))
 for s in (-1,1):
  ear=cq.Solid.makeBox(9.525,16,554-top-12.7,(-266.95,min(s*28,s*44),top+12.7))
  foot=foot.fuse(ear)
 foot=vertical(foot,shoe,2.413,top-1,13)
 mounts=[(s*36,z) for s in (-1,1) for z in (506.053,546.053)]
 foot=foot.cut(cq.Compound.makeCompound([cq.Solid.makeCylinder(2.5527,12,(-268,y,z),(1,0,0)) for y,z in mounts])).clean()
 assert foot.isValid() and len(foot.Solids())==1
 add('LL4 window bracket',source('LL4 bracket',None,foot.Solids()[0]),(0,0,0),gray,AL)
 purch('Rear aim camera','LL4',(-275,-83.5275,504.853),dark,r=(0,0,90),kg=.105)
 for x,y in shoe:screw((x,y,inside),'z',-1,12.7,n='Camera foot screw')
 for y,z in mounts:
  for x in (-293.35,-257.025):
   purch('Camera washer','0197',(x,y,z),steel,ydir('x',1))
  purch('LL4 through screw','0258',(-293.75-2.5654,y,z),dark,xyz('x',-1),kg=.00544)
  purch('Camera lock nut','0326',(-256.625+2.3749,y,z),steel,ydir('x',1),kg=.00136)
camera_bridge()
link='Base'
