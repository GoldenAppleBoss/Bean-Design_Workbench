"""Tessellate supplied WCP STEP files. Run beside the STEP inputs with Library on PYTHONPATH.
All dimensions are inches. The +Y axis points toward the tool for bolts or rivets.
Threaded shanks are shown at nominal major diameter. Nut bores use the same envelope
plus a small clearance in place of helical engagement. Head recesses come from STEP.
"""
from frame import *
from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse
from OCP.ShapeUpgrade import ShapeUpgrade_UnifySameDomain
from swerve import tess
import sys

# axis, under-head plane or center, thread OD, top of simplified threaded portion
inputs={
 '0034':('y',0,.187,-.008),
 '0253':('z',-.101,.190,-.1015),'1463':('z',-.101,.190,-.1015),
 '0135':('z',-.101,.190,-.1015),'0217':('x',0),
 '1631':('z',-.101,.190,-.1015),
 '2354':('z',-.059,.112,-.066),'2353':('z',-.073,.138,-.080),
 '0473':('y',.34375,.190,-.07),'0524':('y',.484375,.190,-.21),
 '0038':('y',0),'0039':('y',0),'0523':('y',0),'0326':('y',0),
 '0202':('x',0),'0308':('x',0),'0230':('x',0),
 '0445':('y',-9.1/U),'0447':('y',-7.6/U),
 '0788':('z',0),'0789':('z',0),'0790':('z',0),'1142':('x',0),
 '0188':('z',0),'0728':('z',0),'2053':('x',0),'0856':('y',0),
 '1313':('y',0),'1314':('y',0),'1315':('y',0),'1316':('y',0),'1317':('y',0)
}
def convert(k):
    ax,seat,*t=inputs[k]
    i='xyz'.index(ax)
    def pt(y):return point(*[y if j==i else 0 for j in range(3)])
    def slab(y0,y1):
        return BRepPrimAPI_MakeBox(point(*[y0 if j==i else -3 for j in range(3)]),point(*[y1 if j==i else 3 for j in range(3)])).Shape()
    def cyl(d,y0,y1):
        return BRepPrimAPI_MakeCylinder(gp_Ax2(pt(y0),gp_Dir(*[int(j==i) for j in range(3)])),d*U/2,(y1-y0)*U).Shape()
    s=read('WCP-'+k+'.step')
    b=bounds(s)
    assert BRepCheck_Analyzer(s).IsValid() and len(list(it(s,TopAbs_SOLID)))==1,k
    if t:
        d,top=t
        # Preserve the head, tool recess, bearing face and any shoulder.
        # Remove the helical faces before fusing the smooth thread envelope.
        s=BRepAlgoAPI_Common(s,slab(top,1.5)).Shape()
        s=BRepAlgoAPI_Fuse(next(it(s,TopAbs_SOLID)),cyl(d,b[i],top+.002)).Shape()
    if k in ('0326','0230'):
        s=BRepAlgoAPI_Cut(s,cyl(.197,-2,2)).Shape()
    if k in ('0445','0447'):
        # Installed view. Remove the draw stem and trim the free tail to
        # the set envelope. Upset of the rivet body requires a physical test.
        grip={'0445':.125,'0447':.24}[k]
        s=BRepAlgoAPI_Common(s,slab(seat-grip-.065,seat+1.2/U)).Shape()
    if k=='0728':
        s=BRepAlgoAPI_Common(s,slab(-.204,.204)).Shape()
    if k=='2053':s=BRepAlgoAPI_Cut(s,cyl(.198,-18.1,18.1)).Shape()
    un=ShapeUpgrade_UnifySameDomain(s,True,True,False);un.Build();s=un.Shape()
    assert BRepCheck_Analyzer(s).IsValid() and len(list(it(s,TopAbs_SOLID)))==1,k
    v,t=tess(s,k)
    v=np.stack((v[:,0],v[:,2],-v[:,1]),axis=1)
    if ax=='x':v=np.stack((-v[:,1],v[:,0],v[:,2]),axis=1)
    if ax=='z':v=np.stack((v[:,0],v[:,2],-v[:,1]),axis=1)
    v[:,1]-=seat
    v=v.round(7)
    print(k,v.min(0),v.max(0),len(t))
    return [(v*1000).round(4).ravel().tolist(),t.ravel().tolist()]

if __name__=='__main__':
    target=Path('hardware_step.json')
    bank=json.loads(target.read_text()) if target.exists() else {}
    for k in sys.argv[1:] or inputs:
        if k in bank:continue
        bank[k]=convert(k)
        target.write_text(json.dumps(bank,separators=(',',':')))
