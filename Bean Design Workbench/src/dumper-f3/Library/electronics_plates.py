"""Machine F3 battery service and sensor parts from WCP STEP stock.
Put WCP-1315.step through WCP-1317.step in the working directory. Run this
script, then copy electronics_plates.json to Library. All layout units in inches.
"""
from frame import *
from OCP.BRepFilletAPI import BRepFilletAPI_MakeFillet
from OCP.TopAbs import TopAbs_EDGE
import hashlib
register=json.loads(Path(__file__).with_name('electronics_sources.json').read_text(encoding='utf8'))
hashes={name:h for item in register.values() for name,h in item['stepSHA256'].items()}
data={}
stocks={}
def stock(id):
    if id not in stocks:
        name='WCP-'+str(id)+'.step'
        if hashlib.sha256(Path(name).read_bytes()).hexdigest()!=hashes[name]:
            raise ValueError('Unexpected stock revision '+name)
        stocks[id]=read(name)
    return stocks[id]
def profile(x,y,l,w,r=0,h=.35):
    body=BRepPrimAPI_MakeBox(point(x-l/2,-h/2,y-w/2),point(x+l/2,h/2,y+w/2)).Shape()
    if r:
        fillet=BRepFilletAPI_MakeFillet(body)
        for edge in it(body,TopAbs_EDGE):
            b=bounds(edge)
            if b[4]-b[1]>h*.99:fillet.Add(r*U,TopoDS.Edge(edge))
        body=fillet.Shape()
    return body
def drill(x,y,d):
    return BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,-.20,y),gp_Dir(0,1,0)),U*d/2,.4*U).Shape()
def make(name,id,l,w,h,r,holes=(),upright=False):
    # Preserve both blank faces for full-thickness profiles. Face reduced
    # sections symmetrically to keep the cassette and existing frame datums.
    blank=stock(id)
    assert bounds(blank)[4]*2>=h-1e-6
    tool=profile(0,0,l,w,r,h if bounds(blank)[4]*2>h+1e-6 else .32)
    piece=BRepAlgoAPI_Common(blank,tool).Shape()
    if holes:
        tools=TopoDS_Compound();b=BRep_Builder();b.MakeCompound(tools)
        for hole in holes:b.Add(tools,hole)
        piece=BRepAlgoAPI_Cut(piece,tools).Shape()
    assert BRepCheck_Analyzer(piece).IsValid() and len(list(it(piece,TopAbs_SOLID)))==1
    assert np.allclose(bounds(piece),[-l/2,-h/2,-w/2,l/2,h/2,w/2])
    v,t=mesh(piece,'cross',0)
    v=np.array(v).reshape((-1,3))
    if name=='belly':
        # frame.mesh uses (-X,Z,Y). The service opening is on positive X.
        v[:,0]*=-1
        t=np.array(t).reshape((-1,3))[:,::-1].flatten().tolist()
    if upright:v=np.column_stack((v[:,0],-v[:,2],v[:,1]))
    if name=='saddle':v=np.column_stack((-v[:,2],v[:,1],v[:,0]))
    data[name]={'sku':id,'mesh':[v.flatten().tolist(),t],'size':(np.ptp(v,axis=0)/1000).tolist()}
    print(name,id,len(t)//3,flush=True)
tray=(-2.94,0,2.94)
def trayDrills(x0):return [drill(x0+x,s*4.07,.201) for x in tray for s in (-1,1)]
pan=[profile(3.99,0,6.66,7.54,.24)]+trayDrills(3.99)
for s in (-1,1):
    pan.extend(drill(x,7.40*s,.201) for x in (-7.12,7.12))
    pan.extend(profile(-6.68+1.35*i,11.62*s,.78,1.04,.23) for i in range(11))
    pan.extend(profile(-6.85+2.15*i,10.31*s,1.42,.51,.2) for i in range(7))
    pan.extend(drill(i*2.3,12.82*s,.163) for i in range(-3,4))
make('belly',1315,15.7,26,.120,.13,pan)
make('cassette',1315,6.8,8.64,.125,.18,trayDrills(0))
make('stop',1315,6.02,.788,.114,.055,upright=True)
bolt=BRepPrimAPI_MakeCylinder(gp_Ax2(point(-.2,0,-.45),gp_Dir(1,0,0)),.1005*U,.4*U).Shape()
make('saddle',1317,.278,1.30,.25,.035,[drill(-.331,0,.408),bolt])
for name,width in [('short',.38),('wide',.72)]:
    make(name,1317,.59,width,.25,.06,[drill(x,0,.112) for x in (-.175,.175)])
make('pdhbase',1316,4.51,9.04,.15,.22)
make('rioBase',1316,5.87,5.78,.155,.30)
Path('electronics_plates.json').write_text(json.dumps(data,separators=(',',':')))
