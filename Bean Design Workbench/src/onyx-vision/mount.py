"""Onyx v27 camera kit. CadQuery, millimeters in STEP, Onyx origin."""
from pathlib import Path
import cadquery as cq
import json,sys,itertools
out=Path(__file__).resolve().parent
u=25.4
Z=14.65*u
Y=12.72*u
X=17.08*u
def slab(x,x1,y,y1,z,z1):
    return cq.Solid.makeBox(x1-x,y1-y,z1-z,cq.Vector(x,y,z))
def cyl(x,x1,y,z,r):
    return cq.Solid.makeCylinder(r,x1-x,cq.Vector(x,y,z),cq.Vector(1,0,0))
def taper(x,y,z):
    return cq.Solid.makeCone(1.5,3,1.5,cq.Vector(x,y,z),cq.Vector(1,0,0))
# Single reversible carrier, turned over about X on the opposite side.
a=slab(X-4.6,X,10.43*u,13.60*u,Z-23,Z+23)
for y,b in [(10.43,10.825),(11.395,11.79)]:
    a=a.fuse(slab(X,X+3,y*u,b*u,Z-23,Z+23))
a=a.clean().cut(slab(X-6,X+1,Y-10,Y+10,Z-15,Z+15))
for j in (-1,1):
    a=a.cut(slab(X-6,X+1,Y-3,Y+3,Z+j*19-1.25,Z+j*19+1.25))
F=17.84*u
E=F+5.3
b=slab(F,E,10.43*u,11.79*u,Z-23,Z+23)
components=[]
def add(name,s,color):
    assert s.isValid() and len(s.Solids())==1,name
    components.append((name,s,color))
for i,(y,z) in enumerate(itertools.product([10.62*u,11.60*u],[Z-16,Z+16])):
    a=a.cut(cyl(X-6,X+4,y,z,1.25))
    b=b.cut(cyl(F-1,E+1,y,z,1.7)).cut(taper(E-1.5,y,z))
    add('M3x30 CSK '+str(i),cyl(E-30,E-1.5,y,z,1.5).fuse(taper(E-1.5,y,z)),'#47525c')
P=X+4
pcb=slab(P,P+1.6,Y-19,Y+19,Z-19,Z+19)
for i,(y,z) in enumerate(itertools.product([Y-14,Y+14],[Z-14,Z+14])):
    a=a.cut(cyl(X-6,X+1,y,z,.8))
    pcb=pcb.cut(cyl(P-1,P+3,y,z,1.15))
    add('Nylon spacer '+str(i),cyl(X,P,y,z,2.25).cut(cyl(X-1,P+1,y,z,1.1)),'#e1e8ee')
    add('M2x10 '+str(i),cyl(P-8.4,P+1.6,y,z,1).fuse(cyl(P+1.6,P+3.2,y,z,1.9)),'#c5cbda')
add('Rear carrier',a,'#409da5')
add('Front cap',b,'#3b8894')
add('B0332 PCB envelope',pcb,'#215043')
add('M12 envelope',cyl(P+1.6,P+16.6,Y,Z,9),'#232931')
add('Glass reference',cyl(P+16.6,P+17,Y,Z,6),'#4178ad')
for name,part in [('carrier',a),('cap',b)]:
    cq.exporters.export(part,str(out/(name+'.step')))
assembly=cq.Assembly(name='OnyxVision')
preview=[]
for sign in [1,-1]:
    for name,part,color in components:
        s=part if sign==1 else part.rotate((0,0,Z),(1,0,Z),180)
        assembly.add(s,name=('L ' if sign==1 else 'R ')+name,color=cq.Color(*[int(color[k:k+2],16)/255 for k in (1,3,5)]))
        v,t=s.tessellate(.03,.19)
        preview.append([name,sign,color,[round(q/u,5) for pt in v for q in pt.toTuple()],[i for tri in t for i in tri]])
assembly.save(str(out/'vision-kit.step'))
for file,n in [('carrier',1),('cap',1),('vision-kit',34)]:
    obj=cq.importers.importStep(str(out/(file+'.step')))
    assert len(obj.solids().vals())==n and all(s.isValid() for s in obj.solids().vals())
    print(file,n,'valid')
(out/'vision.json').write_text(json.dumps(preview,separators=(',',':')))
