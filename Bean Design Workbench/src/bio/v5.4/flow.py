# The intake hinges at N. The two 24T pairs share an elbow with 190 mm centers.
a=4;link='Lift'
N=(329.,333.5); A=(629.301985,153.4)
def atdist(X,Y,d):
 return tuple((np.array(X)+(np.array(Y)-X)*d/math.dist(X,Y)).tolist())
dx,dz=np.subtract(A,N);r=(190**2-(dx*dx+dz*dz)/4)**.5/hypot(dx,dz)
E=(float((A[0]+N[0])/2-dz*r),float((A[1]+N[1])/2+dx*r))
B=(A[0]-math.sqrt(168.14**2-(A[1]-46.0)**2),46.0)
C=atdist(B,A,40.64)
def sleeve(n,X,y,r,d,c,b,mat=AL,**kw):
 return cyl(n,(X[0],y,X[1]),r,d,c,mat,b=b,**kw)
def axle(name,X,span,end,rr,axis,spinscale=1,weight=False):
 x,z=X;spin=J(name,(x,0,z),'y',axis,spinscale)
 if rr:
  stock(name+' • round tube','1271' if rr>14 else '1270',(x,0,z),2*span,gray,(0,0,90),spin=spin)
  for s in [-1,1]:
   if axis=='pickup' and s>0:end=220.
   purch(name+' • live hub','1238' if rr>14 else '1239',(x,s*(span-4.7625),z),steel,xyz('y',s),spin=spin)
   if axis=='fly' and spinscale==s and s==1:
    purch('Flywheel SplineXS adapter','1118',(x,s*157.4,z),steel,(0,0,90),spin=spin)
   else:hexrod(name+' hex stub',(x,s*((span-12+end)/2),z),12.7,end-span+12,steel,spin=spin)
 else:
  # Each reduction ends at a real female hex. The negative hinge end
  # terminates in its journal to leave an independent fold output.
  l,r={'Elbow':(-end,220.),'Lead':(-end,220.),'Hinge input':(-214,223+px_reach),'Upper index':(-end,167+px_reach),
       'Lower index':(-167-px_reach,end),'Meter drive 1':(-185-px_reach,200.5),
       'Meter drive -1':(-end,200.5)}.get(name,(-end,end))
  pxjournal(name+' rounded hex',X,l,r,spin)
 return spin
def journal(X,y,s,spin,r=11.1125):
 x,z=X;bearing((x,s*y,z))
 purch('Shaft collar','0799',(x,s*(y+6.45),z),blue,xyz('y',s),spin=spin)
def pic(n,p,q):
 return J(n,(p[0],0,p[1]),'y','pickup',q)
def pitch(t):return t*5/(2*pi)
def pitch_centers(z1,z2,teeth):
 from scipy.optimize import brentq
 a=abs(pitch(z1)-pitch(z2))
 return brentq(lambda c:2*(c*c-a*a)**.5+2*a*math.asin(a/c)+2.5*(z1+z2)-5*teeth,a+1,750)
