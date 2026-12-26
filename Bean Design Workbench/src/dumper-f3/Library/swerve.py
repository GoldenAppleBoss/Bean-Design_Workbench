"""SDS manufacturer module exports. Run in Library/ with OCP and NumPy."""
from swerve_probe import load
from frame import *
from OCP.BRepAdaptor import BRepAdaptor_Surface
from OCP.GeomAbs import GeomAbs_Cylinder
from collections import Counter
def tess(s,key):
    # Vendor solids, only a rigid basis conversion from +Y to +Z up.
    BRepMesh_IncrementalMesh(s,.11,False,.40,True)
    pts=[];tri=[]
    for f in it(s,TopAbs_FACE):
        a=TopLoc_Location();tr=BRep_Tool.Triangulation_s(TopoDS.Face(f),a)
        if tr is None:raise ValueError('Unmeshed face')
        n=len(pts)-1;b=a.Transformation()
        for j in range(1,tr.NbNodes()+1):
            x,y,z=[v/U for v in tr.Node(j).Transformed(b).Coord()]
            pts.append([x,-z,y])
        reverse=f.Orientation()==TopAbs_REVERSED
        for j in range(1,tr.NbTriangles()+1):
            x,y,z=tr.Triangle(j).Get()
            tri.append((n+x,n+z,n+y) if reverse else (n+x,n+y,n+z))
    v,ix=np.unique(np.array(pts).round(6),axis=0,return_inverse=True)
    t=ix[np.array(tri)]
    good=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0]);t=t[good]
    t=t[np.unique(np.sort(t,axis=1),axis=0,return_index=True)[1]]
    e,n=np.unique(np.sort(np.vstack([t[:,[j,(j+1)%3]] for j in range(3)]),axis=1),axis=0,return_counts=True)
    print(key,len(t),Counter(n.tolist()))
    return [v,t]
def run():
    allshapes={}
    for i in (0,1,2):
        name=['A','B','I'][i]
        solids=load(i);assert len(solids)==10
        tags=['steer','wheel','plate','screw0','screw1','screw2','screw3','screw4','spacer','body'] if i==0 else ['screw4','steer','screw1','wheel','screw3','plate','spacer','screw0','screw2','body']
        out=dict()
        for s,tag in zip(solids,tags):
            assert BRepCheck_Analyzer(s).IsValid()
            b=bounds(s);ctr=(b[:3]+b[3:])/2
            center=np.array([ctr[0],-ctr[2],ctr[1]])
            if tag=='steer':center=np.array([-2.625,2.625*(-1 if i==0 else 1),2.625])
            size=(b[3:]-b[:3])[[0,2,1]]
            key='screw' if tag.startswith('screw') else tag
            item={'center':center.round(7).tolist(),'size':size.round(6).tolist()}
            if key not in out:
                v,t=tess(s,name+tag)
                item['mesh']=[((v-center)*1000).round(4).flatten().tolist(),t.flatten().tolist()]
                out[key]=item
            if tag.startswith('screw'):out[tag]={k:item[k] for k in ['center','size']}
            if tag=='body':
                motors=set()
                for f in it(s,TopAbs_FACE):
                    g=BRepAdaptor_Surface(TopoDS.Face(f))
                    if g.GetType()!=GeomAbs_Cylinder:continue
                    c=g.Cylinder();r=c.Radius()/U
                    if abs(r-.375)<1e-4 and abs(bounds(f)[1]-4.59375)<.001:
                        x,y,z=[v/U for v in c.Location().Coord()]
                        motors.add((round(x,7),round(-z,7)))
                print('motors',name,sorted(motors))
                out['motors']=sorted(motors)
        allshapes[name]=out
    Path('swerve.json').write_text(json.dumps(allshapes,separators=(',',':')))
if __name__=='__main__':run()
