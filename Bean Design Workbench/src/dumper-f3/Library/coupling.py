"""Dumper F3 arm torque path. OCP inputs use original WCP STEP exports.
Run in the STEP folder alongside pulleys_stock.json and P24.step.
All local dimensions are in inches, Y is transverse on the left.
"""
from transfer import *
from pulleys import cheek
from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse
from OCP.BRepBuilderAPI import BRepBuilderAPI_Transform
from OCP.gp import gp_Trsf
from math import atan2

def cy(x,z,r,y0=-1,y1=1):
    return BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,y0,z),gp_Dir(0,1,0)),r*U,(y1-y0)*U).Shape()

def cz(x,y,r,z0=-1,z1=1):
    return BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,y,z0),gp_Dir(0,0,1)),r*U,(z1-z0)*U).Shape()

def move(s,x=0,y=0,z=0):
    t=gp_Trsf()
    t.SetTranslation(gp_Vec(x*U,y*U,z*U))
    return BRepBuilderAPI_Transform(s,t,True).Shape()

def fuse(a,b):
    op=BRepAlgoAPI_Fuse(a,b)
    op.SimplifyResult()
    return op.Shape()

def circle(r,n,phase=0):
    for j in range(n):
        a=phase+2*pi*j/n
        yield r*cos(a),r*sin(a)
phase=atan2(1.63,12-8.770965)+pi/18

def profiles():
    # Carry the proven outside profile and the nose bore into fresh stock.
    # Restore the material inside the former 24T recess before machining.
    x,z=12-17.55,9-8.345
    arm=common(stock('1317'),fuse(cheek(),cy(x,z,.856,-.125,.125)))
    arm=subtract(arm,cy(x,z,.4385))
    arm=subtract(arm,cy(x,z,.555,-.14,-.0665))
    arm=subtract(arm,cy(x,z,.484,-.14,.0042))
    for u,v in circle(.516,9,phase):
        arm=subtract(arm,cy(x+u,z+v,.0575))
    for X,Z in [(14,9.675),(17.17,8.87),(21.2,7.675),(23.31,5.2)]:
        u,v=X-17.55,Z-8.345
        arm=subtract(arm,cy(u,v,.098))
        arm=subtract(arm,cy(u,v,.175,-.14,-.057))
    u,v=22.51938336-17.55,6.05-8.345
    arm=subtract(arm,cy(u,v,.5005))
    arm=subtract(arm,cy(u,v,.56,-.04,.14))
    put('cheek',arm,step=.105)
    poly=[(8.63,6.17),(12.98,6.17),(12.98,9.62),(12.56,10.12),(11.32,10.12),(10.25,9.4),(9.25,8.08),(8.25,7.99),(8.10,7.70),(8.10,7.01),(8.63,6.44)]
    holes=[(12,9,1.0015),(9.17,6.48,.258),(12.60,6.48,.258),(10.02,9.06,.646),(8.770965,7.37,.8765)]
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

def driven():
    # The 2057 faces inboard, registering in the cheek. Provide tap runout
    # into the flange counterbore, keeping the screw tips clear of the race.
    gear=common(subtract(stock('0559'),cz(0,0,.402)),box(-1,-1,-.05,1,1,.05))
    print('sprocket web',bounds(gear))
    web=abs(bounds(gear)[2])
    thick=.156-web
    collar=common(stock('1315'),cy(0,0,.594,-thick/2,thick/2))
    collar=subtract(collar,cy(0,0,.4385))
    for u,v in circle(.516,9,phase):
        collar=subtract(collar,cy(u,v,.061))
    for u,v in circle(.516,9):
        gear=subtract(gear,cz(u,v,.0625))
    put('gear',gear,'Z',step=.18)
    put('flange',collar,step=.115)
    screw=common(stock('2355'),cz(0,0,.075,-.372,.005))
    put('socket',screw,'Z',off=(0,-.186,0),step=.52)
    # The WCP-2057 and 2058 display meshes are shared with the conveyor
    # and nose bearing. The grounded unit faces inward into the motor seat.
    put('noseAxle',tap(1.355),'X',step=.15,turn=pi/6)
    length=2*(13.306+.075)
    jack=subtract(tap(length),BRepPrimAPI_MakeCylinder(gp_Ax2(point(-length/2-.01,0,0),gp_Dir(1,0,0)),.096*U,.4*U).Shape())
    put('jack',jack,'X',step=.145)
    # Reduce the jackshaft spacers to .640 OD for the 12T chain leaves.
    turned=BRepPrimAPI_MakeCylinder(gp_Ax2(point(-.2,0,0),gp_Dir(1,0,0)),.320*U,.4*U).Shape()
    put('jackSeat',common(trim('1142',.2685),turned),'X',step=.18)
    for name,length in [('rootSeat',.2201),('noseSeat',.4205)]:
        put(name,trim('1142',length),'X',step=.18)

