exec(open('intake.py').read().split('for (i,j),f')[0])
rows=json.load(open('base.json'));axis=json.load(open('axes0.json'))
X,Z=axis['Tray'][0],axis['Tray'][2]
def tube(x,z,y,r,b,l):return rod(x,z,y,r,l).cut(rod(x,z,y,b,l+.1))
def belt(x,z,a,b,y,r,w):
 d=math.hypot(a-x,b-z)
 def envelope(radius):
  return block(d/2,0,0,d,2*radius,w).fuse(rod(0,0,0,radius,w),rod(d,0,0,radius,w))
 return envelope(r+.028).cut(envelope(r-.028)).clean().rotate((0,0,0),(0,0,1),math.degrees(math.atan2(b-z,a-x))).translate((x*U,z*U,-y*U))
A=np.array([-12.446770090912576,8.45474215203])
B=np.array([X,Z]);d=np.linalg.norm(B-A);e=(B-A)/d;L=20/24
mid=A+e*L
end=(B+mid)/2+np.array([e[1],-e[0]])*math.sqrt(L**2-np.linalg.norm(B-mid)**2/4)
def gear(x,z,a,bore):
 poly=[]
 for j in range(20):
  for t,r in [(-.50,.365),(-.295,.365),(-.215,L/2),(-.071,.451),(.071,.451),(.215,L/2),(.295,.365)]:
   k=math.pi*(j+t)/10+a;poly.append((U*(x+r*math.cos(k)),U*(z+r*math.sin(k))))
 return cq.Workplane('XY',origin=(0,0,-10.36*U)).polyline(poly).close().extrude(.16*U).val().cut(rod(x,z,10.28,bore,.22))
prev=A;phase=0
for k,(x,z) in enumerate([mid,end,B]):
 phase=2*math.atan2(z-prev[1],x-prev[0])-phase+math.pi/20
 prev=(x,z);key=['GearA','GearB','Tray'][k]
 if k<2:
  axis[key]=[x,0,z]
  put('PIN'+str(k),'Idler journal',rod(x,z,10.35,.092,.39),st,'Frame')
 put('GEAR'+str(k),'Deployment 20T 24DP',gear(x,z,phase+(2.29 if k==2 else 0),.094 if k<2 else .186),st,key)
for sign,tag in [(1,'L'),(-1,'R')]:
 # Gear plate is welded to the saddle extension. Sleeved transverse pivot.
 y=10.455*sign
 plate=block(-13.6,7.99,y,3.7,1.96,.18).fuse(block(-12.53,6.72,y,.29,.81,.18))
 plate=plate.cut(rod(X,Z,y,.25,.3))
 if sign==1:
  for x,z in [mid,end,A,[-12.13427,7.68222]]:plate=plate.cut(rod(x,z,y,.19 if x>-12.6 else .093,.3))
 put('MOUNT'+tag,'Deployment cheek support',plate.clean(),al,'Frame')
 put('FOOT'+tag,'Saddle welded tie',block(-12.53,6.43,sign*10.78,.29,.18,.47),al,'Frame')
 put('BUSH'+tag,'Pivot bronze sleeve',tube(X,Z,y,.25,.188,.18),'Bronze','Frame')
 put('PIN'+tag,'Pivot spindle with quarter inch tenon',rod(X,Z,sign*11.52,.186,2.71).fuse(rod(X,Z,sign*13.01,.125,.28)),st,'Tray')
 put('LUG'+tag,'Welded spindle boss',tube(X,Z,sign*12.71,.357,.186,.33),al,'Tray')
 put('COLLAR'+tag,'Pivot retention',tube(X,Z,sign*10.61,.27,.186,.13),st,'Tray')
 if sign<0:put('CAP'+tag,'Pivot inner retention',tube(X,Z,-10.29,.27,.186,.15),st,'Tray')
 # Retain eight green wheels on an independently supported fixed transfer shaft.
 y=sign*8.14
 support=block(-13.6,9.72,y,3.55,.72,.15).cut(rod(X,9.72,y,.25,.25))
 put('EAR'+tag,'Handoff bearing support',support,al,'Frame')
 put('TIE'+tag,'Handoff support tie',block(-13.27,9.52,sign*9.29,.33,.32,2.15),al,'Frame')
 put('LINER'+tag,'Handoff bronze sleeve',tube(X,9.72,y,.25,.188,.15),'Bronze','Frame')
 put('STOP'+tag,'Shaft retaining collar',tube(X,9.72,sign*8.285,.245,.1875,.14),st,'Bridge2')
put('SHAFT','Handoff shaft',tube(X,9.72,0,.1875,.12,16.82),st,'Bridge2')
for i,y in enumerate([-7,-5,-3,-1,1,3,5,7]):
 wheel=tube(X,9.72,y,.5,.255,1.18)
 for j in range(10):wheel=wheel.cut(rod(X+.37*math.cos(j*math.pi/5),9.72+.37*math.sin(j*math.pi/5),y,.066,1.3))
 put('ROOT-'+str(i),'Compliant transfer wheel',wheel,'Green urethane','Bridge2')
 put('INSERT'+str(i),'Wheel insert',tube(X,9.72,y,.254,.188,1.18),al,'Bridge2')
put('DRIVEN','Transfer pulley',tube(X,9.72,6,.348,.1875,.34),al,'Bridge2')
put('DRIVER','Return pulley',tube(-11.5007874,9.07,6,.348,.14,.34),al,'Return')
put('LOOP','Handoff drive belt',belt(X,9.72,-11.5007874,9.07,6,.38,.25),rub,'Frame')
for row in rows:
 if row[0] in ['SKIN','UPPER']:row[1]='Continuous drum '+row[1]
Path('new.json').write_text(json.dumps(rows))
Path('axes.json').write_text(json.dumps(axis))
