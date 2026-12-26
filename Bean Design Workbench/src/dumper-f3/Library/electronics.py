"""F3 electrical bay. Put supplier STEP downloads in a clean work directory,
using the file names in electronics_sources.json. Run this script from there
with OCP and NumPy. Copy electronics.json into Library. Individual filenames
without extensions are accepted to regenerate only some of the assemblies.
"""
from frame import *
from motors import triangulate,clean
from motors_convert import reduce,patch
from OCP.BRepTools import BRepTools
from OCP.TopoDS import TopoDS_Shape
from tempfile import TemporaryDirectory
from OCP.TopAbs import TopAbs_SHELL
from OCP.BRepBuilderAPI import BRepBuilderAPI_Sewing
import hashlib,sys

directory=Path(__file__).resolve().parent
sources=json.loads((directory/'electronics_sources.json').read_text(encoding='utf8'))
hashes={name:h for item in sources.values() for name,h in item['stepSHA256'].items()}
def fetch(key):
    name=key+'.step'
    if hashlib.sha256(Path(name).read_bytes()).hexdigest()!=hashes[name]:
        raise ValueError('Unexpected supplier revision for '+name)
    m=read(name)
    if key=='am-0282':
        sew=BRepBuilderAPI_Sewing(.0001)
        sew.Add(m)
        sew.Perform()
        m=sew.SewedShape()
    # Match the precision of the neutral BRep intermediate before tessellation.
    with TemporaryDirectory() as tmp:
        path=str(Path(tmp)/'supplier.brep')
        BRepTools.Write_s(m,path)
        restored=TopoDS_Shape()
        BRepTools.Read_s(restored,path,BRep_Builder())
    return restored
def largest(v,t):
    # Faceted STEP treats disconnected shells as positive solids. Keep
    # the exterior shell on vendor castings with enclosed negative voids.
    parent=list(range(len(v)))
    def root(i):
        while parent[i]!=i:
            parent[i]=parent[parent[i]]
            i=parent[i]
        return i
    for a,b,c in t.tolist():
        parent[root(b)]=root(a)
        parent[root(c)]=root(a)
    groups=np.array([root(i) for i in range(len(v))])
    choice=np.bincount(groups).argmax()
    keep=t[groups[t[:,0]]==choice]
    ids,f=np.unique(keep,return_inverse=True)
    return v[ids],f.reshape(keep.shape)
def cure(v,t):
    # Clip the triangles at branch edges in the supplier faceting. Preserve
    # the remaining exterior shell and close the narrow exposed seams.
    e=np.sort(np.vstack([t[:,[j,(j+1)%3]] for j in range(3)]),axis=1)
    edges,n=np.unique(e,axis=0,return_counts=True)
    if n.max()>2:
        t=t[~np.isin(t,np.unique(edges[n>2])).any(axis=1)]
    v,t=largest(v,t)
    v,t=patch(v,t)
    return clean(v,t)
def component(shape,goal,cap=False):
    v,t=clean(*triangulate(shape))
    if cap:v,t=cure(v,t)
    v,t=largest(v,t)
    def check():
        edges=np.sort(np.vstack([t[:,[j,(j+1)%3]] for j in range(3)]),axis=1)
        counts=np.unique(edges,axis=0,return_counts=True)[1]
        if np.any(counts!=2):raise ValueError('Open or nonmanifold supplier shell')
    check()
    if len(t)>goal:
        v,t=reduce(v,t,goal)
        check()
    if cap:
        v,t=cure(v,t)
        check()
    low=v.min(0);high=v.max(0);mid=(high+low)*.5
    return {'center':mid.round(7).tolist(),'size':(high-low).round(7).tolist(),
            'mesh':[((v-mid)*1000).round(4).flatten().tolist(),t.flatten().tolist()]}
targets={'1492':{0:3200},'2212':dict.fromkeys(range(11),1600),'Pigeon 2':dict.fromkeys(range(7),1400),
    'am-0282':{i:2900 if i==13 else 270 for i in (0,5,6,7,8,9,10,11,12,13)},
    'REV-11-1863':dict.fromkeys(range(4),750),'am-3000a':{0:14500,1:180,2:180},
    'PDH':{0:13500,1:4200,156:3000,215:900,**{i:420 for i in range(218,399)},
        220:900,241:1900,253:2800,294:1900,295:1900,296:720,297:720}}
def generate(k):
    m=fetch(k)
    ls=list(it(m,TopAbs_SOLID)) or list(it(m,TopAbs_SHELL))
    result={};memo={}
    for i,goal in targets[k].items():
        if k=='PDH':
            # Printed legends and silk details are omitted. Share translated
            # copies of the terminals, board sockets, screws and indicators.
            if i>=254 and i<294:goal=1150
            box=bounds(ls[i])
            if i>=221:
                key=(len(list(it(ls[i],TopAbs_FACE))),tuple((box[3:]-box[:3]).round(4)),np.sign(box[0]) if 254<=i<294 or 319<=i<399 else 0)
                if key in memo and i not in (249,250,294,295):
                    j,p=memo[key]
                    c=(np.array(result[str(j)]['center'])+box[:3]-p).round(7).tolist()
                    result[str(i)]={'definition':str(j),'center':c}
                    continue
                memo[key]=(i,box[:3])
        print(k,i,flush=True)
        result[str(i)]=component(ls[i],goal,k in ('am-0282','am-3000a','PDH'))
    return result
if __name__=='__main__':
    other=directory/'electronics.json'
    data=json.loads(other.read_text()) if sys.argv[1:] and other.exists() else {}
    for k in sys.argv[1:] or targets:data[k]=generate(k)
    Path('electronics.json').write_text(json.dumps(data,separators=(',',':')))
