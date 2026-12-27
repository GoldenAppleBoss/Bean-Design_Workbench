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
D=15.52
def sides(x,z,y):return [['Tray',sg*y,x,z] for sg in [-1,1]]
# Turned kicker, continuous body with two belt tracks. Shaft and tread bonded.
body=cyl(.46,19.08).cut(cyl(.188,20))
for z in [-3.87,3.87]:body=body.cut(tube(.55,.385,.66).translate((0,0,z*U)))
put('KICK','Grooved through kicker 19.08 in',body,'Black urethane',[['RampRollR2',0,D,-.41]])
put('LIVE','Kicker live shaft 0.375',cyl(.1875,19.94),'Steel',[['RampRollR2',0,D,-.41]])
put('BUSH','Press fit kicker journal',tube(.25,.189,.16),'Bronze',sides(D,-.41,9.68))
put('RING','Bonded shaft stop',tube(.255,.188,.17),'Steel',[['RampRollR2',y,D,-.41] for y in [-9.86,9.86]])
# XY maps to tray X,Z. Profile extends around both journal seats.
wire=[(-.3301,0),(-D,0),(-D-.30,-.12),(-D-.34,-.55),(-D-.14,-.75),(-D+.55,-.75),(-D+1.4,-.406),(-.3301,-.406)]
rail=cq.Workplane('XY').polyline([(x*U,y*U) for x,y in wire]).close().extrude(.08*U,both=True).val().cut(cyl(.25,1).translate((-D*U,-.41*U,0)))
put('RAIL','Kicker bearing side plate',rail,al,sides(0,0,9.68))
for key,z in [('CARRY',.0125)]:
 s=box(D-.955,.075,.59)
 put(key,'Conveyor belt '+key.lower(),s,'Black rubber',sides((D+.955)/2,z,3.87))
# Tangent from the return shoe to the front groove.
a=math.atan2(.091,D-6.68)+math.asin(.385/math.hypot(.091,D-6.68))
def bot(r):return (-D+r*math.sin(a),-.41-r*math.cos(a))
path=[bot(.46),bot(.385),(-6.68,-.319),(-2.50,-.319),(-1.0734,-.77634),(-1.09647,-.8477),(-2.50,-.394),(-6.68,-.394)]
s=cq.Workplane('XY').polyline([(x*U,y*U) for x,y in path]).close().extrude(.295*U,both=True).val()
put('RETURN','Conveyor belt return',s,'Black rubber',sides(0,0,3.87))
def edge(r):return (r*math.sin(a)*U,-r*math.cos(a)*U)
s=cq.Workplane('XY').moveTo(0,.46*U).threePointArc((-.46*U,0),edge(.46)).lineTo(*edge(.385)).threePointArc((-.385*U,0),(0,.385*U)).close().extrude(.295*U,both=True).val()
put('NOSE','Conveyor wrap nose',s,'Black rubber',sides(D,-.41,3.87))
put('RUN','Bonded UHMW guide strip',box(12,.125,.5),'Black UHMW',sides(7.8,-.0625,1.7))
Path('new.json').write_text(json.dumps(parts))
print(len(parts),sum(len(p[3]) for p in parts))
