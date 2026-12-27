"""Paired, individually adjustable RS25 back-side rollers on Onyx's pivot returns.

Generate the native millimetre solids and revision manifest with
    python takeup.py OUTPUT_DIRECTORY
The hinge and bridge centres are fixed, as are the chain lengths and phase.
"""
import json
import math
import sys
from pathlib import Path

import cadquery as cq
import numpy as np

MM=25.4
ROLL=.625
SIDE=.115
GAP=.012
R=.125/math.sin(math.pi/16)
TOWER=np.array([-1.85,15.42])
# Pitch-line projection from the tower towards the bridge on each strand.
LOOPS={'low':(15.25,7.5,12.05,4.20,-1), 'high':(13.25,9.45,12.52,3.70,1)}
# Slot centres run from 0.040 in outboard of neutral to 0.432 in inboard.
def axis(which):
    span,z,y,u,k=LOOPS[which]
    dz=z-TOWER[1]
    t=np.array([(span*span-dz*dz)**.5,dz])/span
    n=k*np.array([-t[1],t[0]])
    c=TOWER+t*u+n*(R+SIDE+ROLL+GAP)
    return c,n

def round_stock(r,a,b):
    return cq.Solid.makeCylinder(r*MM,(b-a)*MM,(0,0,a*MM))

def hex_stock(flat,a,b):
    return cq.Workplane('XY',origin=(0,0,a*MM)).polygon(6,flat*2/math.sqrt(3)*MM).extrude((b-a)*MM).val()

def chamfer_face(s,side,size):
    wp=cq.Workplane(obj=s)
    return wp.faces(side).edges().chamfer(MM*size).val()

def bracket():
    outline=[(-1.35,12.94),(.18,12.94),(.66,11.59),(1.26,11.44),(1.83,12.30),
             (2.56,14.42),(2.60,15.25),(2.05,15.51),(.19,14.92),(-1.35,14.92)]
    relief=[(.48,13.69),(.82,12.92),(1.20,12.75),(1.66,13.23),(1.85,13.98),
            (1.45,14.33),(.51,14.26)]
    def profile(points,r):
        pts=[(x*MM,(z-13.5)*MM) for x,z in points]
        return cq.Workplane('XZ',origin=(0,.0625*MM,0)).polyline(pts).close().extrude(.125*MM).edges('|Y').fillet(r*MM).val()
    body=profile(outline,.09).cut(profile(relief,.115))
    def at(x,z):
        return cq.Workplane('XZ',origin=(x*MM,MM,(z-13.5)*MM))
    for x in (-1.11,.11):
        for z in (13.18,14.68):
            body=body.cut(at(x,z).circle(.065*MM).extrude(2*MM).val())
    body=body.cut(at(-.5,13.93).slot2D(1.43*MM,.63*MM,90).extrude(2*MM).val())
    for which in LOOPS:
        c,n=axis(which)
        q=c-n*.196
        angle=math.degrees(math.atan2(n[1],n[0]))
        body=body.cut(at(*q).slot2D((.472+.261)*MM,.261*MM,angle).extrude(2*MM).val())
    return body

