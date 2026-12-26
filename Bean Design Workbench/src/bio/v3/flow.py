# The intake hinges at N. The two 24T pairs share an elbow with 190 mm centers.
a=4;link='Lift'
N=(329.,333.5); A=(629.301985,153.4)
def atdist(X,Y,d):
 return tuple((np.array(X)+(np.array(Y)-X)*d/math.dist(X,Y)).tolist())
dx,dz=np.subtract(A,N);r=(190**2-(dx*dx+dz*dz)/4)**.5/hypot(dx,dz)
E=(float((A[0]+N[0])/2-dz*r),float((A[1]+N[1])/2+dx*r))
B=(A[0]-math.sqrt(168.14**2-(A[1]-35.76)**2),35.76)
C=atdist(B,A,40.64)
def sleeve(n,X,y,r,d,c,b,mat=AL,**kw):
 return cyl(n,(X[0],y,X[1]),r,d,c,mat,b=b,**kw)
def axle(name,X,span,end,rr,axis,spinscale=1,weight=False):
 x,z=X;spin=J(name,(x,0,z),'y',axis,spinscale)
 if rr:
  stock(name+' • round tube','1271' if rr>14 else '1270',(x,0,z),2*span,gray,(0,0,90),spin=spin)
  for s in [-1,1]:
   purch(name+' • live hub','1238' if rr>14 else '1239',(x,s*(span-4.7625),z),steel,xyz('y',s),spin=spin)
   if axis=='fly' and spinscale==s and s==1:
    purch('Flywheel SplineXS adapter','1118',(x,s*157.4,z),steel,(0,0,90),spin=spin)
   else:hexrod(name+' hex stub',(x,s*((span-12+end)/2),z),12.7,end-span+12,steel,spin=spin)
 else:hexrod(name+' rounded hex',(x,0,z),12.7,2*end,steel,spin=spin)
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
 return brentq(lambda c:2*(c*c-a*a)**.5+2*a*math.asin(a/c)+2.5*(z1+z2)-5*teeth,a+1,500)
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
    sleeve('Free return drum',Y,y,pitch(u)-.52,width,gray,7.03,POM,spin=rot)
   else:
    sku={(24,9):'0564',(24,15):'0992',(36,15):'0994',(15,15):'0562',(15,9):'1420'}[k,width]
    purch(n+f' • {k}T HTD',sku,(x[0],y,x[1]),gold if width==9 else green,(90,0,0),spin=rot)
  i=plane(n+' belt',profile,width,(0,y,0),dark if coat else black,'Cord',kg={'2288':.06124,'2295':.07756,'2297':.08573}.get(code))
  reg(i,code,'Routed belt',f'{teeth}T × 5 mm pitch, {width} mm wide, {D:.3f} mm centers. Smooth path, tooth detail omitted.')
sN=axle('Hinge input',N,202,244,0,'pickup')
sE=axle('Elbow',E,200,240,0,'pickup')
sA=axle('Lead',A,201,245,0,'pickup')
sB=axle('Helical lift',B,199,260,14,'pickup',-1)
sC=pic('Reverser',C,1)
hexrod('Reverser stub',(C[0],-232,C[1]),12.7,56,steel,spin=sC)
rout('Rise',A,E,[(i+.5)*38 for i in range(-5,5)],sA,sE,24,24,100,15,'2288',True)
rout('Bend',E,N,[i*38 for i in range(-3,4)],sE,sN,24,24,100,9,'0625')
for y in range(-150,151,75):
 sleeve('Lift sleeve',B,y,13.8,74,blue,12.7,RUB,spin=sB)
 # Replaceable handed tread keys the Seed sideways with no sensing.
 for k in range(8):
  ang=pi*k/4
  for i in range(3):
   h=ang+(i-1)*.17*(1 if y>=0 else -1)
   box('Bias pad',(B[0]+14.8*cos(h),y+(i-1)*24,B[1]+14.8*sin(h)),(2.5,23.8,7.9),mint,RUB,(0,-deg(h),0),spin=sB)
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
# Skin shape follows the roller axes and the deck, leaving an open center.
tail=(392,181);knee=(451,175);corner=(538,42)
for s in [-1,1]:
 centers=[N,E,A,B]+([C] if s==-1 else [])
 # Triangulated cutouts and round lands at each bearing
 o=unary_union([line([N,E,A,B,(461,169),knee,tail,N],24),line([E,knee],18),line([E,B],18),line([A,E],32)]+[circle(*k,19) for k in centers])
 holes=[hole(X) for X in centers]
 for X in [tail,knee,(539,68),(580,105),(568,234),(431,316),(362,327)]:
  if o.contains(circle(*X,3)) and min(math.dist(k,X) for k in centers)>16:holes.append(hole(X,2.4892))
 for X in [(460,313),(477,310),(601,188),(613,172),(507,197),(515,222)]:
  if o.contains(circle(*X,5)) and min(math.dist(k,X) for k in centers)>16:holes.append(hole(X,3))
 plane('Slapdown truss',o,3.175,(0,s*209,0),blue,AL,'y',holes)
 for X in centers:journal(X,209,s,{N:sN,A:sA,B:sB,C:sC,E:sE}[X])
 for x,z,r in holes:
  if r==2.4892:screw((x,s*210.59,z),'y',s,9.525)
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
 # Tapered guide, slides along the ramp. Three sacrificial ribs on each side
 for j in range(3):
  box('Passive squaring rail',(454,s*(167+j*6),173+j*13),(100,4,11),sky,NY,(0,36,s*13))
