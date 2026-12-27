"""Onyx 27, 5g review. Run after the two stiff webs have been generated.
Usage: python reducer.py WORKBENCH SCRATCH/impact-reducer
"""
from pathlib import Path
import json,gzip,sys,numpy as np,math,os,subprocess
import cadquery as cq
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'impact-step'))
from fetch import placed,extract,baseline
mm=25.4
p=Path(sys.argv[1]).resolve()
dest=Path(sys.argv[2]).resolve()
dest.mkdir(parents=True,exist_ok=True)
os.chdir(dest)
d=json.loads(gzip.decompress(baseline(p,'src/crystal/onyx-r9.bin')))
rows={r[0]:r for r in d['items']}
ids=['T0151','T0153','T0162','T0164','T0173','V21-MOUNT','V21-RETURN','V21-STUB','T0165','T0172','S1200','S1201','S1202','S1203','S1076','S1077','H0672','H0673']
if not all(Path('original',i+'.step').exists() for i in ids):extract(p,Path('original'),ids)
def get(k):return placed(Path('original'),k)
def convert(s,k,inv=False):
    pos=np.asarray(rows[k][5])*mm
    if inv:s=s.translate(tuple(-pos))
    for j in (range(2,-1,-1) if inv else range(3)):
        angle=rows[k][6][j]
        if angle:s=s.rotate((0,0,0),tuple(np.eye(3)[j]),math.degrees(angle)*(-1 if inv else 1))
    if not inv:s=s.translate(tuple(pos))
    return s
def bounds(s):
    bb=s.BoundingBox()
    return np.array([bb.xmin,bb.xmax,bb.ymin,bb.ymax,bb.zmin,bb.zmax])/mm
x,z=-8.292448947110605,15.689991113640513

out=[]
def cylinder(u,v,r,low,high):
    return cq.Solid.makeCylinder(r*mm,(high-low)*mm,((x+u)*mm,low*mm,(z+v)*mm),(0,1,0))
def save(k,s,name,mat,source=None,pos=None):
    src=rows[source or k]
    if pos is None:
        pos=src[5]; rot=src[6]; local=convert(s,k,True)
    else:
        rot=[-math.pi/2,0,0]
        local=s.translate(tuple(-np.array(pos)*mm)).rotate((0,0,0),(1,0,0),90)
    assert len(s.Solids())==1 and s.isValid(),k
    fn=k+'-case.step'
    cq.exporters.export(local.Solids()[0],fn)
    print(k,'vol in3',round(s.Volume()/mm**3,5),'bb',bounds(s).round(4),flush=True)
    out.append(dict(id=k,file=fn,description=name,link=src[2],material=mat,color=src[4],pos=pos,rot=rot,subsystem=src[8],review=name))
pts=[(i*.807,j*.738) for i in [-1,1] for j in [-1,1]]
stack=[
 ('T0151',4,4.25,'Kraken pilot | four 10-32 tapped ears, two original countersinks','7075-T651'),
 ('T0153',4.25,4.777,'72T internal ring | through-bolted flange, stage 1','4140'),
 ('T0162',4.777,4.885,'First case shoulder | captured by four tie bolts','7075-T651'),
 ('T0164',4.885,5.412,'72T internal ring | through-bolted flange, stage 2','4140'),
 ('T0173',5.412,5.53,'Output shoulder | integral 0.010 in register extension','7075-T651'),
 ('V21-MOUNT',5.53,5.655,'Carriage reducer plate | four case bolt seats','6061-T6')]
parts={}
for k,l,h,name,mat in stack:
    s=get(k)
    if k=='T0173':
        s=cylinder(0,0,.95092126,l,h).cut(cylinder(0,0,.89092126,l-.1,h+.1))
    if k!='V21-MOUNT':
        # Tangential necks carry the reaction into each stationary ring.
        ears=[]
        for u,v in pts:
            r=math.hypot(u,v);cx=u/r;cz=v/r
            outline=[((x+cx*q-cz*t)*mm,(z+cz*q+cx*t)*mm) for q,t in [(.91,-.211),(r,-.188),(r,.188),(.91,.211)]]
            foot=cq.Workplane('XZ',origin=(0,h*mm,0)).polyline(outline).close().extrude((h-l)*mm).val()
            ears.append(foot.fuse(cylinder(u,v,.188,l,h)).clean())
        s=s.fuse(*ears,tol=0.000005).clean()
    s=s.cut(*(cylinder(u,v,.095 if k=='T0151' else .097,l-.1,h+.1) for u,v in pts)).clean()
    if k=='V21-MOUNT':s=s.cut(cylinder(0,0,.2815,5.51,5.68)).clean()
    parts[k]=s
    if k!='V21-MOUNT': save(k,s,name,mat)