def rout(n,X,Y,ys,s1,s2,t,u,teeth,width,code,coat=False,free=False):
 # Neutral pitch line solved by external tangency. Belt envelope includes backing.
 L=math.dist(X,Y);D=pitch_centers(t,u,teeth)
 assert abs(L-D)<.002,(n,L,D)
 lengths.append(dict(run=n,count=len(ys),part='WCP-'+code,pulleys=[t,u],teeth=teeth,pitch_length_mm=5*teeth,width_mm=width,centers_mm=round(L,6)))
 thickness=5.1 if coat else 1.1
 def base(delta):return unary_union([circle(*X,pitch(t)+delta),circle(*Y,pitch(u)+delta)]).convex_hull
 profile=base(thickness).difference(base(-.48))
 for y in ys:
  for x,k,rot in [(X,t,s1),(Y,u,s2)]:
   if free and x==Y:
    sleeve('Free return drum',Y,y,pitch(u)-.52,width,gray,8.02,POM,spin=rot)
    hexhub('Coaxial journal',(Y[0],y,Y[1]),7.98,width,steel,spin=sN)[6]='Lift'
   else:
    sku={(24,9):'0564',(24,15):'0992',(36,15):'0994',(15,15):'0562',(15,9):'1420'}[k,width]
    if n in ('Rise','Bend','Rear meter','Upper index','Lower index') and k>=24:
     ident=('Composite',sku)
     if ident not in std:
      ref=loadpart(sku)
      source(ident,None,ref)
     part=add(n+f' • {k}T HTD',std[ident],(x[0],y,x[1]),dark,'PA6-CF pulley',(90,0,0),spin=rot)
     reg(part,'','Custom','Full-density PA6-CF envelope per WCP-'+sku+'. BEAN custom. Verify hub fit, print tolerances, creep and tooth capacity.')
    else:purch(n+f' • {k}T HTD',sku,(x[0],y,x[1]),gold if width==9 else green,(90,0,0),spin=rot)
  i=plane(n+' belt',profile,width,(0,y,0),dark if coat else black,'Cord',kg={'2288':.06124,'2295':.07756,'2297':.08573}.get(code))
  reg(i,code,'Routed belt',f'{teeth}T × 5 mm pitch, {width} mm wide, {D:.3f} mm centers. Smooth path, tooth detail omitted.')
sN=axle('Hinge input',N,202,244,0,'pickup')
sE=axle('Elbow',E,200,240,0,'pickup')
sA=axle('Lead',A,201,245,0,'pickup')
sB=axle('Sleeve lift',B,199,260,14,'pickup',-1)
sC=pic('Reverser',C,1)
hexrod('Reverser stub',(C[0],-232,C[1]),12.7,56,steel,spin=sC)
# Breaking mirror symmetry gives a centered, end-on Seed a moment to turn.
rise_lanes=[-175,-137,-99,-61,-23,15,57,95,133,171]
bend_lanes=[-118,-42,-4,38,114]
# Interleaved 15 and 9 mm HTD flanges share the elbow shaft.
assert min(abs(y-q) for y in rise_lanes for q in bend_lanes)>=19
rout('Rise',A,E,rise_lanes,sA,sE,24,24,100,15,'2288',True)
rout('Bend',E,N,bend_lanes,sE,sN,24,24,100,9,'0625')
# One serviceable 1 in ID tube replaces five sleeves and 120 bonded keys.
# Keep the side guides. The sleeve supplies longitudinal grip, not lateral bias.
sleeve('Lift roller silicone',B,0,15.875,374,'#dde1df',12.7,RUB,spin=sB)
reg(items[-1],'SIL','Cut stock','374 mm cut of 1 x 1.25 inch tubing. Fit and bonding trial required.')
# The seven Bend belts carry hinge torque. No duplicate outboard run.
rout('Elbow to pickup',E,A,[-226],sE,sA,24,24,100,9,'0625')
rout('Lift input',A,C,[-241],sA,sC,24,24,75,9,'0620')
for x,sp,name,ph in [(C,sC,'Reversing pinion',0),(B,sB,'Lift gear',5.625)]:
 g=purch(name,'0707',(x[0],-255,x[1]),gold,(90,0,0),spin=sp)
 if x==B:
  angle=2*deg(atan2(A[1]-B[1],A[0]-B[0]))+ph
  g[8]=g[8]@T(r=(0,0,angle))
  for h in items:
   if h[7]==sB and ('hub' in h[1] or 'hex stub' in h[1] or 'collar' in h[1]):h[8]=turn((B[0],0,B[1]),(0,-angle,0))@h[8]