# Frame posts and stationary drives outside the pickup truss
link='Base'
for s in [-1,1]:
 Y=249*s
 o=hull([(318,108),(342,108),N],20).intersection(rect(296,95.25,354,362).difference(rect(290,90,327,130)))
 o=o.difference(window([(309,194),(345,194),(329,288)],5)).intersection(rect(290,174,357,362))
 bar('Hinge riser',(342,101.61),(342,190),14,s*215.9,5,gray)
 box('Hinge gusset',(342,s*232.5,182),(16,28,12),steel)

 plane('Hinge tower',o,4.7625,(0,Y,0),steel,AL,'y',[hole(N,14.2875)]+[(333,z,2.4892) for z in (182,302)])
 bar('Hinge stay',(198,185),(319,307),17,240*s,3.175,gray)
 for z in [182,302]:screw((333,251.39*s,z),'y',s,9.525)
 sleeve('Hinge bearing',N,s*249,14.2875,7,black,7,ST)
 purch('Fold collar','0799',(N[0],s*240,N[1]),blue,(90,0,0),spin=sN)
 for x,z in [(344,265),(336,289)]:sleeve('Fold stop', (x,z),s*230,8,18,orange,2.6,RUB)
 motor('Lift drive' if s==1 else 'Fold',(329,s*253,333.5),'y',s,'44',31)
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
rout('Upper index',T1,N,[-95,-57,-19,19,57,95],s1,sid,36,24,140,15,'2297',True,True)
rout('Lower index',T3,T4,[-92,-46,0,46,92],s3,s4,36,15,130,15,'2295',True)
# Plate windows keep sight of the stowed seed
for s in [-1,1]:
 path=[T1,(279,351),(299,308),T4,T3]
 o=unary_union([line(path,24),line([T1,T3],27),line([(166,176),(166,354)],16),line([T1,(165,176)],14),line([(165,354),T4],14)]+[circle(*k,19) for k in [T1,T3,T4]])
 holes=[hole(k) for k in [T1,T3,T4]]
 for z in [210,239,301,331]:holes.append((166,z,2.4892))
 holes.append((166,270,4.3))
 plane('Magazine web',o,3.175,(0,s*150,0),steel,AL,'y',holes)
 for X in [T1,T3,T4]:journal(X,150,s,{T1:s1,T3:s3,T4:s4}[X])
 for x,z in [(166,239),(166,301)]:screw((x,s*151.6,z),'y',s,9.525)
 # Beam switches sit outside the clear lane
 for x,z in [(166,270),(295,270)]:
  box('Seed beam',(x,s*154.8,z),(16,6,22),black,ASS,kg=.007)
  cyl('IR lens',(x,s*151.4,z),4,.8,mint,NY)
 plane('Magazine polycarbonate',cham(164,269,255,116),1.5875,(0,s*146,0),clear,PC,'y',[(166,z,2.5527) for z in (239,301)])
 # Full depth chassis bulkhead, cut from 1/8 in plate
 o=unary_union([line([(-113,102),(-75,248),P[::2],(45,228),(123,102)],29),line([(-112,112),(123,112)],23),line([(-95,199),(82,199)],21),line([(-108,109),(38,229)],16),line([(123,102),(-74,240)],16),circle(*P[::2],24)])
 o=o.intersection(rect(-132,101.6,132,410))
 if s<0:o=o.difference(circle(*T3,28))
 plane('Common tower',o,3.175,(0,245*s,0),blue,AL,'y',[hole(P[::2],14.2875)]+[(x,113,2.4892) for x in [-107,-62,-17,28,73,106]])
 for x in [-107,-62,-17,28,73,106]:screw((x,s*246.59,113),'y',s,12.7)
 box('Chassis saddle',(0,244*s,95),(241,39,12),gray)
 for x in [-113,113]:box('Saddle outrig',(x,s*297,95),(15,66,12),gray)
 for X in ([T3] if s>0 else [T1]):
  sleeve('Deck tie',X,s*197,11,54,gray,7)
