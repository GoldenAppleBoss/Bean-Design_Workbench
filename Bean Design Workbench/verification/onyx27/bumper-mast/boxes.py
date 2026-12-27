"""Elevator rail caps, in inches in the local rail coordinate system.
Run after generating the four rail seats with the locking hardware generator.
The only CAD input to this pass is the bored rail geometry in mm, at home.
"""
from pathlib import Path
import math, argparse, json
import cadquery as cq
O=(5.085,0,16.86525)
ANGLE=math.atan(.65)
def xyz(*v):
    return tuple(q*25.4 for q in v)
def box(a,b,c,d,e,f):
    return cq.Solid.makeBox(*xyz(b-a,d-c,f-e),xyz(a,c,e))
def hole(u,y1,y2,n,r):
    return cq.Solid.makeCylinder(r*25.4,25.4*(y2-y1),xyz(u,y1,n),(0,1,0))
def beam(a,b,y1,y2,n1,n2,t=.046):
    return box(a,b,y1,y2,n1,n2).cut(box(a-.1,b+.1,y1+t,y2-t,n1+t,n2-t))
def guide(q,frame):
    # Extend the outer guide ends past the pulley center. T ribs retain the
    # existing fit. The returns wrap the redirect flange without touching it.
    end=13.19
    out=1 if frame else -1
    def prism(a,b,c,d,e,f):
        return box(*sorted((a*out,b*out)),c,d,e,f)
    def channel(edges):
        wire=cq.Wire.makePolygon([cq.Vector(*xyz(out*12.835,9.44+y,.705+n)) for y,n in edges],close=True)
        return cq.Solid.extrudeLinear(wire,[],cq.Vector(*xyz((end-12.835)*out,0,0)))
    if frame:
        edges=[(.002,-.180),(.002,-.065),(.069,-.065),(.069,-.091),(.14,-.091),(.14,-.180)]
        g=channel(edges).fuse(channel([(y,-z) for y,z in edges]))
        y1,y2=9.580,9.614
        lid=prism(11.28,end,y1,10.445,1.235,1.318)
        center=prism(12.075,end,9.538,9.614,-.523,.523)
        center=center.cut(hole(12.596,9.59,9.65,0,.211))
    else:
        edges=[(0,-.061),(.071,-.061),(.071,-.089),(.138,-.089),(.138,.089),(.071,.089),(.071,.061),(0,.061)]
        g=channel(edges)
        y1,y2=9.406,9.44
        lid=prism(11.28,end,8.575,y2,1.235,1.318)
        center=prism(12.75,end,9.406,9.573,-.521,.521)
        center=center.cut(hole(-12.596,9.39,9.535,0,.531))
    web=prism(11.305,end,y1,y2,.516,1.318)
    if not frame:web=web.cut(hole(-12.596,9.39,9.535,0,.531))
    g=g.fuse(web,lid)
    return q.fuse(g,g.mirror("XY"),center).clean()
def seat(s,y,frame):
    # Two full-length webs straddle the timing belt and double as follower ears.
    x1,x2=-11.30,11.30
    top=2.015
    q=box(x1,x2,-.463,.463,.885,top).cut(box(x1-.1,x2+.1,-.407,.407,.84,top+.1))
    for x in (-9.8777,9.88230):
        q=q.cut(box(x-.405,x+.405,-.431,.431,1.164,1.973))
        q=q.cut(hole(x,-.6,.6,1.57887,.141))
    if frame:
        # The fixed-stage gear and cable route past the forward end of this section.
        q=q.cut(box(-11.5,-3.60,-.61,.61,1.8,2.5))
        q=q.fuse(box(-9.42,-3.60,-.463,.463,1.754,1.800))
        q=q.fuse(beam(-3.60,11.30,-.463,2.41,top,2.455))
        q=q.fuse(beam(2.40,11.30,-.463,.463,2.455,4.30))
        q=q.fuse(box(-3.60,11.30,.40,.46,top,2.455))
        # Split unsupported skin spans inside both chambers. These internal
        # webs follow the open extrusion ends and do not alter any interface.
        q=q.fuse(box(-3.60,11.30,1.389,1.435,top,2.455))
        q=q.fuse(box(2.40,11.30,-.463,.463,3.3545,3.4005))
    else:
        # The rear recess clears the stationary cross-shaft in the packed pose.
        q=q.fuse(box(-11.30,11.30,-.463,.463,top,2.064))
        q=q.fuse(beam(-10.26,11.30,-1.032,.27,2.064,4.625))
        q=q.fuse(box(-10.26,11.30,-1.032,.27,3.3215,3.3675))
    q=q.clean()
    if y<0:q=q.mirror("XZ")
    q=q.translate(xyz(0,y,0))
    base=s.fuse(q).clean()
    base=(guide(base,frame) if y>0 else guide(base.mirror("XZ"),frame).mirror("XZ"))
    assert len(base.Solids())==1 and base.isValid()
    return base
def build(folder,out):
    manifest=[]
    for k,y in [('S0850',10.05),('S0615',-10.05),('S0921',8.97),('S0686',-8.97)]:
        fixed=abs(y)>9
        s=cq.importers.importStep(str(folder/(k+'-world.step'))).val()
        s=s.translate(xyz(*[-a for a in O])).rotate((0,0,0),(0,1,0),math.degrees(ANGLE))
        rail=seat(s,y,fixed).translate(xyz(0,-y,0))
        print(k,'raised mass, kg',(rail.Volume()-s.Volume())*2810e-9,flush=True)
        name=k+'-rail.step'
        cq.exporters.export(rail,str(out/name))
        manifest.append(dict(id=k,file=name,description='Captured lift rail with integral ribbed '+('outboard twin box' if fixed else 'upper torque box')+' and follower seats',material='7075-T6',link='Frame' if fixed else 'Mast1',pos=[O[0],y,O[2]],rot=[0,-ANGLE,0],subsystem='A05',review='Machine from one piece. Keep guide faces parallel, verify lock seating, window the upper follower seats and gauge belt travel. Verify free motion of extended guide shoulders over pulley flanges.'))
    r=['S0640','S0875','S0711','S0946']+['H%04d'%t for i in [142,146,150,154,166,170,174,178] for t in [i,i+1]]
    manifest.extend(dict(id=k,remove=True) for k in r)
    (out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('rail_seats',type=Path)
    p.add_argument('out',nargs='?',type=Path,default=Path('.'))
    a=p.parse_args()
    a.out.mkdir(exist_ok=True,parents=True)
    build(a.rail_seats,a.out)