exec(compile(Path('guards.py').read_text(),'guards.py','exec'))
# Skin shape follows the roller axes and the deck, leaving an open center.
tail=(392,181);knee=(451,175);corner=(538,42)
for s in [-1,1]:
 centers=[N,E,A,B]+([C] if s==-1 else [])
 # Triangulated cutouts and round lands at each bearing
 o=unary_union([line([N,E,A,B,(461,169),knee,tail,N],24),line([E,knee],18),line([E,B],18),line([A,E],32)]+[circle(*k,19) for k in centers])
 holes=[hole(X) for X in centers]
 for X in [tail,knee,(507,145),(561,96),(580,112),(568,234),(431,316),(362,327)]:
  if o.contains(circle(*X,3)) and min(math.dist(k,X) for k in centers)>16:holes.append(hole(X,2.4892))
 for X in [(460,313),(477,310),(601,188),(613,172),(507,197),(515,222)]:
  if o.contains(circle(*X,5)) and min(math.dist(k,X) for k in centers)>16:holes.append(hole(X,3))
 foldbores=[(x,z,2.44) for x,z in ring(4,16.2,pi/4)]
 if s<0:
  o=o.union(circle(*N,20.7))
  holes.extend((N[0]+x,N[1]+z,r) for x,z,r in foldbores)
 o=guard_truss(o,holes)
 plane('Slapdown truss',o,3.175,(0,s*209,0),blue,AL,'y',holes)
 for X in centers:
  if X==N:bearing((N[0],s*209,N[1]))
  else:journal(X,209,s,{N:sN,A:sA,B:sB,C:sC,E:sE}[X])
 if s<0:
  # Dog flange passes around the end bearing. The live axle ends at -214.
  cyl('Fold drive spacer',(329,-212.59375,333.5),20.7,4.0125,blue,AL,'y',12.95,foldbores)
  hexhub('Fold drive flange',(329,-216.1,333.5),20.7,3,steel,holes=foldbores)
  pxjournal('Fold output dog',N,-214.6,-223-px_reach)
  for u,v,r in foldbores:cyl('Fold swage pin',(329+u,-212.50625,333.5+v),2.415,10.1875,gray,ST)
 for x,z,r in holes:
  if r==2.4892 and (x,z) not in guard_pattern():screw((x,s*210.59,z),'y',s,9.525)
 # Nonstructural outboard TPU wall wheels represented as replaceable rubber runners
 purch('Corner skate','1281',(A[0],s*197,A[1]),orange,(90,0,0),spin=sA)
 # Deck mounting ears
 for x,z in [tail,knee]:
  sleeve('Ramp cross spacer',(x,z),s*198,6,18,gray,2.58,AL)
for X,Y in [((391,165.7),(429.71,160.38)),((430.715,159.77),(506.903,63.066))]:
 # The working face is the upper face. Keep the seed centered.
 dx=Y[0]-X[0];dz=Y[1]-X[1];l=hypot(dx,dz)
 bar('Replaceable inlet shoe',tuple([X[0]+.794*dz/l,X[1]-.794*dx/l]),tuple([Y[0]+.794*dz/l,Y[1]-.794*dx/l]),1.5875,0,374,clear,PC)
