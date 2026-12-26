"""F3 conveyor, feeder and guards. Run in Library/ with the WCP files from
transfer_sources.json and Bank243.step. Dimensions in inches. OCP uses mm.
"""
from rollers import *
from functools import lru_cache
from OCP.BRepPrimAPI import BRepPrimAPI_MakeBox
from OCP.BRepAlgoAPI import BRepAlgoAPI_Common
from OCP.TopAbs import TopAbs_SHELL

@lru_cache(None)
def stock(sku):
    return read('WCP-'+sku+'.step')

def box(x,y,z,X,Y,Z):
    return BRepPrimAPI_MakeBox(point(x,y,z),point(X,Y,Z)).Shape()

def common(s,t):
    q=BRepAlgoAPI_Common(s,t).Shape()
    valid(q)
    return q

def subtract(s,t):
    q=BRepAlgoAPI_Cut(s,t).Shape()
    valid(q)
    return q

def bore(x,z,diam):
    return BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,-1,z),gp_Dir(0,1,0)),diam*U/2,2*U).Shape()

def sheet(sku,outline,holes=()):
    wire=BRepBuilderAPI_MakePolygon()
    for x,z in outline:wire.Add(point(x,-1,z))
    wire.Close()
    tool=BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(wire.Wire()).Face(),gp_Vec(0,2*U,0)).Shape()
    result=common(stock(sku),tool)
    for x,z,d in holes:result=subtract(result,bore(x,z,d))
    return result

def trim(sku,length):
    return common(stock(sku),box(-length/2,-2,-2,length/2,2,2))

def tap(length):
    # Major diameter of the #10-32 thread envelope. Keep the original
    # .159 pilot beyond the tapped end. The screw represents the male thread.
    s=trim('0914',length)
    tool=BRepPrimAPI_MakeCylinder(gp_Ax2(point(length/2-.39,0,0),gp_Dir(1,0,0)),.096*U,.40*U).Shape()
    return subtract(s,tool)

cache={}
def put(name,s,axis='Y',off=(0,0,0),step=.26,turn=0,form=None):
    valid(s)
    assert len(list(it(s,TopAbs_SHELL)))==1, name
    BRepMesh_IncrementalMesh(s,.036,False,step,True)
    pts=[];tri=[]
    for f in it(s,TopAbs_FACE):
        a=TopLoc_Location();tr=BRep_Tool.Triangulation_s(TopoDS.Face(f),a)
        n=len(pts)-1;b=a.Transformation()
        for i in range(1,tr.NbNodes()+1):
            x,y,z=[v/U for v in tr.Node(i).Transformed(b).Coord()]
            if axis=='X':x,y,z=y,x,-z
            if axis=='Z':x,y,z=x,z,-y
            if axis=='wall':x,y,z=-y,x,z
            if axis=='mount':x,y,z=x,-z,y
            if axis=='divider':x,y,z=y,z,x
            if turn:x,z=x*cos(turn)-z*sin(turn),x*sin(turn)+z*cos(turn)
            pts.append([x,y,z])
        reverse=f.Orientation()==TopAbs_REVERSED
        for i in range(1,tr.NbTriangles()+1):
            x,y,z=tr.Triangle(i).Get()
            tri.append((n+x,n+z,n+y) if reverse else (n+x,n+y,n+z))
    v,ix=np.unique((np.array(pts)-np.array(off)).round(7),axis=0,return_inverse=True)
    t=ix[np.array(tri)]
    if form:v=form(v)
    # Conservative display tessellation of close fits. Inscribed chord
    # errors otherwise project the bearing bore into the shaft corners.
    if name in ('bearing','pickupBearing','inside','outside','trimBearing'):
        r=np.hypot(v[:,0],v[:,2])
        mask=r<(.19 if name=='trimBearing' else .351 if name in ('inside','outside') else .275)
        for k in [0,2]:v[mask,k]*=1.0023
    # Threaded screw display detail dominates the STEP model if left unbounded.
    if name=='button' and len(t)>1200:
        from motors_convert import reduce
        v,t=reduce(v,t,1500)
        # Retain the flat under-head seat after simplifying the thread.
        v[(v[:,1]>.149)&(v[:,1]<.15625),1]=.15625
    edges,counts=np.unique(np.sort(np.vstack([t[:,[i,(i+1)%3]] for i in range(3)]),axis=1),axis=0,return_counts=True)
    assert counts.min()==counts.max()==2 and np.all(edges[:,0]!=edges[:,1]),name
    cache[name]={'mesh':[(v*1000).round(4).flatten().tolist(),t.flatten().tolist()],
                 'size':np.ptp(v,axis=0).round(7).tolist()}
    print(name,len(t),v.min(axis=0).round(5),v.max(axis=0).round(5),flush=True)