def carrier():
    # Reuse the complete electronics plate pattern. Running this script
    # also regenerates electronics_plates.json in the STEP working folder.
    import electronics_plates as pan
    feet=(-5.6,-4.6,4.6,5.6)
    shoulder=(1.47,2.75,4.03)
    hx=7.535
    pan.make('belly',1315,15.7,26,.120,.13,pan.pan+[pan.drill(hx,y,.201) for y in feet])
    cache['belly']=pan.data['belly']
    x,z=8.97,7.37-np.sqrt((37.5/25.4)**2-(8.97-8.770965)**2)
    top=z-1-.1875
    post=sheet('1317',[(-5.87,1.16),(5.87,1.16),(5.87,1.85),(4.25,top),(1.25,top),(-5.87,1.85)])
    for y in feet: post=subtract(post,cz(y,0,.096,1,1.46))
    for y in shoulder: post=subtract(post,cz(y,0,.096,top-.26,top+.02))
    def remove(pts):
        w=BRepBuilderAPI_MakePolygon()
        for y,z in pts:w.Add(point(y,-1,z))
        w.Close()
        return BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(w.Wire()).Face(),gp_Vec(0,2*U,0)).Shape()
    post=subtract(post,remove([(-4.28,1.66),(-.09,1.66),(1.01,3.99),(-4.28,1.84)]))
    post=subtract(post,remove([(.39,1.66),(2.5,1.66),(2.5,4.2),(1.6,4.2)]))
    post=subtract(post,remove([(3.,1.66),(4.99,1.66),(3.63,4.2),(3.,4.2)]))
    put('web',post,'wall',off=(0,0,(top+1.16)/2),step=.18)
    plate=sheet('1316',[(7.30,-1.25),(10.22,-1.25),(10.22,-4.25),(7.30,-4.25)],
       [(u,-v,.201) for v in (1.75,3.75) for u in (8.47,9.47)]+[(hx,-v,.201) for v in shoulder])
    put('deck',plate,'mount',off=(8.76,2.75,0),step=.2)
    face=sheet('1316',[(-1.25,-1),(1.25,-1),(1.25,.74),(.36,2.07),(-.77,2.07),(-1.25,.74)],
        [(0,0,1.1),(-1,0,.201),(1,0,.201),(8.770965-x,7.37-z,.8765)])
    put('face',face,off=(0,0,.535),step=.18)
    put('driver',tap(6.00625-3.752),'X',step=.18)
    for name,length in [('idlerSeat',.1825),('driverSeat',.4425),('driverEnd',.19875)]:
        put(name,trim('1142',length),'X',step=.18)
    clampScrew,clamp=it(stock('0799'),TopAbs_SOLID)
    # Display both male and female threads using their major diameters.
    clamp=subtract(clamp,cy(.376926,0,.057))
    put('clamp',clamp,'Z',step=.26)
    put('clampScrew',clampScrew,'Z',step=.5)

def pulley():
    # Face the toothed barrel and relocate the two guide flanges equally.
    # A recessed outer pilot accepts the original 5/8 in washer and screw.
    blank=read('P24.step')
    left=move(common(blank,box(-1,-1,-.255,1,1,-.094)),z=.094)
    right=move(common(blank,box(-1,-1,.094,1,1,.255)),z=-.094)
    p=fuse(left,right)
    p=subtract(p,subtract(cz(0,0,.9,-.120,.120),cz(0,0,.753)))
    p=subtract(p,cz(0,0,.329,.046,.6))
    put('pulley',p,'Z',step=.22,turn=pi/6)

if __name__=='__main__':
    profiles()
    driven()
    pulley()
    carrier()
    Path('coupling.json').write_text(json.dumps(cache,separators=(',',':')))
