"""Rebuild the Lowline browser kit and import rigid product geometry into STEP.

Units for load_part are mm. The design stage uses inches. Local +Z is the
output shaft, wheel axis, bolt head, bearing flange or stock extrusion axis.
Swerve coordinates start at tyre tangency. The module points to the rear-right
corner and rotates by 90 degrees for each successive corner. The two Krakens
are included. The CAD from each vendor remains in the private project cache.
"""
import argparse
import base64
import hashlib
import json
from functools import lru_cache
from pathlib import Path
import numpy as np
from OCP.BRep import BRep_Builder
from OCP.BRepAlgoAPI import BRepAlgoAPI_Common
from OCP.BRepBuilderAPI import BRepBuilderAPI_Transform
from OCP.BRepPrimAPI import BRepPrimAPI_MakeBox
from OCP.BRepTools import BRepTools
from OCP.gp import gp_Trsf, gp_Pnt
from OCP.TopoDS import TopoDS_Shape, TopoDS_Compound

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
MM = 25.4
I = np.eye(3)
UP = np.array([[1,0,0],[0,0,-1],[0,1,0]])  # source Y is up
CUT = np.array([[0,0,-1],[0,1,0],[1,0,0]])
SHAFT = np.array([[0,1,0],[0,0,1],[1,0,0]])
DARK, AL, GREY, BLUE = 0x272e35, 0xc1cad1, 0x687783, 0x2662a8

def rot(deg):
    a = np.radians(deg)
    c, s = round(float(np.cos(a)), 12), round(float(np.sin(a)), 12)
    return np.array([[c,-s,0],[s,c,0],[0,0,1]])

# Translation in mm after rotation. No rescaling or reflection.
# Final number limits only the tessellation sent to the interactive viewport.
ITEMS = {
    "X44": ("0941", I, 0, DARK, 22000),
    "X60": ("0940H", I, -31.241, DARK, 26000),
    "swerve": ("1702", UP, 98.425, GREY, 56000),
    "moduleBolt": ("0260", I, 2.5654, DARK, 850),
    "bearing": ("2057", I, 3.57124, AL, 2200),
    "collar": ("0799", rot(30), 0, GREY, 1900),
    "pulley18": ("0563", I, 0, AL, 4300),
    "pinion8": ("1006", I, 0, GREY, 0),
    "spur32": ("0707", I, 0, AL, 0),
    "flex2": ("1296", I, 0, 0x404040, 0),
    "flex3": ("1299", I, 0, 0x404040, 0),
    "hex": ("0914", SHAFT, 0, AL, 900),
    "rail": ("0921", CUT, 0, AL, 300),
    "tube": ("1271", CUT, 0, AL, 700),
    "hub": ("1238", I, -1.5875, AL, 1400),
    "battery": ("1492", UP, -10.541, DARK, 3700),
    "pdh": ("PDH", rot(90)@UP, -19.84375, DARK, 8200),
    "rio": ("am-3000a", I, -7.7025, GREY, 15500),
    "radio": ("2212", I, [-1.1,0,-16.1], BLUE, 5400),
    "breaker": ("am-0282", UP, -16.2485, GREY, 4000),
    "washer": ("0197", UP, 0, AL, 300),
    "locknut": ("0326", UP, 0, GREY, 900),
    "bolt": ("0266", UP@UP, 31.193, DARK, 600)
}
SPECIAL = {
    "1296": '2" OD × 1" straight flex wheel, 30A, 1/2" hex',
    "1299": '3" OD × 1" straight flex wheel, 30A, 1/2" hex',
    "0563": '18T × 9 mm HTD 5 mm aluminum pulley, 1/2" hex',
    "1006": '8T steel spur gear, 20 DP, 10T center distance, 8 mm SplineXS bore'
}
# Nominal uncut stock lengths in inches.
STOCK = {"hex":36.0, "tube":47.0, "rail":47.0}

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def assemble(shapes):
    b = BRep_Builder()
    c = TopoDS_Compound()
    b.MakeCompound(c)
    for s in shapes:
        b.Add(c, s)
    return c

@lru_cache(None)
def read_brep(file, digest):
    p = Path(file)
    if sha(p) != digest:
        raise ValueError(f"Changed supplier solid cache {p.name}")
    shape = TopoDS_Shape()
    if not BRepTools.Read_s(shape, str(p), BRep_Builder()):
        raise ValueError(p)
    return shape

