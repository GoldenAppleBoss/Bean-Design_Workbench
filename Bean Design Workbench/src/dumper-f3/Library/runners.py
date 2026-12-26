"""Machine the captive guide hardware. Run with transfer.py on PYTHONPATH.
All dimensions in inches. Tapped holes in the display use thread envelopes.
"""
from transfer import *
from OCP.BRepAlgoAPI import BRepAlgoAPI_Fuse
from OCP.ShapeUpgrade import ShapeUpgrade_UnifySameDomain
def merge(q,b):
    both=BRepAlgoAPI_Fuse(q,b).Shape()
    un=ShapeUpgrade_UnifySameDomain(both,True,True,False);un.Build()
    return un.Shape()
def stud(key,length,depth):
    def cyl(d,a,b):
        return BRepPrimAPI_MakeCylinder(gp_Ax2(point(a,0,0),gp_Dir(1,0,0)),d*U/2,U*(b-a)).Shape()
    # Thread end, running shoulder, low slotted head. WCP stock runs along X.
    pin=merge(merge(cyl(.112,-depth,.001),cyl(.134,0,length+.001)),cyl(.204,length,length+.028))
    pin=common(stock('0912'),pin)
    put(key,subtract(pin,box(length+.014,-.18,-.012,length+.04,.18,.012)),'X',step=.18)
def slot(q,z):
    end=5.277
    run=box(-end,-1,z-.073,end,1,z+.073)
    for s in [-1,1]:run=merge(run,bore(s*end,z,.146))
    return subtract(q,run)
def main():
    stud('fixed',.107,.077)
    stud('intermediate',.116,.060)
    # Face 3/32 plate and include both the mounting and follower holes.
    holes=[(u-7.55,0,.197) for u in (2.98,4.43,6.45,8.2)]+[(x-7.55,-.06,.114) for x in (8.38,12.67)]
    base=sheet('1314',[(-5.70,-.305),(5.575,-.305),(5.575,.305),(-5.70,.305)],holes)
    put('base',common(base,box(-7,-.04,-1,7,.04,1)),step=.17)
    mid=sheet('1313',[(-5.70,-.27),(5.56,-.27),(5.56,.27),(-5.70,.27)],[(x-13.35,.12,.114) for x in (14.18,18.47)])
    put('mid',slot(mid,-.06),step=.17)
    tip=sheet('1313',[(-5.7,-.27),(5.7,-.27),(5.7,-9.345),(5.88,-9.345),(5.88,.27),(-5.7,.27)])
    put('tip',slot(tip,.12),step=.17)
    Path('runners.json').write_text(json.dumps(cache,separators=(',',':')))
if __name__=='__main__':main()