for s in [-1,1]:
 # Waterjet cheeks support both ramp segments at their outer edges.
 anchor=[(391,165.7),(430.3,160.3),(506.903,63.066),(491,109),(454,166),(430,181),(390,187)]
 o=poly(anchor).difference(window([(409,170),(459,151),(432,172)],2))
 plane('Shoe saddle',o,2,(0,s*188,0),blue,AL,holes=[hole((392+6,178),2.45)])
 # A single bonded, flared liner per side. The foot follows the shoe bend.
 # Avoid independent unsupported decorative guide strips.
 wall=poly([(398,165.05),(430.3,160.7),(499,73.62),(499,99),(450,181),(398,189)])
 plane('Passive squaring rail',wall,4,(0,s*185,0),sky,NY)

 # The roller is the leading contact. Guided area begins 14.3 mm aft
 # of its axis and 38.5 mm aft of its tread. The guide face narrows
 # inside the truss only. Keep the nose behind the outboard skate.
 # PA6-CF carrier with three integral bosses, bolt-on from the outside.
 # The 10-32 tapped inserts are modeled with the major thread envelope.
 x0,x1,x2=490,530,615
 gap,entry=153.5,202
 path=[(x0,gap),(x1,gap),(x2,entry),(x2,entry+4),
       (x1-1,gap+4),(x0,gap+4)]
 thickness=poly([(x,s*y) for x,y in path])
 sidecut=poly([(490,98),(510,64),(526,57),(615,46),(615,114),
               (530,185),(490,225)])
 blank=shapes[shape2(thickness,182,[])].translate((0,0,136))
 trim=shapes[shape2(sidecut,440,[])].rotate((0,0,0),(1,0,0),90)
 carrier=blank.intersect(trim)
 def boss(x,z,y,h,r):
  return cq.Solid.makeCylinder(r,h,(x,s*y,z),(0,-s,0))
 mounts=[(507,145),(561,96),(580,112)]
 inside=209-3.175/2
 for x,z in mounts:
  wall=gap+max(0,x-x1)*(entry-gap)/(x2-x1)
  # Trim each post to the actual slope of the internal wall.
  preform=boss(x,z,inside,inside-wall+7,6.25)
  plane_x=poly([(x0,s*gap),(x1,s*gap),(x2,s*entry),(x2,s*211),(x0,s*211)])
  rear=shapes[shape2(plane_x,235,[])].translate((0,0,116))
  carrier=carrier.fuse(preform.intersect(rear)).cut(boss(x,z,inside+.1,8.1,3.175))
 carrier=carrier.clean().Solids()
 assert len(carrier)==1 and carrier[0].isValid()
 add('Internal Seed liner',len(shapes),(0,0,0),dark,NY)
 shapes.append(carrier[0])
 for x,z in mounts:
  sleeve('Liner 10-32 insert',(x,z),s*(inside-4),3.175,8,brass,2.4892,'Brass')
fit_intake_guards()
# Frame posts and stationary drives outside the pickup truss
link='Base'
for s in [-1,1]:
 Y=220.61875*s
 o=hull([(318,108),(342,108),N],20).intersection(rect(296,95.25,354,362).difference(rect(290,90,327,130)))
 o=o.difference(window([(309,194),(345,194),(329,288)],5)).intersection(rect(290,174,357,362))
 bar('Hinge riser',(342,100.0125),(342,174),14,s*220.61875,4.7625,gray)
 box('Hinge gusset',(345,s*226,174),(8,6,28),steel)
 o=o.union(cham(*N,49.5,49.5,5))
 plane('Hinge tower',o,4.7625,(0,Y,0),steel,AL,'y',[hole(N,11.1125)]+pxholes(N)+[(333,z,2.4892) for z in (182,294)])
 stay=line([(125,115),(319,297)],15).union(cham(126,115,24,23,3))
 plane('Hinge stay',stay,3.175,(0,224.5875*s,0),gray,AL,holes=[(x,115,2.4892) for x in (119,131)])
 for x in (119,131):screw((x,223*s,115),'y',-s,12.7,n='Intake stay bolt')
 for z in [182,294]:screw((333,223*s,z),'y',s,9.525)
 # Hinge pickup and fold are mechanically independent. The output
 # cartridge supports the stub with both of its factory bearings.
 cyl('Hinge pilot',(329,Y,333.5),11.1125,4.7625,black,ST,'y',7)
 pxfixed(N,s*223,D=4.7625)
 for x,z in [(344,265),(336,282)]:sleeve('Fold stop',(x,z),s*232,6,18,orange,2.6,RUB)
 motor('Lift drive' if s==1 else 'Fold',(329,s*223,333.5),'y',s,'44',1)
# Each interval can be braked independently. Rear meter and flywheel rotate as one cassette.
def station(u,h):
 t=rad(4);return (-1+u*cos(t)+h*sin(t),269-u*sin(t)+h*cos(t))