def move(s,R,t):
    m = gp_Trsf()
    m.SetValues(*map(float, np.column_stack([np.asarray(R),np.asarray(t)]).ravel()))
    return BRepBuilderAPI_Transform(s,m,False).Shape()

def subparts(k, spec):
    part = spec.get(k, spec)
    for entry in part['cache']:
        yield entry['name'], move(read_brep(entry['file'],entry['sha256']),part['R'],part['t'])

def load_part(key, spec, length_mm=None):
    """Return the unscaled vendor BREP in mm. Stock is centered and cut on Z."""
    pieces = [shape for _,shape in subparts(key,spec)]
    shape = assemble(pieces) if len(pieces)>1 else pieces[0]
    if length_mm is None:
        return shape
    if key not in STOCK or not 0 < length_mm <= MM*STOCK[key]+1e-7:
        raise ValueError(f"Not a valid stock length for {key}: {length_mm}")
    block = BRepPrimAPI_MakeBox(gp_Pnt(-60,-60,-length_mm/2),120,120,length_mm).Shape()
    cut = BRepAlgoAPI_Common(shape,block)
    cut.Build()
    if not cut.IsDone() or cut.Shape().IsNull():
        raise ValueError(f"Cut failed {key}")
    return cut.Shape()

def catalog(root):
    cache = root/'bio27/r32/cache'
    reference = json.loads((root/'bio27/r32/sources.json').read_text(encoding='utf-8'))
    result = {}
    for k,(code,R,t,col,cap) in ITEMS.items():
        sub = []
        if code in SPECIAL:
            stem = 'WCP-'+code+'.step'
            relative = 'LowUpgrade/vendor-source' if code in ('0563','1006') else 'OnyxAudit/R14/vendor'
            path = root/relative/stem
            info = dict(sku='WCP-'+code,description=SPECIAL[code],step_url='https://wcproducts.info/files/frc/cad/'+stem,geometry='Full supplier STEP.')
        else:
            info = reference[code]
            path = root/('bio26' if code=='1702' else 'bio27')/'vendor'/info['local_file']
        digest = sha(path)
        if 'sha256' in info and info['sha256']!=digest:
            raise ValueError(f"STEP changed: {path.name}")
        for alias,c in ([('fixed','1702'),('fork','1702F'),('wheel','1702W')] if code=='1702' else [('part',code)]):
            packed = (cache if code not in SPECIAL else root/'LowUpgrade/vendor-source')/(c+'.brep')
            sub.append(dict(name=alias,file=str(packed),sha256=sha(packed)))
        row = dict(sku=info['sku'],name=info['description'],source=info['step_url'],sha256=digest,
                   geometry=info['geometry'],color=col, R=R.tolist(), t=t if isinstance(t,list) else [0,0,t],
                   path=str(path),cache=sub,cap=cap)
        if code=='1702':
            row['geometry']='X2i bottom mount. Same 102 supplier solids, including two repaired X60 shells. Fork and wheel steered 45° for an axle along Y. Base kit alone does not include both motors.'
        if k in STOCK:
            row['stockInches']=STOCK[k]
        if info.get('supplier_onshape_url'):
            row['onshape']=info['supplier_onshape_url']
        result[k]=row
    return result

