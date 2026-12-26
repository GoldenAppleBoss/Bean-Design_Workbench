"""BioBean offboard service pin and fit check, distances in mm.

Run after build.py. Pass --step to export the removable pin in its engaged
pose. The pin is pit tooling, never part of the match assembly. The M12 x
1.75 shoulder and matching receiver are represented by their major envelopes.
The outer knob turns five times over the last 8.75 mm in the illustration.
"""
from state import items,mesh,state,contact_mesh,mass,props
from functools import lru_cache
import numpy as np
import cadquery as cq
import fcl,sys

X,Z = -45.,336.
# (Axial seat, end, radius), positive Y insertion from the right side.
lands = [(-234.3375,-159.,4.7625),(-246.5875,-234.3375,6.),
         (-254.5875,-246.5875,8.),(-265.5875,-254.5875,14.)]

def tool():
    profile = [cq.Solid.makeCylinder(r,b-a,(X,a,Z),(0,1,0)) for a,b,r in lands]
    pin = profile[0].fuse(*profile[1:]).clean()
    assert pin.isValid() and len(pin.Solids()) == 1
    return pin

@lru_cache(None)
def mesh_shape(k):
    v,f = mesh[k]
    model = fcl.BVHModel()
    model.beginModel(len(f),len(v))
    model.addSubModel(v,f)
    model.endModel()
    return model

def part(j,poses):
    return contact_mesh(fcl,items[j],poses[j],mesh_shape(items[j][3]))

def hit(a,b):
    return fcl.collide(a,b,fcl.CollisionRequest(),fcl.CollisionResult())

def scene(poses):
    for j,row in enumerate(items):
        m = poses[j]
        v = mesh[row[3]][0] @ m[:3,:3].T + m[:3,3]
        yield j,v.min(0),v.max(0)

def sweep(intake):
    poses=state((intake,1,0))
    # Reserve a coaxial 36 mm OD driver until it clears the bumper.
    q=np.array([X-18,-850,Z-18])
    h=np.array([X+18,-159,Z+444])
    fixed=[(items[j][0],part(j,poses),low,high) for j,low,high in scene(poses)
           if (low<h).all() and (high>q).all()]
    rotation=np.array([[1.,0,0],[0,0,1],[0,-1,0]])
    moves=[(dy,0) for dy in range(-380,1)]
    for dy,dz in moves:
        for i,(a,b,r) in enumerate(lands+[(-445.,-254.5875,18.)]):
            # Relieve only the modeled thread contact and the final bearing
            # face. Test the engaging 3/8 in nose at full nominal dimensions.
            if i==1:r-=.05
            if i==2:b-=.01
            center=np.array([X,dy+(a+b)*.5,Z+dz])
            extent=np.array([r,(b-a)*.5,r])
            pin=fcl.CollisionObject(fcl.Cylinder(r,b-a),fcl.Transform(rotation,center))
            for key,obstacle,low,high in fixed:
                if (center+extent>low).all() and (center-extent<high).all():
                    assert not hit(pin,obstacle),(key,i,dy,dz)
    print('Intake',intake,'pitch 33 deg,',len(moves),'axial positions clear, including 36 mm OD driver envelope.')

def motion():
    sleeve,=[j for j,row in enumerate(items) if row[1]=='Pit lock • fixed pin receiver']
    fixed=state((0,0,0))
    plug=part(sleeve,fixed)
    groups=np.array([j for j,row in enumerate(items) if row[6]=='Pitch'])
    reference=state((0,1,0))
    cg=np.average([(reference[j]@np.r_[props[items[j][3]][1],1])[:3] for j in groups],
                  axis=0,weights=[mass(items[j]) for j in groups])
    arm=np.hypot(X+23.74200471,Z-373.84179139)*.001
    torque=abs(cg[0]+23.74200471)*.001*9.80665*sum(mass(items[j]) for j in groups)
    print('Empty launcher estimate %.2f Nm, %.2f mm pin radius, %.1f N static tangential reaction.'%(torque,arm*1e3,torque/arm))
    for angle in np.linspace(0,1,67):
        poses=state((0,angle,0))
        for j in groups:
            m=poses[j]
            v=mesh[items[j][3]][0]@m[:3,:3].T+m[:3,3]
            if (v.max(0)>[-60,-244,312]).all() and (v.min(0)<[-23,-177,352]).all():
                assert not hit(plug,part(j,poses)),(items[j][1],angle)
    print('Receiver clears all Pitch parts at 67 samples, 0 to 33 degrees.')

if __name__=='__main__':
    pin=tool()
    if '--step' in sys.argv:
        cq.exporters.export(pin,'BioBean-service-pin.step')
    motion()
    for intake in (0,1):sweep(intake)
    print('Nominal fit only. Verify thread engagement, structure, access and load on a supported fixture.')