for i,(u,v) in enumerate(pts):
    seat=5.655
    screw=cylinder(u,v,.095,seat-1.625,seat).fuse(cylinder(u,v,.156,seat,seat+.19))
    socket=cq.Workplane('XZ',origin=((x+u)*mm,(seat+.21)*mm,(z+v)*mm)).polygon(6,.15625*mm/math.cos(math.pi/6)).extrude(.115*mm).val()
    parts['bolt'+str(i)]=screw.cut(socket)
    save(f'IMP-R-{i+1}',screw.cut(socket),'10-32 x 1-5/8 SHCS | Aspen SO088-1032X158X125X03, nominal thread envelope','ASTM A574','H0672',[x+u,seat,z+v])
# Integral last planet carrier, thrust face, journal and output. The
# unchanged S1080s1carrier is driven -1 times Arm about the opposite Y axis.
def hexbar(across,start,end):
    return cq.Workplane('XZ',origin=(x*mm,end*mm,z*mm)).polygon(6,across*mm/math.cos(math.pi/6)).extrude((end-start)*mm).val()
carrier=get('T0165').fuse(cylinder(0,0,.350,5.422,5.526),tol=0.000005)
carrier=carrier.fuse(cylinder(0,0,.2615,5.52,6.18)).fuse(hexbar(.4375,6.16,7.236)).clean()
boss=get('S1200').fuse(cylinder(0,0,.34,6.22,6.57),tol=0.000005).cut(hexbar(.4385,6.20,6.60)).clean()
save('T0165',carrier,'Output carrier with integral journal and 7/16 hex spindle','4340 Q&T steel')
save('S1200',boss,'Annular pivot boss | 7/16 hex broach through rear land','7075-T651')
for k in ['T0172','S1203','V21-STUB']:out.append(dict(id=k,remove=True))
# Both transitions machined into one right-hand cheek. No weld or adhesive.
web=cq.importers.importStep('../impact-load/S1061-stiff.step').solids().val()
returns=get('V21-RETURN')
plate=parts['V21-MOUNT']
cheek=plate.fuse(returns,web,tol=1e-5).clean()
# Continuous internal corner blends within the rail clearance cut.
for y in [5.655,7.1975]:
    r=.0625
    x0=bounds(returns)[1]
    low=y if y<6 else y-r
    cutY=y+r if y<6 else y-r
    fillet=cq.Solid.makeBox(r*mm,r*mm,1.24*mm,(x0*mm,low*mm,15*mm)).cut(
        cq.Solid.makeCylinder(r*mm,2*mm,((x0+r)*mm,cutY*mm,14.8*mm)))
    cheek=cheek.fuse(fillet,tol=1.e-5).clean()
assert cheek.isValid() and len(cheek.Solids())==1
cq.exporters.export(cheek.Solids()[0],'S1061-case.step')
out.append(dict(id='S1061',file='S1061-case.step',description='Right carriage | integral housing mount, return, web, slide and belt seat',link='Carriage',material='7075-T651',pos=[0,0,0],rot=[0,0,0],subsystem='A05',review='One-piece 7075-T651 block. Machine both inside returns. Check quill clearance and the four tapped seats before proof loading.'))
for k in ['V21-MOUNT','V21-RETURN']:out.append(dict(id=k,remove=True))
other=json.loads(Path('../impact-load/manifest2.json').read_text())
Path('../impact-load/final.json').write_text(json.dumps([r for r in other if r['id']!='S1061'],indent=2))
Path('manifest.json').write_text(json.dumps(out,indent=2))
print('integral',bounds(cheek),cheek.Volume()/mm**3)
