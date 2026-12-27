"""Perturb actual installed solids in disposable STEP files, then recover pose and mass."""
from loader import *
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
from OCP.STEPControl import STEPControl_Writer,STEPControl_Reader,STEPControl_AsIs
from OCP.gp import gp_Trsf,gp_Vec
from OCP.BRepBuilderAPI import BRepBuilderAPI_Transform
from OCP.BRepCheck import BRepCheck_Analyzer
mp=Path(sys.argv[1]);reg={b['id']:b for b in json.load(open(mp,encoding='utf8'))['parts']}
if len(sys.argv)>2:
 from subset import subset
 selected=subset(Path(sys.argv[2]),{'Guard-tube','Lowerdrum','cheekL'})
else:
 from export import definitions
 keys,objects=definitions([reg[i] for i in ('Guard-tube','Lowerdrum','cheekL')],{})
 selected={i:objects[k].Moved(loc) for i,(k,loc) in keys.items()}
def via_step(obj,delta):
 tr=gp_Trsf()
 tr.SetTranslation(gp_Vec(*delta))
 moved=BRepBuilderAPI_Transform(obj,tr,True).Shape()
 writer=STEPControl_Writer(); writer.Transfer(moved,STEPControl_AsIs)
 assert writer.Write('isolated.step')==IFSelect_RetDone
 reader=STEPControl_Reader()
 assert reader.ReadFile('isolated.step')==IFSelect_RetDone
 reader.TransferRoots()
 b=reader.OneShape()
 assert BRepCheck_Analyzer(b).IsValid()
 return b
def measure(b):
 g=props(b)
 return dict(cg=g.CentreOfMass().Coord(),volume_mm3=g.Mass(),extents=axis_box(b))
t=math.radians(reg['Guard-tube']['pivot'][2])
o={}
for name,delta in [('Guard-tube',[58*math.sin(t),0,-58*math.cos(t)]),('Lowerdrum',[0,0,-30]),('cheekL',[0,0,50])]:
 a=measure(via_step(selected[name],(0,0,0)))
 b=measure(via_step(selected[name],delta))
 o[name]={'control':a,'intervention':b,'requested_mm':delta,'recovered_mm':[x-y for x,y in zip(b['cg'],a['cg'])]}
 assert math.dist(delta,o[name]['recovered_mm'])<.001
 assert abs(b['volume_mm3']/a['volume_mm3']-1)<1e-6
Path('shifts.json').write_text(json.dumps(o,indent=1)+'\n')
