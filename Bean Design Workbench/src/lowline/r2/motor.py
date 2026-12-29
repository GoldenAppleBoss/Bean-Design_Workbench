"""Lowline R2. Native STEP axes (left, rear, up) and millimetres."""
from pathlib import Path
from hashlib import sha256
from math import pi, cos, sin
import build123d as b

ROOT=Path.cwd()
STEP=ROOT/'WCP-0941.step'
CACHE=ROOT/'0941.brep'
SRC='503dff32f3e25502adfa7a0b7f9733b0b7b08e677be5a03c8c82386ba2dfade1'
BRP='2b9550d686261ee1f02231d8a291facb7b861ef436b168091b226b4d59ef0ee7'
REAR=46.736
DECK=466.895
FACE=517.895

def cylinder(r,z0,z1,x=0,y=0):
    return b.Solid.make_cylinder(r,z1-z0,b.Plane(origin=(x,y,z0)))

def one(s):
    ss=s.solids()
    assert len(ss)==1
    return ss[0]

def kraken():
    # Pinned binary BREP import of the original vendor STEP, not the display mesh.
    if CACHE.exists() and sha256(CACHE.read_bytes()).hexdigest()==BRP:
        motor=b.import_brep(CACHE)
    else:
        assert sha256(STEP.read_bytes()).hexdigest()==SRC
        motor=b.import_step(STEP)
    can,terminal=sorted(motor.solids(),key=lambda s:s.volume,reverse=True)
    assert abs(can.volume-112107)<1 and abs(terminal.volume-2516)<1
    return can,terminal

def build(solids):
    assert abs(solids[356].volume-53516.67288)<.01
    assert abs(solids[357].volume-77547.07306)<.01
    can,terminal=kraken()
    add=[]
    def mount(name,p,material='steel',rho=7850.):
        add.append((name,'fixed',material,rho,one(p).translate((0,REAR,0))))
    # New 51 mm cartridge with same M4 pedestal interface. Its exterior is a
    # packaging allowance for a 12:1 unit, not a claim of internal gear fit.
    case=cylinder(23,DECK,FACE)
    for x in (-13.47,13.47):
        for y in (-13.47,13.47):case=case-cylinder(1.65,DECK-1,DECK+9.9,x,y)
    # Independent output turns about Z with the existing D-shaft.
    case=case-cylinder(6.05,DECK-1,478.1)
    blank=cylinder(5.95,DECK+.1,478)
    key=cylinder(3.195,DECK-1,476.3)-b.Solid.make_box(3,10,12,b.Plane(origin=(2.52,-5,DECK-1)))
    mount('Divider upper output socket',blank-key)
    # Shaft, pilot and vendor spline. A small radial assembly allowance on
    # the true spline cross section is only a model, not broach limits.
    case=case-cylinder(7.6,480,FACE+1)-cylinder(9.575,FACE-5.9,FACE+1)
    tooth=can.intersect(b.Plane.XY.offset(20)).faces()[0]
    profile=tooth.outer_wire().translate((0,0,-20)).scale(1.012)
    tool=b.Solid.extrude(b.Face(profile),(0,0,31)).rotate(b.Axis.X,180).translate((0,0,FACE-7))
    sleeve=cylinder(7.5,481,510)-tool
    mount('Divider spline input sleeve',sleeve)
    # Two opposed 1.375 inch bolt-circle taps measured in the X44 STEP.
    # 2 inch underhead, 4.8 mm engagement. Socket heads sit below the
    # pedestal interface. Assemble cartridge to motor before fitting pedestal.
    for sign in (-1,1):
        x=17.4625*sign
        case=case-cylinder(2.55,DECK-1,FACE+1,x)-cylinder(4.13,DECK-1,DECK+5,x)
        z=DECK+5
        fast=cylinder(3.96,z-4.83,z,x)+cylinder(2.413,z,FACE,x)+cylinder(1.985,FACE,z+50.8,x)
        # 5/32 inch hex socket nominal.
        rr=3.96875/3**.5
        loop=b.Wire.make_polygon([(x+rr*cos(i*pi/3),rr*sin(i*pi/3),z-5) for i in range(6)])
        fast=fast-b.Solid.extrude(b.Face(loop),(0,0,2.7))
        mount('Divider X44 10-32 x 2 in SHCS '+('L' if sign>0 else 'R'),fast)
    mount('Divider 12 to 1 reducer packaging allowance',case,'aluminum',1800.)
    rho=.3401942775e9/(can.volume+terminal.volume)
    for desc,s in [('body and shaft',can),('terminal',terminal)]:
        mount('Divider WCP-0941 X44 '+desc,s.rotate(b.Axis.X,180).translate((0,0,FACE)),'Kraken X44',rho)
    return {357,358},add

if __name__=='__main__':
    from types import SimpleNamespace
    rm,parts=build([None]*356+[SimpleNamespace(volume=v) for v in [53516.67288,77547.07306]])
    for name,_,mat,rho,s in parts:print(name,s.volume,s.is_valid,flush=True)
    for i,(name,_,_,_,s) in enumerate(parts):
        for other,_,_,_,q in parts[:i]:
            if q.bounding_box().max.Z<s.bounding_box().min.Z or s.bounding_box().max.Z<q.bounding_box().min.Z:continue
            print(name,other,sum(x.volume for x in (s&q).solids()),flush=True)