def mesh(shape, cap, tread=False):
    import fast_simplification as simp
    from OCP.BRep import BRep_Tool
    from OCP.BRepMesh import BRepMesh_IncrementalMesh
    from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
    from OCP.TopExp import TopExp_Explorer
    from OCP.TopLoc import TopLoc_Location
    from OCP.TopoDS import TopoDS
    # The compliant wheel spokes include tiny repeated details. Decimation
    # collapses the OD before those details disappear, so tessellate directly.
    BRepMesh_IncrementalMesh(shape,.13 if cap else .19,False,.33 if cap else .65,True)
    vertices,faces = [],[]
    ex = TopExp_Explorer(shape,TopAbs_FACE)
    while ex.More():
        f = TopoDS.Face_s(ex.Current())
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(f,loc)
        if tri and tri.NbTriangles():
            T = loc.Transformation()
            offset = len(vertices)-1
            vertices.extend(tri.Node(j).Transformed(T).Coord() for j in range(1,1+tri.NbNodes()))
            reverse = f.Orientation()==TopAbs_REVERSED
            for j in range(1,tri.NbTriangles()+1):
                a,b,c = tri.Triangle(j).Get()
                if reverse: b,c=c,b
                faces.append((a+offset,b+offset,c+offset))
        ex.Next()
    points, remap = np.unique(np.asarray(vertices).round(5),axis=0,return_inverse=True)
    faces = remap.reshape(-1)[np.array(faces)].astype(np.int32)
    lo,hi = points.min(axis=0),points.max(axis=0)
    count = len(faces)
    if cap and count > cap:
        if tread:
            # Keep factory tread facets. A global simplifier can flatten the
            # contact patch at some wheel angles and inflate it at others.
            from OCP.TopAbs import TopAbs_SOLID
            shells = TopExp_Explorer(shape,TopAbs_SOLID)
            pieces = []
            while shells.More():
                pieces.append(shells.Current())
                shells.Next()
            assert len(pieces)==12
            tire = pieces.pop(10)
            def unpack(m):
                get = lambda k: np.frombuffer(base64.b64decode(m[k]),dtype='<u2').reshape(-1,3)
                pos = (np.array(m['lo'])+(np.array(m['hi'])-m['lo'])*get('v')/65535)*MM
                return pos, get('i').astype(np.int32)
            p1,i1 = unpack(mesh(assemble(pieces),cap))
            p2,i2 = unpack(mesh(tire,0))
            assert abs(np.max(np.hypot(p2[:,0], p2[:,2]-50.8))-50.8)<.01
            points = np.concatenate((p1,p2))
            faces = np.concatenate((i1,i2+len(p1)))
        else:
            points, faces = simp.simplify(points,faces,target_count=cap,agg=6)
    # Keep the drawing envelope. This LOD never enters a BREP export or fit check.
    points = np.clip(points,lo,hi)
    assert len(points)<65536 and len(faces)>0
    toU16 = lambda a: base64.b64encode(a.astype('<u2').tobytes()).decode('ascii')
    tuples = lambda a:(a/MM).round(7).tolist()
    return dict(lo=tuples(lo),hi=tuples(hi),original=count,triangles=len(faces),
                v=toU16(np.rint(65535*(points-lo)/np.maximum(hi-lo,1e-10))),i=toU16(faces))

def bake(root,selected):
    private = root/'LowUpgrade'
    stage = private/'vendor-source'
    data = catalog(root)
    public = {}
    for k, spec in data.items():
        payload = []
        for name, s in subparts(k,data):
            cap = {'wheel':12000, 'fork':16000}.get(name,spec['cap'])
            filename = stage/(k+'-'+name+'.json')
            tag = hashlib.sha256(json.dumps([spec['R'],spec['t'],[e['sha256'] for e in spec['cache']],cap]).encode()).hexdigest()
            if name=='wheel':
                tag+='-tread'
            if filename.is_file() and k not in selected and 'all' not in selected:
                tmp = json.loads(filename.read_text())
                if tmp['tag']==tag:
                    payload.append(tmp)
                    continue
            result = dict(name=name,tag=tag,**mesh(s,cap,tread=name=='wheel'))
            print(k,name,result['original'],result['triangles'],result['lo'],result['hi'],flush=True)
            filename.write_text(json.dumps(result,separators=(',',':')))
            payload.append(result)
        spec['bounds']=[np.min([x['lo'] for x in payload],axis=0).tolist(),np.max([x['hi'] for x in payload],axis=0).tolist()]
        spec['size']=(np.subtract(*spec['bounds'][::-1])).round(6).tolist()
        public[k]={field:value for field,value in spec.items() if field not in {'cache','path','cap'}}
        public[k]['parts']=[{field:value for field,value in x.items() if field!='tag'} for x in payload]
    (private/'vendor.json').write_text(json.dumps(data,indent=1),encoding='utf-8')
    dest=HERE.parents[1]/'dist/assets/lowline/low-vendor.js'
    view=(HERE/'vendor-view.js').read_text(encoding='utf-8')
    dest.write_text(view.replace('/*{{vendor}}*/{}',json.dumps(public,separators=(',',':'))),encoding='utf-8',newline='\n')
    print(dest,dest.stat().st_size)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--root',type=Path,default=ROOT)
    parser.add_argument('--refresh',nargs='*',default=[])
    args=parser.parse_args()
    bake(args.root.resolve(),args.refresh)
