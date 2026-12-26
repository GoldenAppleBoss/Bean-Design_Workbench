from frame import *
from OCP.BRepTools import BRepTools
from OCP.TopoDS import TopoDS_Shape
from OCP.BRep import BRep_Builder
from OCP.BRepAdaptor import BRepAdaptor_Surface
from OCP.GeomAbs import GeomAbs_Cylinder,GeomAbs_Plane
from collections import Counter
def load(i):
    f=Path('SDS%d.brep'%i)
    s=TopoDS_Shape()
    if f.exists():BRepTools.Read_s(s,str(f),BRep_Builder())
    else:s=read('SDS%d.step'%i)
    return list(it(s,TopAbs_SOLID))
if __name__=='__main__':
 for i in [0,1,2]:
    ss=load(i)
    print(i,len(ss),bounds(ss[9]))
    for j in [9]:
        holes=set();levels=Counter()
        for f in it(ss[j],TopAbs_FACE):
            g=BRepAdaptor_Surface(TopoDS.Face(f))
            if g.GetType()==GeomAbs_Cylinder:
                c=g.Cylinder();r=round(c.Radius()/U,4)
                if abs(c.Axis().Direction().Y())>.999 and r>.13:
                    b=bounds(f)
                    x,y,z=np.array(c.Location().Coord())/U
                    holes.add(tuple(round(float(x),4) for x in (-x,abs(z),r,b[1],b[4])))
            if g.GetType()==GeomAbs_Plane and abs(g.Plane().Axis().Direction().Y())>.999:
                a=bounds(f);levels[round(float(a[1]),5)]+=round(float((a[3]-a[0])*(a[5]-a[2])),4)
        print('large',sorted([h for h in holes if h[2]>.31 and h[4]-h[3]>.05])[:30])
        print('medium',sorted([h for h in holes if h[2]<=.31 and h[4]-h[3]>.10])[:18])
        print('levels',levels.most_common(12))
