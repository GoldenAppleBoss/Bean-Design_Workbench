"""Onyx A09 shop parts, inches. OCCT import/export is in mm."""
from pathlib import Path
import cadquery as cq, math, hashlib,json
U=25.4
stock=Path('Round26.step')
assert hashlib.sha256(stock.read_bytes()).hexdigest()=='e825ec07653e0d80908424bed0c9d9c047c75efc9d45cdc0fe9ef57647e34a65'
parts=[]
def cyl(r,l,z=0):
 return cq.Solid.makeCylinder(r*U,l*U,(0,0,(z-l/2)*U))
def tube(r,i,l):return cyl(r,l).cut(cyl(i,l+.1))
def box(x,y,z):return cq.Solid.makeBox(x*U,y*U,z*U,(-x*U/2,-y*U/2,-z*U/2))
def put(id,name,s,mat,placements):
 assert s.isValid() and len(s.Solids())==1,id
 cq.exporters.export(s,id+'.step')
 a=cq.importers.importStep(id+'.step').val()
 assert a.isValid() and len(a.Solids())==1
 v,t=s.tessellate(.035,.18)
 parts.append([id,name,mat,placements,[[round(w*1000/U) for p in v for w in p.toTuple()],[i for f in t for i in f]]])
arms=['Roll0','Roll1']
al='6061-T6'
span=[[k,0] for k in arms]
core=cq.importers.importStep(str(stock)).val().translate((0,0,13*U)).intersect(box(2,2,19))
assert abs(core.Volume()/U**3-19*math.pi*(.625**2-.5625**2))<1e-5
put('TUBE','WCP 1.250 x 0.0625 roller tube cut to 19 in',core,al,span)
plug=cyl(.561,.80).cut(cq.Workplane('XY').polygon(6,.503*U/math.cos(math.pi/6)).extrude(U,both=True).val().rotate((0,0,0),(0,0,1),30))
put('HUB','Bonded hex drive insert 0.503 AF',plug,al,[[k,y] for k in arms for y in [-9.1,9.1]])
put('SKIN','Continuous drum tread 2.25 OD x 19',tube(1.125,.625,19),'Black foam rubber',span)
# Two short pickup spindles and one full width kicker. Local x increases toward tip.
stations=[(.955,-.41,.46),(3.35,.12,.50),(6.64,.055,.30),(11,-1.30,1.5),(15.50,-.40,.56)]
def link(i):return ['RampRollR1','Bridge2','Relay','Bridge1','RampRollR2'][i]
def at(i,y=0,fixed=False):return ['Tray' if fixed else link(i),y,*stations[i][:2]]
def pair(x,h,y):return [['Tray',y*s,x,h] for s in [-1,1]]
def move(s,x,h,z=0):return s.translate((-x*U,h*U,z*U))
def profile(points,width):return cq.Workplane('XY').polyline([(-x*U,y*U) for x,y in points]).close().extrude(width*.5*U,both=True).val()
# Bearing rails and uninterrupted side shields. Taper at the existing heel pad.
outline=[(.45,.32),(2.2,.52),(6.8,.52),(8,.30),(14.8,.3),(15.9,.22),(16.17,-.05),(16.17,-.55),(15.90,-.75),(15.4,-.85),(14.4,-1.42),(13.55,-1.99),(8.8,-1.99),(7.42,-1.12),(6.8,-.406),(2.38,-.406),(1.55,-.95),(.45,-.95)]
inside=profile(outline,.20)
outside=profile(outline,.16).fuse(move(box(.1199,.406,.16),.39005,-.203)).clean()
for i,(x,h,r) in enumerate(stations):
 inside=inside.cut(move(cyl(.25,.4),x,h))
put('WEB','Inner bearing web',inside,al,pair(0,0,8.5))
put('ARMOR','Continuous outboard impact cheek',outside,al,pair(0,0,9.68))
# Each bearing is pressed into its inner web. Bonded collars capture the shaft.
for i in [0,1]:
 bore=.114 if not i else .1875
 sub=[0] if not i else [1,2,3,4]
 put('JOURNAL'+str(i),'Bronze journal',tube(.25,bore+.001,.2),'Bronze',[at(j,y,True) for j in sub for y in [-8.5,8.5]])
 if not i:put('STUB','Short friction pickup spindle',tube(.114,.063,3.18),'Steel',[at(0,y) for y in [-7.89,7.89]])

 if i:put('RELAY','Guarded jackshaft',tube(.1875,.12,1.40),'Steel',[at(2,y) for y in [-8.86,8.86]])
 if i:put('SHAFT'+str(i),'Live shaft through bearing webs',tube(bore,.12 if i else .063,19.12),'Steel',[at(1),at(3),at(4)])
 put('STOP'+str(i),'Bonded shaft collar',tube(.245,bore+.0005,.14),'Steel',[at(j,y) for j in sub for y in [-8.68,8.68]])
 put('PULLEY'+str(i),'Side drive pulley with retaining flanges',tube(.30,bore+.0005,.30).fuse(*[move(tube(.347,bore+.0005,.035),0,0,z) for z in [-.1675,.1675]]).clean(),al,[at(j,(8.95 if stage==0 else 9.36)*s) for j in sub for stage,s in ([(0,-1),(0,1)] if j==0 else [(0,-1),(0,1),(1,1),(1,-1)] if j==1 else [(0,-1),(0,1),(1,1),(1,-1)] if j==2 else [(0,-1),(0,1),(1,-1)] if j==3 else [(1,-1)])])
