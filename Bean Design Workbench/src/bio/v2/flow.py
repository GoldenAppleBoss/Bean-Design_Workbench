# Forward belt cartridge. Dimensions here are in the down position.
a=4;link='Lift'
N=(329,333.5);E=(520.950716,299.15);A=(629.301985,149.2);B=(502.950716,35.764351)
# Gear centers at 40 mm. 20T / 20T module 2 reverses the heel.
L=hypot(A[0]-B[0],A[1]-B[1]);C=tuple(x+(u-x)*40/L for x,u in zip(B,A))
def gear(n,X,y,R,d,teeth,phase=0,spin=''):
 x,z=X;p=[]
 for k in range(teeth):
  for q,dr in [(-.375,-2.5),(-.207,0),(-.102,1.65),(.102,1.65),(.207,0),(.375,-2.5)]:
   theta=atan2(A[1]-B[1],A[0]-B[0])+2*pi*(k+q+phase)/teeth;p.append(((R+dr)*cos(theta),(R+dr)*sin(theta)))
 plane(n,poly(p),d,(x,y,z),gold,AL,'y',[(0,0,6.9)]+[(u,v,2) for u,v in ring(6,12)],spin=spin)
def sleeve(n,X,y,r,d,c,b,mat=AL,**kw):
 return cyl(n,(X[0],y,X[1]),r,d,c,mat,b=b,**kw)
def axle(name,X,span,end,rr,axis,spinscale=1,weight=False):
 x,z=X;spin=J(name,(x,0,z),'y',axis,spinscale)
 if rr:
  sleeve(name+' CF core',X,0,rr,span*2,dark,rr-1.25,CF,spin=spin)
  for s in [-1,1]:
   sleeve(name+' press hub',X,s*(span-9),rr-1.25,18,sky,6.89,NY,spin=spin)
   hexrod(name+' hex stub',(x,s*((span-18+end)/2),z),11.85,end-span+18,steel,spin=spin)
 else:hexrod(name+' rounded hex',(x,0,z),11.85,2*end,steel,spin=spin)
 return spin
def journal(X,y,s,spin,r=11.1125):
 x,z=X;bearing((x,s*y,z))
 sleeve('Shaft clamp',X,s*(y+6.2),9.6,5.1,blue,6.875,AL,spin=spin)
def wheelset(n,X,ys,core,diam,w,spin,c=blue):
 for y in ys:
  spoke(n,*X,y,diam/2,w,diam/2-4.5,core,c,8,NY,spin=spin)
def sheave(X,y,spin,rad=16,width=10,c=gold,hub=6.9):
 sleeve('Timing pulley',X,y,rad,width,c,hub,NY,spin=spin)
 for s in [-1,1]:sleeve('Pulley flange',X,y+s*(width/2+.55),rad+2.2,1.1,steel,hub,AL,spin=spin)
def sync(n,X,Y,y,s1,s2,r=15.9155,w=9):
 sheave(X,y,s1,r,w+1);sheave(Y,y,s2,r,w+1)
 loop(n,[X,Y],y,w,r+2.1,2.1)
def cartridge(n,U,V,ys,r,d,core1,core2,s1,s2,c=black):
 for y in ys:
  for x,k,rot in [(U,core1,s1),(V,core2,s2)]:
   sleeve(n+' land',x,y,r-2.1,d,green,k,NY,spin=rot)
  loop(n,[U,V],y,d,r,2.1,c)
def pic(n,p,q):
 return J(n,(p[0],0,p[1]),'y','pickup',q)
sN=axle('Hinge input',N,202,244,14,'pickup')
sE=axle('Elbow',E,200,240,14,'pickup')
sA=axle('Lead',A,201,240,14,'pickup')
sB=axle('Helical lift',B,200,254,14,'pickup',-1)
sC=pic('Reverser',C,1)
hexrod('Reverser stub',(C[0],-228,C[1]),11.85,48,steel,spin=sC)
cartridge('Rise',A,E,[i*30 for i in range(-6,7)],20,15,14,14,sA,sE,black)
cartridge('Bend',E,N,[i*30+15 for i in range(-6,6)],20,9,14,14,sE,sN,green)
for X,k in [(N,sN),(A,sA)]:
 for j in [-1,1]:
  sleeve('Shoulder lock',X,j*195,16,8,sky,14,spin=k)