T1=atdist(N,(47.803581,360.70),pitch_centers(36,24,140));T2=N;T3=(27.9,166.3)
T4=atdist(T3,(296.74871,163.3),pitch_centers(36,15,130))
a=5
s1=axle('Upper index',T1,139,161,0,'index')
s3=axle('Lower index',T3,139,161,0,'index',-1)
s4=axle('Door return',T4,139,161,0,'index',-36/15)
sid=J('Free return',(N[0],0,N[1]),'y','index',36/24)
rout('Upper index',T1,N,[-99,-23,19,95],s1,sid,36,24,140,15,'2297',True,True)
rout('Lower index',T3,T4,[-92,0,92],s3,s4,36,15,130,15,'2295',True)
exec(compile(Path('magazine.py').read_text(),'magazine.py','exec'))
# Plate windows keep sight of the stowed seed
for s in [-1,1]:
 path=[T1,(279,351),(299,308),T4,T3]
 o=unary_union([line(path,24),line([T1,T3],27),line([(166,176),(166,354)],16),line([T1,(165,176)],14),line([(165,354),T4],14)]+[circle(*k,21) for k in [T1,T3,T4]])
 # Keyed feet carry the hopper weight independently of the conveyor.
 o=o.union(cham(89.5,136,58,68,6))
 for x in cross_x:o=o.difference(off(hx(.045),x,113))
 holes=[hole(k) for k in [T1,T3,T4]]+pilots(T1 if s>0 else T3)
 for z in [210,239,301,331]:holes.append((166,z,2.4892))
 holes.append((166,270,8))
 o=o.union(circle(166,270,14))
 if s>0:
  # Entry sensing is independent of the two pocket occupancy beams.
  o=o.union(cham(300,248,39,72,5))
  holes.extend([(300,248,9),(300,220,2.55),(300,276,2.55)])
  purch('Entry ToF','CANrange',(300,169.6215,248),dark,r=(0,0,180),kg=.020)
  plane('Entry sensor backplate',cham(300,248,36,70),2,(0,170.6215,0),blue,AL,'y',[(300,z,2.55) for z in (220,276)])
  for z in [220,276]:
   sleeve('Entry support',(300,z),160.6045,5,18.034,steel,2.55)
   screw((300,171.6215,z),'y',1,12.7)
 plane('Magazine web',o,3.175,(0,s*150,0),steel,AL,'y',holes)
 for X in [T1,T3,T4]:journal(X,150,s,{T1:s1,T3:s3,T4:s4}[X])
 for x,z in ([(166,239),(166,301)] if s>0 else []):screw((x,s*151.6,z),'y',s,9.525)
 # Front pocket sight bore through both the liner and web.
 plane('Magazine polycarbonate',cham(164,269,255,116),1.5875,(0,s*146,0),clear,PC,'y',[(166,z,2.5527) for z in (239,301)]+[(166,270,8)])
 if s>0:
  for z in (239,301):sleeve('Polycarbonate spacer',(166,z),147.603125,5,1.61875,gray,2.58)
 else:
  purch('Front pocket ToF','CANrange',(166,-169.6215,270),dark,kg=.020)
  for z in (239,301):
   sleeve('Polycarbonate spacer',(166,z),-147.603125,5,1.61875,gray,2.58)
   sleeve('ToF stand',(166,z),-160.6045,5,18.034,steel,2.6)
  for z in (239,301):
   sleeve('ToF locating pin',(166,z),-158.414,2.47,26.4155,steel,0,ST)
  plane('ToF backplate',cham(166,270,38,76),2,(0,-170.6215,0),blue,AL,'y',[(166,z,2.55) for z in (239,301)])
 # Full depth chassis bulkhead, cut from 1/8 in plate
 o=unary_union([line([(-113,102),(-75,248),P[::2],(45,228),(123,102)],29),line([(-112,112),(123,112)],23),line([(-95,199),(82,199)],21),line([(-108,109),(38,229)],16),line([(123,102),(-74,240)],16),circle(*P[::2],24)])
 o=o.intersection(rect(-132,101.6,132,410))
 if s<0:o=o.difference(circle(*T3,32))
 if s>0:
  o=o.difference(rect(-90,330,50,410))
  o=o.union(cham(P[0],315,38,28,4))
 # Structural bypass around the 68T pair where it crosses the web.
 o=o.union(cham(-s*50,235,87,129,10)).difference(cham(-s*52,238,42,106,4))
 o=o.union(cham(-s*54,305,29,23,4))
 if s<0:o=o.difference(circle(*T3,32))
 mountbores=[hole(P[::2],14.2875)] if s<0 else [(P[0]+k,316,2.4892) for k in [-8,8]]
 # Diagonal 8 by 8 mm pattern clears both full-diameter WCP-0197 washers.
 for k in (-4,4):
  z=308+k
  mountbores.append((-s*54+k,z,2.4892))
  screw((-s*54+k,s*246.5875,z),'y',s,12.7,n='Barn gearbox anchor')
 o=o.union(cham(0,250,43,92,4)).difference(cham(0,240,21,45,3))
 mountbores.extend(tower_mount(s))
 # Fixed right-side receiver for the removable pitch lock pin.
 if s<0:mountbores.extend([(-45,336,6.35),(-31,345,2.4892),(-51,320,2.4892)])
 plane('Common tower',o,3.175,(0,245*s,0),blue,AL,'y',mountbores+[(x,113,2.4892) for x in [-107,-62,-17,28,73,106]])
 for x in [-107,-62,-17,28,73,106]:screw((x,s*246.5875,113),'y',s,12.7)
 side_bridge(s)
 box('Bridge pedestal',(329,s*125,132.2),(14,10,73.9),steel)
 plane('Wear pad socket',poly([(318,169.15),(340,169.15),(340,174.15),(318,176.9)]),10,(0,125*s,0),gray)
