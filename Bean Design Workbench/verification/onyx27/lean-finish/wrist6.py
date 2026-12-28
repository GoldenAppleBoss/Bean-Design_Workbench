"""Native reliefs for the wrist transfer core and common-lift 72T gear.
python wrist6.py <Workbench directory> <out>
"""
import sys,json,math
from pathlib import Path
import cadquery as cq
U=25.4
def mm(*args):return tuple(x*U for x in args)
def ring(r,lo,hi):
    return cq.Solid.makeCylinder(U*r,U*(hi-lo),mm(0,0,lo))
def relief():
    a,b,t,h=.475,1.52,.135,math.pi/6
    def p(r,sign):
        theta=sign*(h-math.asin(t/r))
        return mm(r*math.cos(theta),r*math.sin(theta))
    cut=(cq.Workplane('XY',origin=(0,0,-30)).moveTo(*p(a,-1)).lineTo(*p(b,-1))
         .threePointArc(mm(b,0),p(b,1)).lineTo(*p(a,1)).threePointArc(mm(a,0),p(a,-1))
         .close().extrude(60).edges('|Z').fillet(.080*U).val())
    return cq.Compound.makeCompound([cut.rotate((0,0,0),(0,0,1),60*i) for i in range(6)])
def build(cache,k,out):
    src,=cq.importers.importStep(str(cache/(k+'.step'))).solids().vals()
    b=src.BoundingBox()
    z,Z=b.zmin/U,b.zmax/U
    mid=(z+Z)/2
    print(k,b.xmin/U,b.xmax/U,b.ymin/U,b.ymax/U,z,Z,flush=True)
    assert max(abs(b.xmin+b.xmax),abs(b.ymin+b.ymax))<.01
    if k=='S1212':
        def shell(a,b):
            return ring(.595,a,b).cut(ring(.32,a-.1,b+.1))
        q=src.cut(shell(z-.1,mid-.21),shell(mid+.21,Z+.1))
        removed=math.pi*(.595**2-.32**2)*(Z-z-.42)
        assert abs(removed-(src.Volume()-q.Volume())/U**3)<.003
        material,rho,link='Acetal',1410,'Feed'
        name='Transfer core, balanced annular pockets'
        pos=[.54,0,14.62];rot=[1.57079633,0,0]
        review='Turn concentric reliefs from both faces, using a qualified internal trepan tool. Leave .105 rim and .420 central web. Verify runout, balance and loaded pinch deflection.'
    else:
        q=src.cut(relief())
        material,rho,link='7075-T6',2810,'CommonLift'
        name='WCP-0724 72T blank, six machined openings'
        pos=[-.9,-.115,20.95];rot=[1.5707963267948966,0,0]
        review='Machine matched 0.080 radius windows between radial spokes. Preserve original tooth form, hex and bearing boss. Confirm gear web strength at stall, fatigue and face runout.'
    revised,=q.Solids()
    assert revised.isValid()
    f=out/(k+'.step')
    revised.exportStep(str(f))
    final,=cq.importers.importStep(str(f)).solids().vals()
    assert final.isValid() and abs(revised.Volume()-final.Volume())<.01
    print(k,final.Volume()/U**3,final.Volume()*rho/453592370.,flush=True)
    return dict(id=k,file=f.name,description=name,material=material,density=rho,subsystem='A07',link=link,keepContacts=True,pos=pos,rot=rot,review=review)
if __name__=='__main__':
    if len(sys.argv)==3:
        repo,out=map(Path,sys.argv[1:3])
        sys.path.insert(0,str(repo/'verification/onyx27/lean-step'))
        from fetch import extract
        a=b=out/'cache'
        extract(repo,a,['S1212','V21-G72'])
    else:
        a,b,out=map(Path,sys.argv[1:4])
    out.mkdir(parents=True,exist_ok=True)
    rows=[build(a,'S1212',out),build(b,'V21-G72',out)]
    (out/'manifest.json').write_bytes((json.dumps(rows,indent=2)+'\n').encode())