for y in range(-150,151,75):
 sleeve('Lift sleeve',B,y,17,74,blue,14,RUB,spin=sB)
 # Interrupted canted ribs. Each band keys into its own sleeve.
 for k in range(8):
  ang=pi*k/4
  for i in range(3):
   h=ang+(i-1)*.17
   box('Bias pad',(B[0]+18.25*cos(h),y+(i-1)*24,B[1]+18.25*sin(h)),(2.5,23.8,7.9),mint,RUB,(0,-deg(h),0),spin=sB)
sync('Fold to elbow',N,E,226,sN,sE)
sync('Elbow to pickup',E,A,-224,sE,sA)
sync('Lift input',A,C,-238,sA,sC)
gear('Reversing pinion',C,-250,20,7,20,0,sC);gear('Lift gear',B,-250,20,7,20,.5,sB)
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
 for X in centers:journal(X,209,s,sN if X==N else sA)
 for x,z,r in holes:
  if r==2.4892:screw((x,s*210.59,z),'y',s,9.525)
 # Nonstructural outboard TPU wall wheels represented as replaceable rubber runners
 sleeve('Corner skate',A,s*205,28,4,orange,14.5,RUB,spin=sA)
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
 o=hull([(318,113),(342,113),N],20).intersection(rect(296,101.6,354,362).difference(rect(290,90,327,130)))
 o=o.difference(window([(309,165),(345,165),(329,288)],5))
 plane('Hinge tower',o,4.7625,(0,Y,0),steel,AL,'y',[hole(N,14.2875)]+[(333,z,2.4892) for z in (116,139,302)])
 bar('Hinge stay',(198,185),(319,307),17,240*s,3.175,gray)
 for z in [116,139,302]:screw((333,251.39*s,z),'y',s,9.525)
 sleeve('Hinge bearing',N,s*249,14.2875,7,black,7,ST)
 sleeve('Fold collar',N,s*241,12,8,blue,6.875)
 for x,z in [(344,265),(336,289)]:sleeve('Fold stop', (x,z),s*230,8,18,orange,2.6,RUB)
 motor('Lift drive' if s==1 else 'Fold',(329,s*253,333.5),'y',s,'44',17)
# Each interval can be braked independently. Rear meter and flywheel rotate as one cassette.
def station(u,h):
 t=rad(4);return (-1+u*cos(t)+h*sin(t),269-u*sin(t)+h*cos(t))
T1=(47.803581,364.829069);T2=N;T3=(33.991799,167.311387);T4=(296.74871,168.986472)
a=5
# Overhead run is supported at a coaxial series of free idlers at the hinge
s1=axle('Upper index',T1,139,168,15,'index')
s3=axle('Lower index',T3,139,168,15,'index',-1)
s4=axle('Door return',T4,139,161,0,'index',-3)
ys=[-120,-60,0,60,120]
for y in ys:
 sleeve("Coaxial idler",N,y,18,15,gray,14.15,NY,spin=sN)
 for X,k,r,rot in [(T1,15,35,s1),(T3,15,35,s3),(T4,7,11,s4)]:
  sleeve('Index land',X,y,r-2,15,green,k,NY,spin=rot)
 # Tangent runs between unequal-diameter idlers.
 for X,Y,r,t in [(T1,N,35,20),(T3,T4,35,11)]:
  def shell(d):return unary_union([circle(*X,r-d),circle(*Y,t-d)]).convex_hull
  plane('Index belt',shell(0).difference(shell(1.9)),15,(0,y,0),dark,'Cord')
