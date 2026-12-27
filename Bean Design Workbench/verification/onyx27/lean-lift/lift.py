"""Build the Onyx lift revision. Run from an empty scratch directory:
python /path/to/lean-lift/lift.py /path/to/workbench
Follows the pinned lean-step baseline. Requires numpy, CadQuery and Shapely.
All dimensions in inches except the native STEP output in millimetres.
"""
from pathlib import Path
import sys
import math,numpy as np,cadquery as cq
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'lean-step'))
from fetch import placed
R=math.atan(.65)
O=(5.085,0,16.86525)
def xyz(*a):return tuple(x*25.4 for x in a)
def native(k):return placed('cache',k)
def home(q):return q.rotate((0,0,0),(0,1,0),-math.degrees(R)).translate(xyz(*O))
def local(q):return q.translate(xyz(*[-x for x in O])).rotate((0,0,0),(0,1,0),math.degrees(R))
def box(x,X,y,Y,z,Z):return cq.Solid.makeBox(*xyz(X-x,Y-y,Z-z),xyz(x,y,z))
def lb(t,rho=2810):return t.Volume()*rho/453592370
def point(a):return tuple(round(x/25.4,4) for x in a)
def bb(q):
 b=q.BoundingBox()
 return point([b.xmin,b.xmax,b.ymin,b.ymax,b.zmin,b.zmax])

import json,csv
import shapely as sh
rows=[]
def emit(k,q,name,review,material='7075-T651',*,sub='A05',**kwargs):
    q=q.clean(); parts=q.Solids()
    assert len(parts)==1 and parts[0].isValid(),(k,len(parts))
    filename=k+'.step'
    cq.exporters.export(parts[0],filename)
    check=cq.importers.importStep(filename).solids().vals()
    assert len(check)==1 and check[0].isValid() and abs(check[0].Volume()-q.Volume())<.01
    attrs=dict(id=k,file=filename,description=name,review=review,material=material,subsystem=sub,pos=[0,0,0],rot=[0,0,0])
    attrs.update(density=2810 if '7075' in material else 2700,keepContacts=True);attrs.update(kwargs);rows.append(attrs)
def pocket(poly,y0,y1,r=.09):
    v=poly.exterior.coords[:-1]
    w=cq.Wire.makePolygon([xyz(x,y0,z) for (x,z) in v],close=True)
    a=cq.Solid.extrudeLinear(w,[],xyz(0,y1-y0,0))
    return cq.Workplane('XY').newObject([a]).edges('|Y').fillet(r*25.4).val()
def carriage():
    for k,s in [('S0826',-1),('S1061',1)]:
        orig=native(k)
        q=orig if s==1 else orig.mirror('XZ')
        # Stock 0.8725 in through the upper web, .410 below. Keep pivot,
        # stepped pilot, entire actuator return and all lock seats.
        windows=[
          [(-7.16,14.78),(-5.69,14.73),(-6.99,16.64),(-7.16,16.64)],
          [(-6.74,16.65),(-5.44,14.73),(-4.82,16.35),(-5.5,16.65)],
          [(-5.14,14.73),(-3.95,14.69),(-4.5,16.13)],
          [(-4.25,16.09),(-3.68,14.63),(-2.17,15.12)],
          [(-3.44,14.37),(-3.06,12.76),(-2.02,14.90)],
          [(-2.67,12.29),(-.70,13.42),(-1.78,14.87)],
          [(-1.36,14.70),(-.68,13.78),(-.68,14.38)],
        ]
        for pts in (windows[:4] if s>0 else windows):
            q=q.cut(pocket(sh.Polygon(pts),6.83,8,.080))
        if s<0:q=q.mirror('XZ')
        emit(k,q,'Carriage | triangulated web, integral actuator return and lock seats' if s>0 else 'Carriage | triangulated web, integral shoe and lock seat',
            'Through-machine rounded windows from a single billet. Verify bearing shoulders, root, belt clearance and lock alignment under side load.')
        print(k,lb(orig),lb(q),lb(orig)-lb(q),flush=True)
