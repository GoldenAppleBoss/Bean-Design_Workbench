"""Cut two gussets from 1/2 plate and tie each tower into the original end rail.
Usage: python tie.py lean-base-directory out. STEP in mm, dimensions below in inches.
"""
import cadquery as cq,math,json,sys
from pathlib import Path
src,out=map(Path,sys.argv[1:3]);out.mkdir(exist_ok=True,parents=True)
U=25.4
rows=[]
def save(k,s,note,name,alloy=False,extra=None):
 f=out/(k+'.step')
 assert s.isValid() and len(s.Solids())==1,k
 s.Solids()[0].exportStep(str(f))
 r,=cq.importers.importStep(str(f)).solids().vals()
 assert r.isValid() and abs(s.Volume()-r.Volume())<.01,k
 rows.append(dict(id=k,description=name,link='Frame',subsystem='A09',
  material='Alloy steel' if alloy else '6061-T6',density=7850 if alloy else 2700,
  color='#84929D' if alloy else '#BCC5CE',file=f.name,pos=[0,0,0],rot=[0,0,0],review=note) if not extra else extra)
 print(k,'lb',round(s.Volume()*rows[-1]['density']/453592370,6))
def cyl(y,z,Z,r):
 return cq.Solid.makeCylinder(r*U,(Z-z)*U,(-12.5*U,y*U,z*U))
def profile(p,x,d,r=0):
 a=cq.Workplane('YZ',origin=(x*U,0,0)).polyline([(y*U,z*U) for y,z in p]).close().extrude(d*U)
 if r:a=a.edges('|X').fillet(r*U)
 return a.val()
def tap(y):
 return cyl(y,3.74,4.36,.095)
def bolt(y):
 s=cyl(y,1.52,1.71,.15625).fuse(cyl(y,1.71,4.21,.095))
 q=cq.Workplane('XY',origin=(-12.5*U,y*U,1.5*U)).polygon(6,U*.15625/math.cos(math.pi/6)).extrude(.118*U).val()
 return s.cut(q)
p=[(7.125,3.75),(7.925,3.75),(7.925,4.015),(8.055,4.015),(8.055,4.55),(10.18,5.52),(12.125,5.65),(12.125,6.22),(6.980,6.22),(6.980,3.870),(7.125,3.870)]
gusset=profile(p,-12.75,.50)
pocket=[(7.100,4.539),(7.650,4.539),(10.14,5.70),(11.94,5.817),(11.94,6.048),(7.100,6.048)]
gusset=gusset.cut(profile(pocket,-12.8,.2375,.102),profile(pocket,-12.2,-.2375,.102),tap(7.25),tap(7.75)).clean()
pan,=cq.importers.importStep(str(src/'H0478.step')).solids().vals()
prior=pan.Volume()
for side,sign in [('L',1),('R',-1)]:
 save('P32-TIE-'+side,gusset if sign>0 else gusset.mirror('XZ'),
 'Finish to fit rail and base. Pocket both sides 3/16 deep, leaving 1/8 web. Tap two 10-32 holes .610 deep at existing .500 centers. Weld along both 1.760 in lands to underside of pivot base before fitting the module. Check fit after welding and bore from the rail jig.',
 '1/2 plate ribbed pivot gusset to WCP front rail')
 for i,Y in enumerate([7.25,7.75]):
  y=Y*sign
  key=side+str(i)
  save('P32-CLAMP-'+key,bolt(y),'Nominal thread envelope. Select a minimum .625 threaded length. Check tap depth, preload and pullout.','10-32 x 2-1/2 socket head cap screw',True)
  save('P32-WASH-'+key,cyl(y,1.71,1.75,.1875).cut(cyl(y,1.7,1.76,.101)),'Seat flat on the lower rail wall.','No. 10 narrow washer .375 x .040',True)
  save('P32-CRUSH-'+key,cyl(y,1.8125,3.6875,.1875).cut(cyl(y,1.80,3.70,.101)),'Insert from open rail end before installing swerve or bumper hardware. Match bore to screw and length to measured tube interior.','3/8 round anti-crush sleeve, length 1.875, .202 bore')
 pan=pan.cut(cyl(7.25*sign,1.70,1.80,.219),cq.Solid.makeBox(.438*U,.40*U,.10*U,(-12.719*U,(7.25 if sign>0 else -7.65)*U,1.70*U))).clean()
r=next(row for row in json.loads((src/'manifest.json').read_text(encoding='utf-8-sig')) if row['id']=='H0478')
r['file']='H0478.step'
r['review']+=' Two open-edge .438 wide service slots clear the new front rail screws at y +/-7.25. Seal cut laminate edges.'
save('H0478',pan,None,None,extra=r)
(out/'manifest.json').write_text(json.dumps(rows,indent=1)+'\n',encoding='utf8')