bar('Bridge wear pad',(310,178.7),(350,173.7),1.5875,0,271,green,PC)
motor('Upper index',(T1[0],169,T1[1]),'y',1,'44',31)
motor('Lower index',(T3[0],-169,T3[1]),'y',-1,'44',31)
a=6;link='Pitch'
axis=P[::2]
U=station(-190,103);V=station(-190,-103);W=station(-30,-103)
A1=station(-275,115.8);A2=station(-275,-115.8)
for s,X,Y in [(1,axis,U),(-1,W,V)]:
 j1=axle('Meter inlet '+str(s),X,155,181,0,'meter',s)
 j2=axle('Meter drive '+str(s),Y,155,181,0,'meter',s)
 rout('Rear meter',X,Y,[-115,-69,-23,23,69,115],j1,j2,36,36,100,15,'2288',True)
 for x,spin in [(X,j1),(Y,j2)]:
  for h in [-1,1]:purch('Meter collar','0799',(x[0],h*144,x[1]),blue,(90,0,0),spin=spin)
 Z=A1 if s==1 else A2
 fly=axle('Upper flywheel' if s==1 else 'Lower flywheel',Z,153,199 if s<0 else 185,28,'fly',s)
 for i in range(-4,5):
  purch('Launch flex wheel','1361',(Z[0],i*32,Z[1]),blue,(90,0,0),spin=fly)
 if s>0:motor('Flywheel',(Z[0],182,Z[1]),'y',s,'60')
 else:
  # Keep the heavy motor above the inverted rear swerve. Same reduction.
  Q=atdist(Z,(-176,282),150)
  motor('Lower flywheel',(Q[0],-211,Q[1]),'y',-1,'60')
  qj=J('Lower input',(Q[0],0,Q[1]),'y','fly',-1)
  purch('Lower SplineXS adapter','1118',(Q[0],-187.2,Q[1]),steel,(0,0,90),spin=qj)
  rout('Lower flywheel',Z,Q,[-191],fly,qj,15,15,75,9,'0620')
  rail('Flywheel motor landing',Q,(V[0],V[1]+45),34,-173,3.175,gray,holes=[hole(Q,11.1125)])
  bearing((Q[0],-173,Q[1]))

 if s==1:motor('Meter',(Y[0],-184,Y[1]),'y',-1,'44',36)
 else:
  D0=atdist(Y,(-158,280),112.5);ds=pic('Lower jackshaft',D0,-1);axes[ds][2]='meter'
  rout('Remote meter',Y,D0,[192],j2,ds,15,15,60,9,'0617')
  hexrod('Meter extension',(Y[0],192,Y[1]),11.85,17,spin=j2)
  purch('Jackshaft adapter','1118',(D0[0],187,D0[1]),steel,(0,0,90),spin=ds)
  motor('Rear transfer',(D0[0],211,D0[1]),'y',1)
  rail('Jackshaft mount',D0,(-174,220),34,178,3.175,gray,holes=[hole(D0,11.1125)])
  bearing((D0[0],178,D0[1]))
for s in [-1,1]:
 # Both side cheeks carry all six axes
 path=[axis,U,A1,A2,V,W,axis]
 o=unary_union([line(path,29),line([U,V],21),line([axis,V],19),line([U,A2],18)]+[circle(*k,21) for k in path])
 holes=[hole(k) for k in path[:-1]]
 for X,Y in zip(path,path[1:]):
  for k in [1/3,2/3]:
   x,z=np.array(X)*(1-k)+np.array(Y)*k
   holes.append((x,z,2.4892))
 plane('Pitch cheek',o,3.175,(0,s*168,0),blue,AL,'y',holes)
 for X in path[:-1]:journal(X,168,s,next((k for k,j in axes.items() if tuple(j[0][::2])==X),''))
 for x,z,r in holes[6:]:screw((x,s*169.59,z),'y',s,9.525)
 for Z in [A1,A2]:
  for y in [-1,1]:
   for t in [-1,1]:
    x,z=Z
    x+=y*46;z+=t*46
    # Circular debris guards follow the wheels
  plane('Disc shield',circle(0,0,53).difference(circle(0,0,22)),1.5875,(Z[0],s*159,Z[1]),clear,PC)
 sleeve('Pitch trunnion',axis,s*210,14.05,65,steel,7)
 sleeve('Pitch race',axis,s*245,13.7,5,dark,7,ST)
 box('Exit beam',( -123,s*160,277),(21,9,15),black,NY)
 # Flywheel belts and bearing retaining rings
 for Z in [U,V]:
  sleeve('Retention ring',Z,s*181,12,5,steel,7)
bar('Upper launcher guard',(-318,486),(-210,478),1.5875,0,334,clear,PC)
link='Base'
motor('Pitch brake',(P[0],249,P[2]),'y',1,'60',33)

ch=json.load(open("channel.json"))
def tangent(X,Y,r,t,side):
 th=atan2(Y[1]-X[1],Y[0]-X[0])+side*math.acos((r-t)/math.dist(X,Y))
 return [[x+q*cos(th),z+q*sin(th)] for (x,z),q in [(X,r),(Y,t)]]
ch.update(rollers_mm=[A,B,E,N],rear_mm=T1,base_mm=T3,lip_mm=T4,crown_mm=tangent(T1,N,pitch(36)+5.1,pitch(24)+5.1,-1),floor_mm=tangent(T4,T3,pitch(15)+5.1,pitch(36)+5.1,-1),meter_mm=[U,V,W])
json.dump(ch,open('as-built-channel.json','w'))