def inner():
    for k,s in [('S0757',-1),('S0992',1)]:
        orig=local(native(k))
        q=orig if s==1 else orig.mirror('XZ')
        # Keep the full length T, corner lands and 0.068 in backing.
        # Verify dogs occupy only the lower wall outside the reliefs.
        for a,b in [(-11.12,11.12)]:
          for z,Z in [(.502,1.0),(-.9,-.502)]:
            cutter=box(a,b,7.492,7.726,z,Z)
            cutter=cq.Workplane('XY').newObject([cutter]).edges('|Z').fillet(.106*25.4).val()
            q=q.cut(cutter)
        if s<0:q=q.mirror('XZ')
        emit(k,home(q),'Inner mast | deep fluted shoulder with dog bores and shoe seat',
             'CNC mill two longitudinal 0.234 in flutes to 0.072 in minimum walls clear of the working T seat. Probe dog bores and guide fit.','7075-T6')
        print(k,lb(orig),lb(q),lb(orig)-lb(q),flush=True)

def cap(k,s,fixed):
    orig=local(native(k))
    q=orig if s==1 else orig.mirror('XZ')
    y=10.05 if fixed else 8.97
    z=2.015 if fixed else 2.064
    a=-3.60 if fixed else -10.26
    b=11.30
    c=y-.463
    d=y+.463
    # Fixed cap sits on a new continuous machined closing web over the
    # pulley route. The moving rail retains its original closing web.
    upper=q.intersect(box(-14,14,6,13,z,6))
    # A wider foot on the first moving stage brings its bond out over
    # both supporting walls. Raise the floor inside the existing envelope.
    lift=.017 if fixed else .026
    high=upper.cut(box(a-1,b+1,6,13,z-.1,z+lift))
    if not fixed:
        high=high.fuse(box(a,b,y-1.032,d,z+lift,z+lift+.046)).clean()
    else:
        high=high.fuse(box(a,b,c,y+2.41,z+lift,z+lift+.046)).clean()
    upper=high
    if fixed:
        lo=q.cut(box(-14,14,6,13,z-.005,6))
        lo=lo.fuse(box(a,b,c,d,1.980,z-.005)).clean()
    else:
        lo=q.cut(box(-14,14,6,13,z,6)).cut(box(a,b,c,d,z-.005,6)).clean()
    # Mill open side flanks clear of the guide jaws, follower bosses and
    # attachment feet. Retain 0.045 in walls and full roof and guide lands.
    for i,j in [(c-.015,c+.011),(d-.011,d+.015)]:
        steps=[(-9.28,-3.75,1.71),(-3.50,9.25,1.958)] if fixed else [(-9.28,9.25,1.955)]
        for u,v,h in steps:
            tool=box(u,v,i,j,.917,h)
            tool=cq.Workplane('XY').newObject([tool]).edges('|Y').fillet(.135*25.4).val()
            lo=lo.cut(tool)
    # Lighten the co-cured shell from the inside, keeping the wide sole and
    # transverse bulkhead. Each outer wall is .041, the central rib .046.
    if fixed:
        for u,v in [(c+.041,y+.40),(y+.46,y+1.389),(y+1.435,y+2.41-.041)]:
            upper=upper.cut(box(a-.1,b+.1,u,v,z+lift+.046,2.455-.041))
        for u,v in [(2.501,3.3545),(3.4005,4.30-.041)]:
            upper=upper.cut(box(2.3,b+.1,c+.041,d-.041,u,v))
    else:
        for u,v in [(z+lift+.046,3.3215),(3.3675,4.625-.041)]:
            upper=upper.cut(box(a-.1,b+.1,y-1.032+.041,y+.27-.041,u,v))
    film=box(a,b,c,d,z-.005,z+lift)
    common=dict(pos=[O[0],s*y,O[2]],rot=[0,-R,0],link='Frame' if fixed else 'Mast1')
    def centered(shape):
        return (shape if s==1 else shape.mirror('XZ')).translate(xyz(0,-s*y,0))
    emit(k,centered(lo),'Captured lift rail | integral closure, follower ears and dog seats',
      'Finish-machine the guide faces after bonding. Probe both dog bores, the follower holes and the end return.','7075-T6',**common)
    emit('BOX-'+k,centered(upper),'Co-cured ribbed torque box | '+('fixed' if fixed else 'first moving')+' lift stage',
      'Cure and trim over removable mandrels. Verify ply book, compression and panel buckling with shop coupons.',
      'IM7/8552 CFRP | 0, +/-45 and 90 degree balanced laminate',density=1600,keepContacts=False,color='#303238',**common)
    if fixed:
        # The High arm swings through the original lower heel. Machine the
        # paired recesses and expose both rectangular envelopes to collision.
        first=rows[-1]
        shell=cq.importers.importStep(first['file']).val()
        shell=shell.cut(box(-4,-2.4,-3,3,1.8,5)).cut(box(2.2,2.8,-3,3,2.455,5)).clean()
        assert len(shell.Solids())==1 and shell.isValid()
        cq.exporters.export(shell.Solids()[0],first['file'])
        first['contacts']=[4.45,s*.9735,2.2435,6.85,1.4365,.2115,7.05,0.,3.3775,4.25,.463,.9225]
    emit('BOND-'+k,centered(film),'Isolated structural lap | torque box to rail',
      'FPL preparation or validated equivalent and glass veil isolation. Fixture the full bond and inspect voids and edges before proof load.',
      '2216 B/A epoxy with glass isolation veil',density=1500,keepContacts=False,color='#BCC5CE',**common)
    if fixed:
        coat=cq.importers.importStep(rows[-1]['file']).val()
        coat=coat.cut(box(-4,-2.4,-3,3,1.8,5)).clean()
        assert len(coat.Solids())==1 and coat.isValid()
        cq.exporters.export(coat.Solids()[0],rows[-1]['file'])
        upper,film=shell,coat
    print(k,'saved',lb(orig)-lb(lo)-lb(upper,1600)-lb(film,1500),flush=True)

