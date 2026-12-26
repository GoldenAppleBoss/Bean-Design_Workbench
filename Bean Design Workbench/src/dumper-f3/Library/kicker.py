"""Rebuild F3 kicker machining meshes using OCP in mm. Working dimensions are inches.
Run from this directory with python -B kicker.py path-to-STEP-library.
The STEP directory can have subfolders. See kicker_sources.json for source hashes.
"""
import sys
from pathlib import Path
import transfer
from transfer import *
from coupling import cy, circle, phase, fuse
from math import atan2,acos,hypot
root=Path(sys.argv[1])
files={p.name:p for p in root.rglob('*.step')}
@lru_cache(None)
def blank(sku):
    return read(str(files['WCP-'+sku+'.step']))
transfer.stock=blank
P=(22.5193833574,6.05)
L=(17.57,3.25)
Q=(17.57,3.25+34*2.5/25.4)
pitch=46*2.5/25.4
dist=hypot(P[0]-Q[0],P[1]-Q[1])
theta=atan2(Q[1]-P[1],Q[0]-P[0])-acos((1.7**2+dist**2-pitch**2)/(2*1.7*dist))
J=(P[0]+1.7*cos(theta),P[1]+1.7*sin(theta))
H=(J[0]-sqrt((55*2.5/25.4)**2-(7.28-J[1])**2),7.28)

def cheek():
    # Original upper datum and pivot. Replace the lower profile in the same blank.
    shape=[(22.4,11.47),(23.41,10.13),(24.02,9.39),(24.08,8.18),(23.93,5.37),(23.23,4.83),
           (21.45,5.84),(21.15,6.35),(20.44,6.4),(18.42,6.48),(17.95,6.051),(17.27,6.051),(16.818,6.598),
           (15.87,6.65),(13.44,7.75),(11.46,8.04),(11.02,8.73),(11.12,9.58),(11.71,10.08),
           (13.5,9.99),(15.7,9.98),(19.43,11.68),(20.22,11.86)]
    local=lambda x,z:(x-17.55,z-8.345)
    s=sheet('1317',[local(*u) for u in shape])
    def drill(x,z,r,a=-1,b=1):
        nonlocal s
        s=subtract(s,cy(*local(x,z),r,a,b))
    drill(12,9,.4385);drill(12,9,.555,-.14,-.0665);drill(12,9,.484,-.14,.0042)
    for u,v in circle(.516,9,phase):drill(12+u,9+v,.0575)
    for x,z in [(14,9.675),(17.17,8.87),(21.2,7.675),(23.31,5.2)]:
        drill(x,z,.098);drill(x,z,.175,-.14,-.057)
    for x,z in [(23.65,7.79),(23.65,8.89),(22.97,9.84),(22.32,10.86)]:drill(x,z,.127)
    drill(*P,.5005);drill(*P,.56,-.04,.14)
    for x,z in (J,H):
        drill(x,z,.4385)
    drill(*Q,.4385)
    for x in [-.82,.74]:drill(J[0]+x,J[1]+.985,.1005)
    for cut in [[(17.76,8.12),(20.14,7.55),(19.58,10.66),(19.29,10.51),(17.68,9.60)],
                [(15.21,8.14),(16.20,9.30),(15.4,9.28),(13.65,9.34),(13.75,8.48)]]:
        path=BRepBuilderAPI_MakePolygon()
        for x,z in cut:
            u,v=local(x,z);path.Add(point(u,-1,v))
        path.Close()
        s=subtract(s,BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(path.Wire()).Face(),gp_Vec(0,2*U,0)).Shape())
    put('cheek',s,step=.09)
    outline=[(-1.08,1.23),(-.61,-.23),(-.30,-.564),(.31,-.564),(.543,-.28),
             (1.015,.905),(.94,1.23)]
    s=sheet('1317',outline,[(0,0,.877),(-.82,.985,.201),(.74,.985,.201)])
    put('bridge',subtract(s,cy(0,0,.484,-.14,-.0875)),step=.10)
    toe=[(16.971,3.05),(17.25,2.67),(17.88,2.67),(18.18,3.015),(18.18,6.72),
          (18.674,8.081),(18.50,8.42),(18.215,8.365),(16.971,6.755)]
    s=sheet('1316',[(x-Q[0],z-Q[1]) for x,z in toe],[(0,0,.877),(0,L[1]-Q[1],.877),(18.422211725197315-Q[0],8.181933017377496-Q[1],.196)])
    s=common(s,box(-2,-.08625,-5,2,.09375,2.4))
    s=subtract(s,cy(0,0,.484,.092,.15))
    for z in (4.15,5.22):
        a,b=17.172-Q[0],z-Q[1]-.01
        s=subtract(s,box(a,-.14,b,a+.137,.045,b+.47))
    put('toe',s,off=(0,.00375,0),step=.105)
    s=trim('0230',1.175)
    s=subtract(s,BRepPrimAPI_MakeCylinder(gp_Ax2(point(-1,0,0),gp_Dir(1,0,0)),.0985*U,2*U).Shape())
    put('post',s,'X',step=.20)