tie_shafts()
bar('Bridge wear pad',(310,178.7),(350,173.7),1.5875,0,271,green,PC)
flange('Upper index',T1,1,150,167)
flange('Lower index',T3,-1,150,167)
motor('Upper index',(T1[0],167,T1[1]),'y',1,'44',31)
motor('Lower index',(T3[0],-167,T3[1]),'y',-1,'44',31)
a=6;link='Pitch'
axis=P[::2]
U=station(-190,103);V=station(-190,-103);W=station(-30,-103)
A1=station(-275,115.8);A2=station(-275,-115.8)
for s,X,Y in [(1,axis,U),(-1,W,V)]:
 j1=axle('Meter inlet '+str(s),X,155,181,0,'meter',s)
 j2=axle('Meter drive '+str(s),Y,155,181,0,'meter',s)
 if s==1: upperMeter=j2
 rout('Rear meter',X,Y,[-95,-23,23,95],j1,j2,36,36,100,15,'2288',True)
 for x,spin in [(X,j1),(Y,j2)]:
  for h in [-1,1]:purch('Meter collar','0799',(x[0],h*144,x[1]),blue,(90,0,0),spin=spin)
 Z=A1 if s==1 else A2
 fly=axle('Upper flywheel' if s==1 else 'Lower flywheel',Z,153,199 if s<0 else 185,28,'fly',s)
 for i in range(-1,2):
  purch('Launch flex wheel','1361',(Z[0],i*59,Z[1]),blue,(90,0,0),spin=fly)
 if s>0:motor('Flywheel',(Z[0],182,Z[1]),'y',s,'60')
 else:
  # Keep the heavy motor above the inverted rear swerve. Same reduction.
  Q=atdist(Z,(-176,282),150)
  motor('Lower flywheel',(Q[0],-211,Q[1]),'y',-1,'60')
  qj=J('Lower input',(Q[0],0,Q[1]),'y','fly',-1)
  purch('Lower SplineXS adapter','1118',(Q[0],-187.2,Q[1]),steel,(0,0,90),spin=qj)
  rout('Lower flywheel',Z,Q,[-191],fly,qj,15,15,75,9,'0620')
  # Standoff pair straddles the belt, clear of pulley flanges.
  ties=[(Q[0]+j*17,Q[1]-j*17,2.4892) for j in (-1,1)]
  plate=hull([Q,(V[0],V[1]+45)],17).union(hull([t[:2] for t in ties],6))
  plane('Flywheel motor landing',plate,3.175,(0,-173,0),gray,AL,'y',[hole(Q)]+ties)
  motorbolts=[(Q[0]+x,Q[1]+z,2.4892) for x,z in [ring(12,25.4,rad(29.12))[j] for j in [0,2,6,8]]]
  plane('Lower X60 plate',circle(*Q,31),5,(0,-208.5,0),blue,AL,'y',[hole(Q,9.63)]+ties+motorbolts)
  for x,z,r in ties:
   sleeve('Lower X60 stand',(x,z),-190.29375,5,31.4125,steel,2.5)
   sleeve('Lower X60 stud',(x,z),-191.20625,2.42,39.5875,gray,0,ST)
  for x,z,r in motorbolts:screw((x,-206,z),'y',1,12.7,n='Lower X60 SHCS')
  bearing((Q[0],-173,Q[1]))

 if s==1:motor('Meter',(Y[0],-185,Y[1]),'y',-1,'44',36)
 else:
  # Equal 32T gears reverse the companion nip. Separate 1:1 pulleys
  # connect both shafts to one reducer. No slave motor or crossed belt.
  D0=np.array(atdist(V,U,112.5));e=(np.array(U)-D0)/math.dist(U,D0)
  c=(40.64**2+93.5**2-75**2)/(2*93.5)
  D1=tuple(D0+c*e+math.sqrt(40.64**2-c*c)*np.array([e[1],-e[0]]));D0=tuple(D0)
  ds=J('Lower countershaft',(D0[0],0,D0[1]),'y','meter',-1)
  dt=J('Upper countershaft',(D1[0],0,D1[1]),'y','meter',1)
  rout('Remote meter',V,D0,[192],j2,ds,15,15,60,9,'0617')
  rout('Upper companion',U,D1,[192],upperMeter,dt,15,15,45,9,'0162')
  ang=2*deg(atan2(D1[1]-D0[1],D1[0]-D0[0]))+5.625
  for X,Q,jo,js,theta in [(U,D1,upperMeter,dt,0),(V,D0,j2,ds,ang)]:

   pxjournal('Companion shaft',Q,171.8,220,js)
   purch('Meter reversing gear','0707',(Q[0],209,Q[1]),gold,(90,0,0),spin=js)
   bearing((Q[0],178,Q[1]),sign=-1)
   for i in items:
    if i[7]==js:i[8]=turn((Q[0],0,Q[1]),(0,-theta,0))@i[8]
  ties=[(D0[0]-29,D0[1]),(D1[0]+29,D1[1])]
  arch=line([ties[0],D0,D1,ties[1]],32)
  for z0 in [178,218]:
   plane('Countershaft bridge',arch,3.175,(0,z0,0),steel,AL,'y',[hole(D0),hole(D1)]+[hole(X,2.55) for X in ties])
  for Q in [D0,D1]:bearing((Q[0],218,Q[1]))
  for X in ties:
   sleeve('Countershaft tie',X,198,5,36.825,gray,2.55)
   sleeve('Bridge foot',X,173,5,6.825,gray,2.55)
   screw((X[0],219.5875,X[1]),'y',1,12.7)
