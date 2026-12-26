"""Regenerate in a folder with WCP-1315, 1317 and 0230 STEP files.
Dimensions in inches. The local sheet normal points toward the outside.
"""
from transfer import *
from math import pi,cos,sin,hypot
from OCP.STEPControl import STEPControl_Writer,STEPControl_AsIs
from OCP.IFSelect import IFSelect_RetDone
from OCP.gp import gp_Trsf,gp_Ax2
from OCP.BRepBuilderAPI import BRepBuilderAPI_Transform

centers=[(14,9.675),(17.17,8.87),(21.20,7.675),(23.31,5.20)]
ax,az=17.25,7.525
L=277.5/25.4
def local(x,z):return (x-ax,z-az)
def hull(circles):
    # Tangent cuts around sampled radii, no sharp extensions beyond the bumper.
    points=sorted((x+r*cos(i*pi/48)-ax,z+r*sin(i*pi/48)-az)
        for x,z,r in circles for i in range(96))
    def run(seq):
        w=[]
        for x,z in seq:
            while len(w)>1:
                a,b=w[-2];u,v=w[-1]
                if (u-a)*(z-b)>(v-b)*(x-a)+1e-8:break
                w.pop()
            w.append((x,z))
        return w[:-1]
    return run(points)+run(reversed(points))
def pocket(outline,start):
    wire=BRepBuilderAPI_MakePolygon()
    for x,z in outline:wire.Add(point(x,start,z))
    wire.Close()
    return BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(wire.Wire()).Face(),gp_Vec(0,U,0)).Shape()
def shoe():
    # Local s along the belt and t normal to it. The two post holes capture
    # the return around the nose, with no fasteners inside the running span.
    nose=22.51938336
    c,s=(nose-12)*25.4/277.5,-2.95*25.4/277.5
    def st(x,z):return c*(x-nose)+s*(z-6.05),-s*(x-nose)+c*(z-6.05)
    def arc(a,b,r,f,t,n):
        return [(a+r*cos(k*pi/180),b+r*sin(k*pi/180)) for k in np.linspace(f,t,n+1)]
    a,b=st(*centers[2]);u,v=st(*centers[3])
    theta=np.arctan2(v,u)*180/pi
    path=arc(a,b,.261,270,90,31)
    path+=arc(0,0,1.194,90,0,40)
    path+=arc(u,v,.256,0,theta-180,42)
    path+=arc(0,0,.906,theta+3,90,55)
    outer=[local(nose+x*c-z*s,6.05+x*s+z*c) for x,z in path]
    part=sheet('1317',outer,[(*local(x,z),.413) for x,z in centers[2:]])
    return common(part,box(-10,-.1175,-10,10,.1175,10))
def save(name,part):
    # Export the machined parts with the STEP B-rep, before tessellation.
    out=STEPControl_Writer()
    assert out.Transfer(part,STEPControl_AsIs)==IFSelect_RetDone
    assert out.Write(name+'.step')==IFSelect_RetDone
    path=Path(name+'.step')
    path.write_text('\n'.join(line.rstrip() for line in path.read_text().splitlines())+'\n')
def build():
    offset=.705
    contour=hull([(12,9,1.025),(22.51938336,6.05,1.055)]+[(x,z,.295 if i<3 else .232) for i,(x,z) in enumerate(centers)])
    holes=[(*local(x,z),.196) for x,z in centers]
    plate=sheet('1315',contour,holes)
    for x,z,d in holes:
        tool=BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,-.0055,z),gp_Dir(0,1,0)),.175*U,U).Shape()
        plate=subtract(plate,tool)
    # Three 0.045 in face pockets retain an unbroken floor and full-depth ribs.
    for a,b in ((1.32,3.32),(4.5,6.3),(7.52,9.6)):
        c=hull([(12+10.51938336*t/L,9-2.95*t/L,.514) for t in (a,b)])
        plate=subtract(plate,pocket(c,.0175))
    put('cover',plate,step=.14)
    nose=shoe()
    put('shoe',nose,step=.17)
    # WCP-0230. Dress the ends, chase #10-32 after sawing. Nominal thread envelope.
    q=trim('0230',offset)
    q=subtract(q,BRepPrimAPI_MakeCylinder(gp_Ax2(point(-1,0,0),gp_Dir(1,0,0)),.0985*U,2*U).Shape())
    put('post',q,'X',step=.19)
    mirror=gp_Trsf()
    mirror.SetMirror(gp_Ax2(point(0,0,0),gp_Dir(0,1,0)))
    save('intake-guard-left',plate)
    save('intake-guard-right',BRepBuilderAPI_Transform(plate,mirror,True).Shape())
    save('nose-lamination',nose)
    cache['holes']=centers
    # Use the actual contour for this 2-D cutting reference. Drill sizes are
    # diameters, using an inside datum at the deployed root bearing.
    cache['outline']=[[round(x+ax-12,6),round(z+az-9,6)] for x,z in contour]
    Path('armor.json').write_text(json.dumps(cache,separators=(',',':')))
if __name__=='__main__':build()