carbon='IM7/8552 CFRP | balanced laminate'
def stock(k,material=carbon,density=1600,note='Seal cut edges and glass-isolate dissimilar materials. Verify bolt bearing, bondline and crush under preload.'):
    rows.append(dict(id=k,stockOnly=True,material=material,density=density,description=raw[k][1].replace('WCP hoist cross tube · lowered','Hoist cross tube | molded carbon'),review=note))
def cut(k,fn,material='7075-T6',rho=2810,notes='Verify retained tension and bearing ligaments, shaft fit and clearance under load.'):
    o=native(k); q=fn(o)
    assert o.Volume()>q.Volume()
    v=list(map(float,raw[k][6:12]))
    p,r=v[:3],v[3:]
    q=q.translate(xyz(*[-x for x in p]))
    for j in range(2,-1,-1):
        if r[j]:q=q.rotate((0,0,0),tuple(np.eye(3)[j]),-math.degrees(r[j]))
    emit(k,q,raw[k][1]+' | relieved',notes,material,density=rho,pos=p,rot=r,sub=raw[k][2])
    print(k,round(lb(o,2700 if k!='S1082' else 2810)-lb(q,rho),4),flush=True)
def drum(q):
    x,X,y,Y,z,Z=bb(q)
    X=.5*(X+x);Z=.5*(z+Z)
    for i in range(8):
        a=math.tau*i/8
        q=q.cut(cq.Solid.makeCylinder(.209*25.4,40,xyz(X+.734*math.cos(a),y-.1,Z+.734*math.sin(a)),(0,1,0)))
    return q
def block(q):
    # Open the solid idler body from its upper face between the two
    # bearing cheeks. Leave the underside mounting flange uninterrupted.
    cutter=box(11.3,14.0,4.845,5.945,9.185,11.25)
    return q.cut(cutter)
def truss(q):
    # Trim both side skins except base, active bearing and reducer registers.
    x,X,y,Y,z,Z=bb(q)
    for i,j in [(y-.10,y+.052),(Y-.052,Y+.10)]:
        q=q.cut(box(11,14,i,j,2.53,7.85 if y>0 else 5.64))
    return q
def lower(q):
    # Keep the tube footprint and the existing feet. Machine a U pocket from below.
    x,X,y,Y,z,Z=bb(q)
    cutter=box(x+.24,X-.24,y+.19,Y-.19,z-.25,Z-.11)
    cutter=cq.Workplane('XY').newObject([cutter]).edges('|Z').fillet(.155*25.4).val()
    return q.cut(cutter)