def liner(sku,length):
    # Slit the same silicone tubing and shorten the circumference by
    # pi/8 in plus a .020 seam before wrapping it on the smaller radius.
    outside={'1263':.625,'1264':.750}[sku]
    middle=outside-.03125
    half=(pi*.125+.020)/middle/2
    wedge=BRepBuilderAPI_MakePolygon()
    for y,z in ((0,0),(2,2*np.tan(half)),(2,-2*np.tan(half))):
        wedge.Add(point(-20,y,z))
    wedge.Close()
    tool=BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(wedge.Wire()).Face(),gp_Vec(40*U,0,0)).Shape()
    s=subtract(trim(sku,length),tool)
    def wrap(v):
        # Allow .001 in per surface for the compressed interface between
        # nested sleeves. Preserve all outside contact diameters.
        rr=np.hypot(v[:,0],v[:,2])-.0625
        rr+=np.where(rr>middle-.0625,-.001,.001)
        angle=np.arctan2(-v[:,2],-v[:,0])*middle/(middle-.0625)
        v[:,0]=-rr*np.cos(angle);v[:,2]=-rr*np.sin(angle)
        return v
    return s,wrap

def drivetrain():
    # WCP-1239 has 3/8 in insertion and projects 1/8 in from the tube.
    put('hub',stock('1239'),'Z',off=(0,.0625,0),step=.28)
    put('bearing',stock('2057'),'Z',off=(0,-.1406,0),step=.27)
    put('primer',stock('0783'),off=(0,.15625,0),step=.18)
    for name,s in zip(['inside','teeth','outside'],it(stock('1420'),TopAbs_SOLID)):
        low,high=bounds(s)[[2,5]]
        put(name,s,'Z',off=(0,(high+low)/2,0),step=.28)
    put('bankStub',tap(1.37),'X')
    put('feedStub',tap(.80),'X')
    # Break the washer edge at the small under-head fillet.
    put('retainer',subtract(stock('0523'),bore(0,0,.201)))
    put('button',stock('0034'),off=(0,-.15625,0),step=.36)
    put('tieTube',trim('1269',17.76),'X')
    put('trimBearing',stock('0780'),off=(0,.15625,0),step=.145)
    put('pickupBearing',stock('2058'),'Z',off=(0,-.1406,0),step=.27)
    put('pickupStub',tap(1.30125),'X',turn=pi/6)
    put('noseHub',stock('1238'),'Z',off=(0,.0625,0),turn=pi/6)
    tube=common(read('Round26.step'),box(-1,-1,-25.625,1,1,-.375))
    put('pickupTube',tube,'Z',off=(0,-13,0),step=.175)

def rollers():
    blank=read('Bank243.step')
    for key,length,count in [('bank',23.32,6),('feed',24.12,3),('hood',25.62,8)]:
        if key!='hood':
            s=common(blank,box(-1,-1,-12.15-length/2,1,1,-12.15+length/2))
            put(key+'Tube',s,'Z',off=(0,-12.15,0),step=.175)
        sku='1264' if key=='hood' else '1263'
        put(key+'Tread',trim(sku,length/count-.024),'X',step=.175)
        cut,wrap=liner(sku,length-.024)
        put(key+'Liner',cut,'X',step=.175,form=wrap)