def make(out):
    out.mkdir(exist_ok=True,parents=True)
    shapes={}
    rows=[]
    total=0
    def part(k,name,shape,description,mat,color,rho,at,rot,review):
        nonlocal total
        f=out/(name+'.step')
        if name not in shapes:
            a,=shape.Solids()
            assert a.isValid() and a.Volume()>0
            cq.exporters.export(a,str(f))
            b,=cq.importers.importStep(str(f)).solids().vals()
            assert b.isValid() and abs(a.Volume()-b.Volume())<.0001
            shapes[name]=b
        total+=shapes[name].Volume()*rho*1e-9/.45359237
        rows.append(dict(id=k,description=description,material=mat,color=color,link='Frame',subsystem='A08',
                         density=rho,file=f.name,pos=at,rot=rot,review=review))
    alu=('7075-T651','#BCC5CE',2810)
    steel=('Alloy steel','#45505B',7850)
    nylon=('Acetal homopolymer','#BEC9D2',1410)
    panel=bracket()
    # Retain the .125 rivet family, hole pattern and bulb envelope. New stack
    # = .072 web + .0625 backer + .125 take-up plate. Installed envelope.
    rivet=round_stock(.0625,-.2595,0).fuse(round_stock(.131,0,.022))
    rivet=rivet.fuse(cq.Solid.makeCone(.131*MM,.095*MM,.014*MM,(0,0,.022*MM)))
    rivet=rivet.fuse(round_stock(.096,-.3175,-.2595))
    roller=round_stock(ROLL,-.195,.195).cut(round_stock(.1895,-.3,.3))
    for face in ('>Z','<Z'):
        roller=chamfer_face(roller,face,.011)
    washer=round_stock(.300,.204,.253).cut(round_stock(.130,.1,.30))
    nut=round_stock(.296,-.042,0).fuse(hex_stock(.4375,-.230,-.042)).cut(round_stock(.125,-.3,.1))
    for sign,side,keys in [(-1,'R',[1539,1540,1547,1548]),(1,'L',[1723,1724,1731,1732])]:
        rot=[-sign*math.pi/2,0,0]
        key='V29-TAKE-'+side+'-'
        part(key+'BASE','take-base',panel,'Paired pivot chain take-up carrier',*alu,
             [0,sign*11.6625,13.5],[0,0,0],
             'Custom 1/8 plate on four tower ties. Independent .261 x .733 slots normal to the chain spans. Deburr, protect contact faces and mark settings.')
        for num,(x,z) in zip(keys,[(-1.11,13.18),(-1.11,14.68),(.11,13.18),(.11,14.68)]):
            part('S'+str(num),'take-rivet',rivet,'1/8 structural blind rivet, .2595 in installed grip',
                 'High strength steel rivet','#BAC4CC',7850,[x,sign*11.725,z],rot,
                 'Installed envelope for a closed, retained mandrel. Match tower hole, .2595 in grip, head and upset clearance. Qualify shear, pull-through and access before installation.')
        for which,(span,z,y,u,k) in LOOPS.items():
            c,n=axis(which)
            x,h=c
            prefix=key+which.upper()+'-'
            def locate(w):
                return [x,sign*w,h]
            # Bolt through bored compression standoff and clamped end washer.
            # The roller floats on the shoulder. Do not squeeze the polymer.
            bush=round_stock(.1875,11.725-y,.204).fuse(round_stock(.296,11.725-y,-.204))
            bush=bush.cut(round_stock(.129,-1,.3))
            part(prefix+'PIN','take-'+which+'-sleeve',bush,which.title()+' pivot roller, stepped dead axle',
                 'Ground alloy steel','#84929D',7850,locate(y),rot,
                 'Custom ground 3/8 shoulder with through bore. Clamp the sleeve against the carrier. Check finish, face runout and free rotation.')
            part(prefix+'ROLL','take-roller',roller,'RS25 free-running back-side roller',*nylon,locate(y),rot,
                 'Custom turned 1.250 OD x .390 wide x .379 ID. Nominal .012 in running gap at pitch-perfect centre distance. Adjust only against measured slack. Verify wear, heat and running clearance.')
            part(prefix+'CAP','take-washer',washer,'Hardened roller thrust washer',*steel,locate(y),rot,
                 'Ground .600 OD x .260 bore x .049 thick. Seat on the steel shoulder and retain axial float.')
            length=1 if which=='low' else 1.5
            cap=round_stock(.125,-length,0).fuse(round_stock(.1875,0,.250))
            cap=chamfer_face(cap,'>Z',.014).cut(hex_stock(.1875,.126,.260))
            part(prefix+'BOLT','take-'+which+'-bolt',cap,f'1/4-28 x {length:g} socket screw',*steel,
                 locate(y+.253),rot,'Alloy steel socket cap screw, 3/16 hex. Full major diameter thread envelope. Check clamp load and witness mark after adjustment.')
            part(prefix+'NUT','take-nut',nut,'1/4-28 all-metal flanged locknut',*steel,locate(11.6),rot,
                 '7/16 AF locking flange nut, major diameter thread envelope. Counterhold from the open inboard side. Check prevailing torque and shank projection.')
    (out/'manifest.json').write_text(json.dumps(rows,indent=2)+'\n',encoding='utf8')
    print('Native solids',len(shapes),'installed rows',len(rows),'mass including replacement rivets',total)
if __name__=='__main__':
    make(Path(sys.argv[1]))
