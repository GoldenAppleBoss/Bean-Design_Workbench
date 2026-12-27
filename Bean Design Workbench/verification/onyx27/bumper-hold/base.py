from pathlib import Path
import math,os,sys,json
import cadquery as cq
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'bumper-step'))
from fetch import placed
R=math.atan(.65)
u=(5.085,0,16.86525)
def xyz(*args):return tuple(x*25.4 for x in args)
def num(q):return tuple(round(x/25.4,5) for x in q)
def frame(q):return q.translate(xyz(*[-a for a in u])).rotate((0,0,0),(0,1,0),math.degrees(R))
def native(id):return placed('cache',id)
def way(id):return frame(native(id))
def box(x,X,y,Y,z,Z):return cq.Solid.makeBox(*xyz(X-x,Y-y,Z-z),xyz(x,y,z))
def cyl(x,z,r,y,Y):return cq.Solid.makeCylinder(r*25.4,(Y-y)*25.4,xyz(x,y,z),(0,1,0))
def bb(q):
    b=q.BoundingBox()
    return num([b.xmin,b.xmax,b.ymin,b.ymax,b.zmin,b.zmax])
def cut(q,b):
    for p in q.intersect(b).Solids():print(bb(p),round(p.Volume()/25.4**3,5))
if __name__=='__main__':
    for id in ['S0850','S0921','S0992','S0977','S1048']:
        q=way(id)
        print(id)
        for x in [11.025,-12.25,-11.95,-11.74,9.46]:
            print(x,end=' ')
            cut(q,box(x-.001,x+.001,7,11,-.025,.025))
    for id in ['S0826','S1061','S1137','S1200']:
        q=native(id)
        print(id,bb(q))
        for a in [0,25,50,75,90,115,135,160,180,210,240,270,300,330]:
            x=-8.2924489471+.850*math.cos(math.radians(a));z=15.68999111364+.850*math.sin(math.radians(a))
            cut(q,box(x-.002,x+.002,-8,8,z-.002,z+.002))