def profiles():
    # Center the raw sheet on the profile to avoid shifting cut-outs.
    # Rail local X follows the eight equally spaced roller stations.
    pitch=np.hypot(1.51,.254)
    end=3.5*pitch+.60
    put('rail',sheet('1316',[(-end,-.62),(end,-.62),(end,.62),(-end,.62)],
        [((i-3.5)*pitch,0,.876) for i in range(8)]),step=.085)
    outline=[(-7.45,8.68),(-5.86,3.86),(-3.51,3.88),(-1.04,6.15),(-1.04,7.88),(.71,12.75),
             (.71,14.67),(-.88,14.67),(-.88,12.72),(-2.69,8.25),(-6.18,10.44),(-7.45,10.44)]
    holes=[(-6.66,9.612247,1.125),(-4.65,4.48,.55),(-.55,7.282,1.16),
           (-.21,14.04,.876),(-3.35,7.48,.876),(-1.95,7.22,.876),(-4.83,7.7,.876)]
    put('support',sheet('1316',outline,holes),off=(-3.37,0,9.11),step=.085)
    # Carry the SDS tower's mounting pattern into 1/4 in 6061 plate.
    # Provide radial clearance for the larger end washer on roller 1.
    poly=[(8.63,6.17),(12.98,6.17),(12.98,9.62),(12.56,10.12),(11.32,10.12),(10.25,9.4),(8.63,6.44)]
    holes=[(12,9,1.02),(9.17,6.48,.258),(12.60,6.48,.258),(10.02,9.06,.646)]
    t=sheet('1317',[(x-10.805,z-8.145) for x,z in poly],[(x-10.805,z-8.145,d) for x,z,d in holes])
    w=BRepBuilderAPI_MakePolygon()
    for x,z in [(10.26,7.01),(12.31,7.01),(12.31,7.56),(11.27,7.56)]:w.Add(point(x-10.805,-1,z-8.145))
    w.Close()
    cutout=BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(w.Wire()).Face(),gp_Vec(0,2*U,0)).Shape()
    # Face ten thousandths off the inboard side to clear the SDS mounting screws.
    put('tower',common(subtract(t,cutout),box(-4,-.115,-4,4,.125,4)),off=(0,.005,0))
    from pulleys import cheek
    part=common(stock('1317'),cheek())
    for x,z in [(12-17.55,9-8.345),(22.5-17.55,6.05-8.345)]:
        part=subtract(part,bore(x,z,1.001))
        part=subtract(part,BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,-.04,z),gp_Dir(0,1,0)),.56*U,.3*U).Shape())
    put('cheek',part,step=.11)
    put('divider',common(stock('0294'),box(-3.575,-1,-12.795,3.575,1,12.795)),'divider')
    put('panel',sheet('0856',[(-13.87,-4.475),(13.87,-4.475),(13.87,4.475),(-13.87,4.475)],
        [(s*13.65,z-16.885,.162) for s in [-1,1] for z in (12.92,16.885,20.85)]),'wall')
    outline=[(-13.405,12.96),(-12.75,12.36),(-7,12.36),(-5.75,13.84),(-5.75,16.53),(-9.04,19.42),(-11.43,19.42),(-13.405,16.28)]
    put('guard',sheet('0856',[(x+9.5775,z-15.89) for x,z in outline],
          [(x+9.5775,z-15.89,.19) for x,z in [(-12.92,14.86),(-10.17,19.09),(-7.75,12.67)]]))

if __name__=='__main__':
    drivetrain()
    rollers()
    profiles()
    Path('transfer.json').write_text(json.dumps(cache,separators=(',',':')))