put('KICK','Full-width kicker tread',tube(.56,.45,16.74),'Black urethane',[at(4)])
# Equal-diameter pulleys. Each loop is one closed solid with tangent straight runs.
def loop(d):
 def ring(r):return cq.Workplane('XY').slot2D((d+2*r)*U,2*r*U).extrude(.125*U,both=True).val()
 return ring(.344).cut(ring(.30))
for i,((x,h,_),(X,H,_)) in enumerate(zip(stations,stations[1:])):
 d=math.hypot(X-x,H-h)
 put('LOOP'+str(i),'Quarter inch side belt '+str(i+1),loop(d).rotate((0,0,0),(0,0,1),-math.degrees(math.atan2(H-h,X-x))),'Black rubber',[['Tray',side*(8.95 if i%2==0 else 9.36),(x+X)/2,(h+H)/2] for side in ([-1,1] if i!=3 else [-1])])
# Open lower stage. Two bars with a driven wheel shaft at the throat.
put('MID','Lower drive bar',tube(1.5,.45,16.74),'Black foam rubber',[at(3)])
# Compliant wheel handoff. Nominal working envelopes with bonded hubs.
wheels=[at(1,y) for y in [-7,-5,-3,-1,1,3,5,7]]
wheel=tube(.5,.255,1.18)
for j in range(10):
 theta=math.pi*j/5
 wheel=wheel.cut(move(cyl(.066,1.3),.37*math.cos(theta),.37*math.sin(theta)))
put('ROOT','Compliant transfer wheel',wheel,'Green urethane',wheels)
put('INSERT','Transfer wheel hub',tube(.254,.188,1.18),al,wheels)
put('GUSSET','Inboard gusset',box(.48,.36,.68),al,[['Tray',y,1.85,.045] for y in [-8.06,8.06]])
put('EAR','Welded pickup to cheek gusset',box(.40,.24,1.365),al,[['Tray',y,1.74,-.095] for y in [-7.0375,7.0375]])
for i,(x,h) in enumerate([(1.45,.28),(3.35,-.303),(9.1,-1.42),(12.7,-1.52),(14.92,.17)]):
 put('BRIDGE'+str(i),'Welded guard spacer',box(.22,.075 if i==1 else .20,1),al,pair(x,h,9.1))
# Front drum. Axle drives the structural tube through two fitted end plugs.

put('SPINE','Kicker structural barrel',tube(.45,.38,16.74),al,[at(3),at(4)])
put('PLUG','Kicker end insert',tube(.379,.188,.55),al,[at(j,y) for j in [3,4] for y in [-8.095,8.095]])
# Use the existing outer spar as the weld land. Access for bearing, drive flange and both stops.
outline=[(-2.55,.76),(-1.1,2.27),(2.6,2.27),(4.75,1.32),(5.24,.65),(6.63,-2.96),(6.54,-3.42),(6.14,-3.67),(5.41,-3.67),(4.1,-3.0),(3.04,-2.95),(2.23,-3.62),(1.42,-3.62),(.91,-3.22),(.6,-1.46),(-1.7,-.78),(-2.55,-.55)]
guard=profile(outline,.1875)
for x,r in [(3.937,.57),(1.545,.185),(-1.545,.185)]:guard=guard.cut(move(cyl(r,.4),x,0))
put('FIN','Wraparound intake side guard',guard,al,[['Elbow',y] for y in [-11.60775,11.60775]])
# Fixed pivot yokes. Weld each end to the shoulder mount and corresponding lower hinge foot.
put('YOKEL','Intake hinge tie to gear backplate',box(.565,.43,.885),al,[['Frame',10.9175,-11.57,6.855]])
put('YOKER','Intake hinge tie to pivot foot',box(1.60,.43,.905),al,[['Frame',-10.9075,-12.075,6.855]])
Path('axes.json').write_text(json.dumps({link(i):[x,0,h] for i,(x,h,r) in enumerate(stations)}))
Path('new.json').write_text(json.dumps(parts))
print(len(parts),sum(len(p[3]) for p in parts))