for s in [-1,1]:
 # Both side cheeks carry all six axes
 path=[axis,U,A1,A2,V,W,axis]
 o=unary_union([line(path,29),line([U,V],21),line([axis,V],19),line([U,A2],18)]+[circle(*k,21) for k in path])
 holes=[hole(k) for k in path[:-1]]+pilots(A1 if s>0 else U)+pilots(axis)
 if s<0:
  o=o.union(line([(-153,309),(-105,276),(-68,242)],18)).union(circle(-105,276,17))
  o=o.difference(circle(-105,276,9))
 for X,Y in zip(path,path[1:]):
  for k in [1/3,2/3]:
   x,z=np.array(X)*(1-k)+np.array(Y)*k
   holes.append((x,z,2.4892))
 if s>0:
  o=o.union(line([U,ties[0],ties[1],V],18))
  o=o.difference(circle(*D0,9)).difference(circle(*D1,9))
  for X in ties:
   o=o.difference(circle(*X,2.55))
   screw((X[0],166.4125,X[1]),'y',-1,12.7)
 # Inverse 33° transform of X=-45, Z=336. No fastener travels here in play.
 service_hole=[(-20.96034295,330.52706067,5.15)] if s<0 else []
 plane('Pitch cheek',o,3.175,(0,s*168,0),blue,AL,'y',holes+service_hole)
 for X in path[:-1]:
  if X==axis or (X==A1 and s>0):bearing((X[0],s*168,X[1]))
  else:journal(X,168,s,next((k for k,j in axes.items() if tuple(j[0][::2])==X),''))
 for x,z,r in holes[14:]:screw((x,s*169.59,z),'y',s,9.525)
 for Z in [A1,A2]:
  for z in (-29,29):
   sleeve('Shield stand-off',(Z[0],Z[1]+z),s*163.103125,4,6.61875,gray,2.5)
  plane('Disc shield',circle(0,0,53).difference(circle(0,0,22)),1.5875,(Z[0],s*159,Z[1]),clear,PC)
 if s>0:flange('Flywheel',A1,s,168,182,False)
 else:flange('Meter',U,s,168,185)
 if s>0:
  # Axial gap to the rotating inlet roller, which ends at y=181.
  pxjournal('Pitch output dog',axis,182,223+px_reach)
  cyl('Pitch bearing pocket',(axis[0],175.79375,axis[1]),19.35,12.4125,steel,AL,'y',13.15,pilots((0,0)))
  hexhub('Pitch key flange',(axis[0],185.5,axis[1]),19.35,7,steel,holes=pilots((0,0)))
  hexhub('Pitch trunnion',(axis[0],203.4,axis[1]),11.2,28.8,gray)
 else:
  cyl('Idle trunnion shoulder',(axis[0],-174.1,axis[1]),19.35,9.025,steel,AL,'y',13.15,pilots((0,0)))
  sleeve('Pitch trunnion',axis,-210.5125,14.05,63.8,steel,7)
  sleeve('Pitch race',axis,-245,14.2875,5,dark,14.08,ST)
 for u,v,r in pilots(axis):
  end=189 if s>0 else 178.6125
  cyl('Pitch fitted stud',(u,s*(end+166.4125)/2,v),2.085,end-166.4125,steel,ST)
 if s<0:
  purch('Rear pocket ToF','CANrange',(-105,-187.6215,276),dark,kg=.020)
  plane('Rear sensor retainer',cham(-105,276,41,44).difference(cham(-105,276,35,40)),1.55,(0,-170.3625,0),blue,AL,'y')

 # Flywheel belts and bearing retaining rings
 for Z in [U,V]:
  if Z!=U or s>0:sleeve('Retention ring',Z,s*181,12,5,steel,7)
