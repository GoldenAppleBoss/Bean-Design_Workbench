"""F3 nesting sidewall relief. Run with WCP-1314, 1317 and 0230 supplier STEP in a scratch directory."""
from armor import *
def guard():
    holes=[(*local(x,z),.196) for x,z in centers]
    contour=hull([(12,9,1.025),(22.51938336,6.05,1.055)]+[(x,z,.295 if i<3 else .232) for i,(x,z) in enumerate(centers)])
    base=sheet("1314",contour,holes)
    # .067 deep counterbores from the outside face of a .09375 blank.
    for x,z,d in holes:
        tool=BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,.046875-.067,z),gp_Dir(0,1,0)),.175*U,U).Shape()
        base=subtract(base,tool)
    put("cover",base,step=.14)
    nose=common(shoe(),box(-10,-.1125,-10,10,.1125,10))
    put("shoe",nose,step=.17)
    post=trim("0230",.675)
    post=subtract(post,BRepPrimAPI_MakeCylinder(gp_Ax2(point(-1,0,0),gp_Dir(1,0,0)),.0985*U,2*U).Shape())
    put("post",post,"X",step=.19)
    mirror=gp_Trsf()
    mirror.SetMirror(gp_Ax2(point(0,0,0),gp_Dir(0,1,0)))
    save("intake-guard-left",base)
    save("intake-guard-right",BRepBuilderAPI_Transform(base,mirror,True).Shape())
    save("nose-lamination",nose)
    Path("sidewall_armor.json").write_text(json.dumps(cache,separators=(',',':')))
if __name__=='__main__':guard()
