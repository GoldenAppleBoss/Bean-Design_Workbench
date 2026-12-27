from rails import *

a0=-.16021326679624617
da=.024749218953-a0
center=(-8.292448947110605,0,15.689991113640513)
armR=1.285
phi=math.radians(240)
def at(a):
    return center[0]+armR*math.cos(a),center[2]+armR*math.sin(a)
def rot(s,r):return s.rotate(xyz(*center),xyz(center[0],-1,center[2]),math.degrees(r))
def inlet(q):
    body=cyl(9.460,0,.315,7.730,8.36)
    q=q.fuse(body).clean()
    q=q.cut(cyl(9.460,0,seat,7.72,8.39)).clean()
    return socket(q,8.36)
def portal(q):
    x,z=at(phi)
    boss=cyl(x,z,.341,6.585,7.352)
    # Reinforce the lower corner of the boss where it ties into the web.
    # Flat upper link on the inside extended under the bearing.
    q=q.fuse(boss).clean().cut(cyl(x,z,seat,6.56,7.60)).clean()
    # blind transverse dog seat in the existing T shoe
    # Clear the upper outboard corner of the jaw from the neighboring fixed guide.
    jaw=frame(q).cut(box(-10,-8.09,8.343,8.55,-.900,-.780))
    return back(jaw.cut(cyl(-8.99,0,rod+.002,7.58,7.75)).clean())
def ear(q):
    x,z=at(phi-da)
    # Rotate a broad key tab into the stowed arm coordinates
    X,Z=at(phi)
    a=cyl(X,Z,.330,6.00,6.570)
    a=a.fuse(cyl(center[0]+.774*(X-center[0]),center[2]+.774*(Z-center[2]),.282,6.00,6.570)).clean()
    s=q.fuse(rot(a,-da)).clean().cut(cyl(x,z,rod+.002,6.417,6.58)).clean()
    return s
def cp(q,s):return q if s>0 else q.mirror('XZ')
def checkstep(key,q):
    print(key,bb(q),len(q.Solids()),len(q.Shells()),q.isValid(),flush=True)
    assert len(q.Solids())==1 and q.isValid(),key
    cq.exporters.export(q,key+'-world.step')
if __name__=='__main__':
    q=inlet(way('S0992'))
    print('S0992 shell',len(q.Shells()))
    x,z=at(phi)
    for side,inner,carrier,arm in [(1,'S0992','S1061','S1200'),(-1,'S0757','S0826','S1137')]:
        checkstep(inner,back(cp(q,side)))
        shoe=portal(cp(native(carrier),side))
        checkstep(carrier,cp(shoe,side))
        a=ear(cp(native(arm),side))
        checkstep(arm,cp(a,side))
        print('nominal inset',side, q.distance(frame(shoe).translate(xyz(18.45,0,0)))/25.4)
        for angle in (0,da,.5,.85,1.25):
            aa=rot(a,angle)
            print('arm',angle,shoe.distance(aa)/25.4,shoe.intersect(aa).Volume()/25.4**3,flush=True)
        probe=cyl(x,z,.140,6.466,6.82)
        print('arm engaged clearance',rot(a,da).distance(probe)/25.4)
        probe=cyl(9.46,0,.14,7.611,7.976)
        print('shoe engaged clearance',frame(shoe).translate(xyz(18.45,0,0)).distance(probe)/25.4)