def shafts():
    for key,n,angle in [('nose',1.655,pi/6),('end',1.64,0),('jack',1.595,0),('ground',2.5575,0),('hinge',2.05615,0),('idle',.5624,0)]:
        s=tap(n)
        if key in ('jack','hinge','idle'):
            s=subtract(s,BRepPrimAPI_MakeCylinder(gp_Ax2(point(-n/2-.01,0,0),gp_Dir(1,0,0)),.096*U,.4*U).Shape())
        put(key,s,'X',step=.14,turn=angle)
    for key,l in [('inside',.17505),('middle',.04125),('outer',.0038),('long',.85755),('short',.29505),('heel',.36875),('groundFree',1.77505),('groundLive',1.21255)]:
        cut=BRepPrimAPI_MakeCylinder(gp_Ax2(point(-1,0,0),gp_Dir(1,0,0)),.322*U,2*U).Shape()
        put(key,common(trim('1142',l),cut),'X',step=.095)
    for key,f,x,l in [('tube','Bank243.step',-12.15,23.5625),('lowTube','Bank243.step',-12.15,22.4375),('noseTube','Round26.step',-13,24.77)]:
        s=common(read(str(files[f])),box(-1,-1,x-l/2,1,1,x+l/2))
        if key=='noseTube':
            for side in [-1,1]:
                start=x+l/2-.397 if side==1 else x-l/2-.01
                s=subtract(s,BRepPrimAPI_MakeCylinder(gp_Ax2(point(0,0,start),gp_Dir(0,0,1)),.563*U,.42*U).Shape())
        put(key,s,'Z',off=(0,x,0),step=.140)
    s,fn=liner('1263',22.40)
    put('lowSkin',s,'X',step=.15,form=fn)
    s,fn=liner('1263',23.50)
    put('skin',s,'X',step=.15,form=fn)
def anchor():
    # #10-32 grip screws. Retain the shaft undercut and a real .040 × .024
    # straight drive slot. The .250 OD bearing sleeve carries the eye.
    for name,grip in [('fixedPin',.781),('movingPin',.291)]:
        pin=fuse(cy(0,0,.0945,-grip,0),cy(0,0,.1695,0,.044))
        pin=subtract(pin,box(-.2,.020,-.020,.2,.06,.020))
        put(name,pin,off=(0,(.044-grip)/2,0),step=.11)
    poly=[(8.63,6.17),(12.98,6.17),(12.98,9.62),(12.56,10.12),(11.32,10.12),(10.25,9.4),(9.25,8.08),(8.25,7.99),(8.10,7.70),(8.10,7.01),(8.63,6.44)]
    holes=[(12,9,1.0015),(9.17,6.48,.258),(12.60,6.48,.258),(10.02,9.06,.646),(8.770965,7.37,.8765),(12.64,7.64988,.195)]
    t=sheet('1317',[(x-10.805,z-8.145) for x,z in poly],[(x-10.805,z-8.145,d) for x,z,d in holes])
    w=BRepBuilderAPI_MakePolygon()
    for x,z in [(10.26,7.01),(12.31,7.01),(12.31,7.56),(11.27,7.56)]:w.Add(point(x-10.805,-1,z-8.145))
    w.Close()
    t=subtract(t,BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(w.Wire()).Face(),gp_Vec(0,2*U,0)).Shape())
    t=common(t,box(-4,-.115,-4,4,.125,4))
    t=subtract(t,cy(1.195,.855,.5515,-1,-.0375))
    for X,Z in [(11.133974596,9.5),(11.133974596,8.5),(12.5,8.133974596)]:
        x,z=X-10.805,Z-8.145
        t=subtract(t,cy(x,z,.1005))
        t=subtract(t,cy(x,z,.190,.010,1))
    put('tower',t,off=(0,.005,0),step=.105)

if __name__=='__main__':
    cheek();shafts();anchor()
    cache['layout']=[P,J,L,H,Q]
    Path('kicker.json').write_text(json.dumps(cache,separators=(',',':')))
