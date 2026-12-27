"""Generate local XY tray parts. -X points toward the lip. Input inches, STEP mm."""
import cadquery as c, math,json
from pathlib import Path
U=25.4
def slab(a,b,y,Y,z,Z):
 return c.Solid.makeBox((b-a)*U,(Y-y)*U,(Z-z)*U,(-b*U,y*U,z*U))
parts=[];shapes=[];bolts=[]
def add(old,key,label,s,x,y,z,stock='6061-T6',color='#BCC5CE'):
 assert len(s.Solids())==1 and s.isValid(),key
 shapes.append(s)
 local=s.translate((x*U,-y*U,-z*U))
 c.exporters.export(local,key+'.step')
 a=c.importers.importStep(key+'.step').val()
 assert a.isValid() and len(a.Solids())==1
 v,t=local.tessellate(.04,.22)
 parts.append([old,key,label,stock,color,[x,y,z],[[round(w/U*1000) for p in v for w in p.toTuple()],[j for f in t for j in f]]])
# Open belt channels, takeoff wheel windows and clearance to the side rails.
deck=slab(.915,16.3383,-9.57,9.57,-.125,0)
for sign in [-1,1]:
 for center,width,end in [(3.87,.76,13.045),(6.84,.75,1.59)]:
  y=sign*center
  deck=deck.cut(slab(0,end,y-width/2,y+width/2,-1,1))
slots=iter(['V20-SKID--1','V20-LEAD-R','V20-SKID-1','V20-SLOT-RO','V20-LIP','V20-SLOT-LO','V20-SLOT-RI','V20-LEAD-L','V20-SLOT-LI'])
for j,x in enumerate([2.55,7.50,11.55]):
 for side,lo,hi in [('R',-9.6,-4.355),('C',-3.385,3.385),('L',4.355,9.6)]:
  rib=slab(x-.205,x+.205,lo,hi,-.375,-.125)

  add(next(slots),'TR-RIB-'+side+str(j+1),'Deck tie '+side+str(j+1),rib,x,(lo+hi)/2,-.25)
# Stepped bearer carries both sheet and entry edge. Nose top stays on the belt datum.
bearer=slab(15.52,16.69,-9.6,9.6,-.33,-.125).fuse(slab(16.3383,16.69,-9.6,9.6,-.125,-.040)).clean()
toe=slab(16.3383,17.3383,-9.6,9.6,-.04,0)
add('V20-SKID','V20-SKID','One-piece slotted ramp deck',deck,8.6125,0,-.0625)
add('V20-TOE','V20-TOE','Welded aluminum entry edge',toe,16.8383,0,-.02)
add('V20-LAND','V20-LAND','Stepped nose crossmember',bearer,16.105,0,-.185)
for sign in [-1,1]:
 rail=slab(.3301,16.0281,sign*9.68-.08,sign*9.68+.08,-.406,0).fuse(slab(16.0281,16.69,sign*9.68-.08,sign*9.68+.08,-.33,0)).clean()
 key='V20-EDGE'+str(sign)
 add(key,key,'Tray side rail with nose landing',rail,8.5101,sign*9.68,-.203)
# Shaft flats are normal to X. The supplier file has a corner on X.
import hashlib
source=Path('AM225-source.step')
assert hashlib.sha256(source.read_bytes()).hexdigest()=='e36adf43984f783371db91a9244f49236366f0ce5ca0ffda2bfe016f418d14e3'
wheel=c.importers.importStep(str(source)).val().rotate((0,0,0),(0,0,1),30)
add(None,'AM225','AndyMark 2.25 in Compliant Wheel 35A',wheel,0,0,0,'AndyMark 35A half-inch hex','#59AF31')
# Face the existing 0.500 acetal spacers down to 0.250.
spacer=c.Workplane('XY').circle(.318*U).circle(.294*U).extrude(.25*U).val().translate((0,0,-.125*U))
add(None,'AM-GAP','Reworked 0.250 in spacer',spacer,0,0,0,'POM','#414f60')
for i,a in enumerate(shapes[:14]):
 for b in shapes[:i]:
  assert a.intersect(b).Volume()<1e-4
print(len(parts))
Path('parts.json').write_text(json.dumps([parts[:14],parts[14:]]))
