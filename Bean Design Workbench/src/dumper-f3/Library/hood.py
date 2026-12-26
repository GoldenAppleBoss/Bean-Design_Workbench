"""F3 live hood packaging. Run with the supplier STEP files beside the
script, or from the folder containing the exported STEP files. Inches.
"""
from transfer import *
def cutPulley(d,flat):
    tool=BRepPrimAPI_MakeCylinder(gp_Ax2(point(0,0,-1),gp_Dir(0,0,1)),U*d/2,2*U).Shape()
    tool=common(tool,box(-1,-1,-2,flat,1,2))
    return subtract(list(it(stock('1802'),TopAbs_SOLID))[1],tool)
def flatShaft(sku,length,seat,flat):
    # On the X-axis blank, positive Y becomes the pulley-local positive X.
    # Give the broached D face .002 in of clearance to the milled flat.
    return subtract(trim(sku,length),box(length/2-seat,flat-.002,-1,length,1,1))
def main():
    put('shaft',trim('0914',27.60),'X',turn=pi/6)
    put('hub',stock('1238'),'Z',off=(0,.0625,0),turn=pi/6)
    tube=common(read('Round26.step'),box(-1,-1,-25.695,1,1,-.305))
    put('tube',tube,'Z',off=(0,-13,0),step=.10)
    put('pickupBearing',stock('2058'),'Z',off=(0,-.1406,0),step=.27)
    put('trimIn',cutPulley(.378,.169),'Z',step=.22)
    put('trimOut',cutPulley(.504,.201),'Z',step=.22)
    for i in (0,2):
        face=list(it(stock('1802'),TopAbs_SOLID))[i]
        put('trimFace'+str(i),face,'Z',off=(0,(-1 if i==0 else 1)*.229607,0),step=.22)
    put('sync',flatShaft('0913',27.13,.560,.201),'X')
    put('input',flatShaft('0910',1.845,.600,.169),'X')
    # Retain the F3 sector tooth and opening contours. Broach the two
    # bearing seats for the one-inch WCP-2058 flanged bearings.
    loops=json.loads(Path(__file__).with_name('hood_outline.json').read_text())
    holes=[(2.699905,2.72308,.418),(4.390601,-1.165255,.418),
           (3.03814,1.541008,1.004),(3.756764,-.111713,1.004),
           (-3.855422,-2.438992,1.408)]
    piece=sheet('1317',loops[0],holes)
    w=BRepBuilderAPI_MakePolygon()
    for x,z in loops[1]:w.Add(point(x,-1,z))
    w.Close()
    cutter=BRepPrimAPI_MakePrism(BRepBuilderAPI_MakeFace(w.Wire()).Face(),gp_Vec(0,2*U,0)).Shape()
    put('sector',subtract(piece,cutter),step=.16)
    Path('hood.json').write_text(json.dumps(cache,separators=(',',':')))
if __name__=='__main__':main()