def plate(q):
    x,X,y,Y,z,Z=bb(q)
    windows=([[(14.22,21.36),(15.94,20.78),(15.04,21.84)],
              [(16.11,20.80),(17.,20.51),(16.97,22.09)],
              [(16.15,22.77),(16.97,22.18),(16.96,23.43)],
              [(16.45,23.73),(17.02,24.06),(17.02,24.55)],
              [(14.32,23.11),(14.76,23.11),(14.77,23.67)]]
             if z>15 else
             [[(15.74,8.93),(17.,8.38),(16.98,9.38)],
              [(16.47,9.5),(17.04,9.69),(17.,10.69)],
              [(14.81,10.52),(15.93,10.92),(15.91,11.49)],
              [(16.21,11.68),(17.,11.57),(17.,12.43)]])
    for p in windows:q=q.cut(pocket(sh.Polygon(p),y-.15,Y+.15,.07))
    return q

def spokes(q):
    x,X,y,Y,z,Z=bb(q)
    # Offset each relief from the 45 degree radial drive spokes. Locate
    # from the eight original hole axes rather than the tooth discretization.
    side=max([f for f in q.Faces() if f.geomType()=='PLANE' and abs(f.normalAt().y)>.98],key=lambda f:f.Area())
    loc=[]
    for w in side.innerWires():
        a,b,c,d,e,f=bb(w)
        if abs(b-a-.55)<.005:loc.append([.5*(a+b),.5*(e+f)])
    assert len(loc)==8,loc
    ctr=np.mean(loc,axis=0)
    for u in loc:
        X,Z=(np.array(u)-ctr)/np.linalg.norm(np.array(u)-ctr)
        pts=[]
        for r,s in [(.475,-1),(1.255,-1),(1.255,1),(.475,1)]:
            t=s*(r*math.tan(math.pi/8)-.078/ math.cos(math.pi/8))
            pts.append(tuple(ctr+np.array([r*X-t*Z,t*X+r*Z])))
        q=q.cut(pocket(sh.Polygon(pts),y-.1,Y+.1,.110))
    return q

def main():
    from fetch import extract
    from impact import baseline
    import io
    global raw
    repo=Path(sys.argv[1]).resolve()
    keys='S0826 S1061 S0757 S0992 S0615 S0850 S0686 S0921 B0042 B0070 B0056 B0084 H0534 H0548 H0525 H0539 R0004 R0011 S0849 R0002 R0003 R0009 R0010'.split()
    extract(repo,Path('cache'),keys)
    data=baseline(repo,'src/crystal/r9-parts.csv').decode('utf-8-sig')
    head,*axis=csv.reader(io.StringIO(data))
    raw={a[0]:a for a in axis}
    carriage()
    inner()
    for i,k in enumerate(['S0615','S0850','S0686','S0921']):
        cap(k,(-1,1)[i%2],i<2)

    for k,(_,nm,sub,link,mat,*_) in raw.items():
        if sub!='A05': continue
        if nm in ('Redirect flange','Redirect hub sleeve'):
            stock(k,'POM-H acetal | natural',1430,'Machine the redirect out of matching acetal stock. Check bearing fits, tracking and hot-creep under belt preload.')
        if nm=='Guide ladder cap':stock(k)
    for k in ['H0557','S1081','S0612','S0847','S0610','S0845','H0531','H0545','H0558','H0559','H0530','H0544','S1083','S1146']:
        stock(k)
    for k in ['B0042','B0070','B0056','B0084']:cut(k,plate,carbon,1600,'Waterjet balanced laminate and finish ream the journal. Seal edges, isolate inserts and prove bearing and bolt preload.')
    for k in ['H0534','H0548']:cut(k,truss)
    for k in ['H0525','H0539']:cut(k,lower)
    for k in ['R0004','R0011']:cut(k,drum)
    cut('S0849',block)
    # Existing keyed shaft retains its full material around the 0.310 in through-bore.
    for k in ['R0002','R0003','R0009','R0010']:cut(k,spokes)
    for k in ('H0050','H0052','R0007','R0014'):
        stock(k)
    for k,(_,nm,sub,link,mat,*_) in raw.items():
        if sub!='A05':continue
        if nm=='Reel cheek':stock(k)
    assert len({r['id'] for r in rows})==len(rows)==97
    Path('lift.json').write_text(json.dumps(rows,indent=2)+'\n')
if __name__=='__main__':main()
