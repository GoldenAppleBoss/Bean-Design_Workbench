"""Prepare WCP-1702 factory Swerve X2i, corner mounting.
Run with an original STEP file path, or leave blank for WCP's published ZIP.
Place in the same directory as surfaces.py, then run python surfaces.py 1702 1702F 1702W.
"""
import cadquery as cq
import hashlib,io,sys,urllib.request,zipfile
from pathlib import Path
import numpy as np
url='https://wcproducts.info/files/frc/cad/WCP-1702%20-%20Swerve%20X2i%20(Corner%20Mount).zip'
part='WCP-1702 - Swerve X2i (Corner Mount) - Bottom Mount.STEP'
base=Path(__file__).resolve().parent/'cache'
base.mkdir(parents=True,exist_ok=True)
src=Path(sys.argv[1]) if len(sys.argv)>1 else base/part
if not src.exists():
 data=urllib.request.urlopen(url,timeout=150).read()
 with zipfile.ZipFile(io.BytesIO(data)) as z:
  src.write_bytes(z.read(next(k for k in z.namelist() if Path(k).name==part)))
print('Source SHA256',hashlib.sha256(src.read_bytes()).hexdigest(),flush=True)
raw=Path(str(src)+'.brep')
s=cq.Shape.importBrep(str(raw)) if raw.exists() else cq.importers.importStep(str(src)).val()
solids=s.Solids()
print('Imported',len(solids),'solids',flush=True)
# Factory steering axis parallel to +Y, axle through (0,-47.625,0).
# Sweep of assembly in Native co-ordinates +Y vertical, factory tread axis
# (-1,0,1)/sqrt(2). Preserve all factory transforms in both cache entries.
from OCP.BRepBndLib import BRepBndLib
from OCP.Bnd import Bnd_Box
def dims(b):
 limits=Bnd_Box()
 BRepBndLib.Add_s(b.wrapped,limits,False)
 return np.round(limits.Get(),3)
expected='88e9c96bbaf061f487e2538cb67306dacc6787a85f2042421bf513765ef567f9'
assert hashlib.sha256(src.read_bytes()).hexdigest()==expected, 'Re-check the subassembly structure when WCP revises this file.'
# Preserve the supplier's subassembly hierarchy. The only change of pose is
# steering through 45 degrees about the upright spindle so that the axle
# is parallel to Z locally. The wheel subassembly remains separately movable.
steer=cq.Location(cq.Vector(0,0,0),cq.Vector(0,1,0),45.)
module=[]
fork=[]
wheels=[]
for ch in s:
 if len(ch.Solids())==36:
  for child in ch:
   group=wheels if len(child.Solids())==12 else fork
   group.append(child.moved(steer))
 else:
  module.append(ch)
assert len(wheels)==1
shell,knuckle,wheel=cq.Compound.makeCompound(module),cq.Compound.makeCompound(fork),wheels[0]
def fixed(s):
 sub=s.Solids();assert len(sub)==66
 count=0
 for i,p in enumerate(sub):
  shells=p.Shells()
  if len(shells)==14 and len(p.Faces())==2418:
   assert len(shells[0].Faces())==2266
   sub[i]=cq.Solid.makeSolid(shells[0]);count+=1
 assert count==2
 return cq.Compound.makeCompound(sub)
shell=fixed(shell)
assert shell.isValid()
assert len(shell.Solids())+len(knuckle.Solids())+len(wheel.Solids())==len(solids)
for key,assy in [('1702F',knuckle),('1702W',wheel),('1702',shell)]:
 print(key,len(assy.Solids()),dims(assy),flush=True)
 dst=base/(key+'.brep')
 tmp=base/(key+'.brep.tmp')
 assy.exportBrep(str(tmp))
 tmp.replace(dst)
 (base/(key+'.pkl')).unlink(missing_ok=True)
