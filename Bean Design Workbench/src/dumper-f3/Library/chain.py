"""Extract WCP-0764 plate, pin and bushing solids and face the two WCP hubs.
Run from the STEP directory with this script's folder on the import path.
Place WCP-0764, WCP-0576, WCP-0559, WCP-0914 and WCP-0523 there.
Supplier STEP files are at https://wcproducts.info/files/frc/cad/<SKU>.step.
"""
from frame import *
import hashlib
from OCP.ShapeUpgrade import ShapeUpgrade_UnifySameDomain
import transfer

def verify_step(sku):
    path = Path(sku + '.step')
    print(path, hashlib.sha256(path.read_bytes()).hexdigest())
    part = read(str(path))
    assert BRepCheck_Analyzer(part).IsValid()
    return part

def crop(s,x0,x1,z0,z1):
    tool = BRepPrimAPI_MakeBox(point(x0,-1,z0),point(x1,1,z1)).Shape()
    return BRepAlgoAPI_Common(s,tool).Shape()

def column(x,r):
    return BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,0,-.1),gp_Dir(0,0,1)),r*U,.5*U).Shape()

def plate(stock,outer):
    # The supplier STEP unites the pins, plates and bushes into one body.
    # Isolate the actual waisted leaf at a face datum and continue the
    # stock .0925 bushing bore through it to free the articulated pin.
    x,z = (-.25,0) if outer else (0,.032)
    p = crop(stock,x-.125,x+.375,z,z+.03)
    for u in [x,x+.25]:
        p = BRepAlgoAPI_Cut(p,column(u,.04625)).Shape()
    return p

def display(s,key):
    assert BRepCheck_Analyzer(s).IsValid() and len(list(it(s,TopAbs_SOLID)))==1
    # Supplier +Z is transverse, +Y is inverted to preserve handedness.
    b=bounds(s)
    cx,cy,cz=(b[:3]+b[3:])/2
    BRepMesh_IncrementalMesh(s,.006 if key in ('input','output') else .023,False,.55,True)
    points=[];tri=[]
    for f in it(s,TopAbs_FACE):
        a=TopLoc_Location()
        tr=BRep_Tool.Triangulation_s(TopoDS.Face(f),a)
        n=len(points)-1
        for i in range(1,tr.NbNodes()+1):
            x,y,z=[v/U for v in tr.Node(i).Transformed(a.Transformation()).Coord()]
            points.append((x-cx,z-cz,cy-y))
        rev=f.Orientation()==TopAbs_REVERSED
        for i in range(1,tr.NbTriangles()+1):
            x,y,z=tr.Triangle(i).Get()
            tri.append((n+x,n+z,n+y) if rev else (n+x,n+y,n+z))
    v,ix=np.unique((np.array(points)*1000).round(4),axis=0,return_inverse=True)
    t=ix.reshape(-1)[np.array(tri)]
    _,n=np.unique(np.sort(np.vstack([t[:,[j,(j+1)%3]] for j in range(3)]),axis=1),axis=0,return_counts=True)
    assert np.all(n==2),key
    size=(b[3:]-b[:3])[[0,2,1]].round(6).tolist()
    print(key,size,len(t),'triangles')
    return dict(mesh=[v.flatten().tolist(),t.flatten().tolist()],size=size)

def shafts():
    """WCP-0914 matches the 12T rounded hex and the driven 18T sleeve."""
    def cylinder(x,r,length):
        return BRepPrimAPI_MakeCylinder(gp_Ax2(point(x,0,0),gp_Dir(1,0,0)),r*U,length*U).Shape()
    # Opposed #10-32 tapped ends on the common jackshaft.
    jack=transfer.subtract(transfer.tap(27.77),cylinder(-13.895,.096,.40))
    transfer.put('jack',jack,'X',step=.145)
    # Keep the spindle, pulley seat and pilot engagement unchanged through
    # 13.62125 in. Turn a coaxial shoulder beyond it for the fold sprocket.
    root=transfer.trim('0914',1.568)
    tool=transfer.box(.51725,-1,-1,.81,1,1)
    shoulder=BRepAlgoAPI_Cut(tool,cylinder(.51,.1875,.32)).Shape()
    root=transfer.subtract(root,shoulder)
    root=transfer.subtract(root,cylinder(.12725,.096,.68))
    transfer.put('root',root,'X',step=.145,turn=np.pi/6)
    # The sleeve follows the arm on the rounded journal, independently
    # of the intake roller. Resolve tooth clocking at installation.
    sleeve=transfer.subtract(transfer.trim('0914',.230),cylinder(-.125,.1895,.25))
    transfer.put('sleeve',sleeve,'X',step=.14)
    transfer.put('thrust',transfer.subtract(transfer.stock('0523'),transfer.bore(0,0,.379)),step=.14)

def build():
    stock=verify_step('WCP-0764')
    assert np.allclose(bounds(stock),[-.618,-.118,-.0255,.60384,.118,.2745])
    # At the centerline of this link the vendor supplied a .0905 pin
    # running through a separate .130 OD bush. Keep both parts.
    bush,pin=sorted(it(crop(stock,-.125,.125,.062,.187),TopAbs_SOLID),key=lambda s:bounds(s)[0])
    assert abs(bounds(pin)[3]-.04525)<1e-6 and abs(bounds(bush)[3]-.065)<1e-6
    pin=BRepAlgoAPI_Common(stock,column(0,.04525)).Shape()
    unify=ShapeUpgrade_UnifySameDomain(pin,True,True,False)
    unify.Build()
    pin=unify.Shape()
    shapes=dict(pin=pin,bush=bush,inner=plate(stock,False),outer=plate(stock,True))
    for sku,key in [('WCP-0576','input'),('WCP-0559','output')]:
        blank=verify_step(sku)
        assert np.allclose(bounds(blank)[[2,5]],[-.1875,.1875])
        # Both sides of the double hub are faced equally to fit the
        # original retainer stack. Tooth and hex profiles stay as supplied.
        shapes[key]=crop(blank,-1,1,-.075,.075)
    out={k:display(v,k) for k,v in shapes.items()}
    shafts()
    out.update(transfer.cache)
    Path('chain.json').write_text(json.dumps(out,separators=(',',':')))

if __name__=='__main__':
    build()