# Plate windows keep sight of the stowed seed
for s in [-1,1]:
 path=[T1,(279,351),(299,308),T4,T3]
 o=unary_union([line(path,24),line([T1,T3],27),line([(166,176),(166,354)],16),line([T1,(165,176)],14),line([(165,354),T4],14)]+[circle(*k,19) for k in [T1,T3,T4]])
 holes=[hole(k) for k in [T1,T3,T4]]
 for z in [210,239,301,331]:holes.append((166,z,2.4892))
 holes.append((166,270,4.3))
 plane('Magazine web',o,3.175,(0,s*150,0),steel,AL,'y',holes)
 for X in [T1,T3,T4]:journal(X,150,s,s1)
 for x,z in [(166,239),(166,301)]:screw((x,s*151.6,z),'y',s,9.525)
 # Beam switches sit outside the clear lane
 for x,z in [(166,270),(295,270)]:
  box('Seed beam',(x,s*154.8,z),(16,6,22),black,ASS,kg=.007)
  cyl('IR lens',(x,s*151.4,z),4,.8,mint,NY)
 plane('Magazine polycarbonate',cham(164,269,255,116),1.5875,(0,s*146,0),clear,PC,'y',[(166,z,2.5527) for z in (239,301)])
 # Full depth chassis bulkhead, cut from 1/8 in plate
 o=unary_union([line([(-113,102),(-75,248),P[::2],(45,228),(123,102)],29),line([(-112,112),(123,112)],23),line([(-95,199),(82,199)],21),line([(-108,109),(38,229)],16),line([(123,102),(-74,240)],16),circle(*P[::2],24)])
 o=o.intersection(rect(-132,101.6,132,410))
 plane('Common tower',o,3.175,(0,245*s,0),blue,AL,'y',[hole(P[::2],14.2875)]+[(x,113,2.4892) for x in [-107,-62,-17,28,73,106]])
 for x in [-107,-62,-17,28,73,106]:screw((x,s*246.59,113),'y',s,12.7)
 box('Chassis saddle',(0,244*s,95),(241,39,12),gray)
 for x in [-113,113]:box('Saddle outrig',(x,s*297,95),(15,66,12),gray)
 for X in ([T3] if s>0 else [T1]):
  sleeve('Deck tie',X,s*197,11,54,gray,7)
bar('Bridge wear pad',(310,178.7),(350,173.7),1.5875,0,271,green,PC)
motor('Upper index',(T1[0],169,T1[1]),'y',1,'44',13)
motor('Lower index',(T3[0],-169,T3[1]),'y',-1,'44',13)
a=6;link='Pitch'
axis=P[::2]
U=station(-180,103);V=station(-180,-103);W=station(-30,-103)
A1=station(-275,125);A2=station(-275,-125)
for s,X,Y in [(1,axis,U),(-1,W,V)]:
 j1=axle('Meter inlet '+str(s),X,155,183,16,'meter',s)
 j2=axle('Meter drive '+str(s),Y,155,183,16,'meter',s)
 cartridge('Rear meter',X,Y,[-115,-69,-23,23,69,115],35,15,16,16,j1,j2)
 for x,spin in [(X,j1),(Y,j2)]:
  for h in [-1,1]:sleeve('Meter collar',x,h*143,23,11,blue,16,NY,spin=spin)
 Z=A1 if s==1 else A2
 fly=axle('Upper flywheel' if s==1 else 'Lower flywheel',Z,153,185,28,'fly',s)
 for i in range(-4,5):
  y=i*32
  spoke('Launch roller',*Z,y,60,26,47,28,blue,9,NY,spin=fly)
  for sign in [-1,1]:
   sleeve('Tire lock',Z,y+sign*14.4,43,2.4,gold,28,AL,spin=fly)
 motor('Flywheel',(Z[0],s*186,Z[1]),'y',s,'60')
 if s==1:motor('Meter',(Y[0],-184,Y[1]),'y',-1,'44',16)
 else:
  D0=(-158,280);ds=pic('Lower jackshaft',D0,-1);axes[ds][2]='meter'
  sync('Remote meter',Y,D0,192,j2,ds,13,9)
  hexrod('Meter extension',(Y[0],192,Y[1]),11.85,17,spin=j2)
  hexrod('Drive dog',(D0[0],192,D0[1]),11.85,17,spin=ds)
  motor('Rear transfer',(D0[0],201,D0[1]),'y',1)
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
 for X in path[:-1]:journal(X,168,s,'')
 for x,z,r in holes[6:]:screw((x,s*169.59,z),'y',s,9.525)
 for Z in [A1,A2]:
  for y in [-1,1]:
   for t in [-1,1]:
    x,z=Z
    x+=y*46;z+=t*46
    # Circular debris guards follow the wheels
  plane('Disc shield',circle(0,0,61).difference(circle(0,0,22)),1.5875,(Z[0],s*159,Z[1]),clear,PC)
 sleeve('Pitch trunnion',axis,s*210,14.05,65,steel,7)
 sleeve('Pitch race',axis,s*245,13.7,5,dark,7,ST)
 box('Exit beam',( -123,s*160,277),(21,9,15),black,NY)
 # Flywheel belts and bearing retaining rings
 for Z in [A1,A2,U,V]:
  sleeve('Retention ring',Z,s*181,12,5,steel,7)
bar('Upper launcher guard',(-318,486),(-210,478),1.5875,0,334,clear,PC)
link='Base'
motor('Pitch brake',(P[0],249,P[2]),'y',1,'60',26)