bar('Upper launcher guard',(-318,486),(-210,478),1.5875,0,334,clear,PC)
link='Base'
o=cham(*axis,52,52,5).union(line([axis,(axis[0],316)],26))
plane('Pitch top mount',o,4.7625,(0,220.61875,0),blue,AL,'y',[hole(axis,11.1125)]+pxholes(axis)+[(P[0]+k,316,2.4892) for k in [-8,8]])
for k in [-8,8]:
 sleeve('Pitch strut',(P[0]+k,316),233.20625,6,20.4125,steel,2.5)
 cyl('Pitch shoulder bolt',(P[0]+k,232.4125,316),2.45,28.35,gray,ST)
sleeve('Pitch pilot',axis,220.61875,11.1125,4.7625,black,7,ST)
pxfixed(axis,223,D=4.7625)
motor('Pitch brake',(P[0],223,P[2]),'y',1,'60',1)

ch=json.load(open("channel.json"))
def tangent(X,Y,r,t,side):
 th=atan2(Y[1]-X[1],Y[0]-X[0])+side*math.acos((r-t)/math.dist(X,Y))
 return [[x+q*cos(th),z+q*sin(th)] for (x,z),q in [(X,r),(Y,t)]]
ch.update(rollers_mm=[A,B,E,N],rear_mm=T1,base_mm=T3,lip_mm=T4,crown_mm=tangent(T1,N,pitch(36)+5.1,pitch(24)+5.1,-1),floor_mm=tangent(T4,T3,pitch(15)+5.1,pitch(36)+5.1,-1),meter_mm=[U,V,W])
json.dump(ch,open('as-built-channel.json','w'))

exec(compile(Path('service_lock.py').read_text(),'service_lock.py','exec'))
