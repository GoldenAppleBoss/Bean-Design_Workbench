"""Rebuild-independent fit check against the edited viewer and BREP gears.

python check.py <drive output> <onyx-r9.bin>
Requires python-fcl, numpy, CadQuery and shapely.
"""
from drive import *
import numpy as np, gzip, fcl
from shapely.geometry import Polygon
from shapely.affinity import rotate

def point_profile(solid,c):
    # Recover the manufactured 2D profile from the exported gear blank.
    top=max(solid.Faces(),key=lambda f:f.Area())
    outer=top.outerWire()
    assert len(outer.Edges())==160
    p=[]
    for edge in outer.Edges():
        n=26 if edge.geomType()!='LINE' else 1
        s=np.array([q.toTuple() for q in edge.positions([i/n for i in range(n+1)])])[:,[0,2]]/MM
        p.append(s)
    # Edges returned by TopExp need not be wire ordered.
    pts=[p.pop(0)]
    while p:
        a=pts[-1][-1]
        j,rev=min(((j,k) for j in range(len(p)) for k in (0,-1)),key=lambda jk:np.linalg.norm(a-p[jk[0]][jk[1]]))
        s=p.pop(j)
        if rev:s=s[::-1]
        assert np.linalg.norm(s[0]-a)<1.e-6
        pts.append(s)
    poly=Polygon(np.vstack([s[:-1] for s in pts])-np.array(c))
    assert poly.is_valid
    return poly

def tooth_test(out):
    paths=[]
    for i,key in enumerate(GEARS):
        solid=cq.importers.importStep(str(out/(key+'.step'))).val()
        paths.append(point_profile(solid,AXES[i]))
    from shapely.affinity import translate
    # Cover both directions through more than one pitch. Backlash checked by moving
    # ONLY the driven member in each pair to test which side can transmit torque.
    records=[]
    for i in range(4):
        center=np.subtract(AXES[i+1],AXES[i])
        u,v=paths[i:i+2]
        clr=[]
        for theta in np.linspace(0,STEP,73):
            p=rotate(u,theta,origin=(0,0),use_radians=True)
            def mate(offset):
                return translate(rotate(v,-theta+offset,origin=(0,0),use_radians=True),*center)
            clr.append(p.distance(mate(0)))
            assert clr[-1]>.001
            assert p.intersects(mate(.00165/PITCH)) and p.intersects(mate(-.00165/PITCH))
        records.append(dict(pair=GEARS[i:i+2],minIn=min(clr),maxIn=max(clr)))
    return dict(samplesPerPair=73,approachTravelIn=.00165,flanks=records,
                nominalContactRatio=(2*sqrt(TIP**2-BASE**2)-2*PITCH*sin(PA))/(pi/DP*cos(PA)))

def rigid(axis,theta):
    r=np.eye(3)
    j,k=(axis+1)%3,(axis+2)%3
    r[j,j]=r[k,k]=cos(theta)
    r[j,k]=sin(theta)
    r[k,j]=-sin(theta)
    return r

def assembly(out,viewer):
    d=json.load(gzip.open(viewer))
    manifest=json.loads((out/'manifest.json').read_bytes())
    edited={r['id'] for r in manifest if 'file' in r}
    rows={r[0]:r for r in d['items']}
    assert not {r['id'] for r in manifest if r.get('remove')}&rows.keys()
    assert edited<=rows.keys()
    assert rows['H0796'][1]=='Kraken X44 Tray'
    assert d['followers']['H0796s1carrier']==['Output796',1]
    assert d['followers']['Output796']==['TrayInput',1]
    assert d['followers']['TrayInput']==['Tray',1]
    assert d['followers']['TrayIdler']==['Tray',-1]
    for tag,c in zip(GEAR_LINKS,AXES):
        assert np.linalg.norm(np.array(d['links'][tag]['center'])[::2]-c)<1.e-6
    xyz={}
    objects={}
    ext={}
    for k,r in rows.items():
        v=np.asarray(d['mesh'][r[3]][0]).reshape(-1,3)*.001
        for axis,angle in enumerate(r[6]):
            if angle:v=v@rigid(axis,angle)
        v+=r[5]
        xyz[k]=v
        ext[k]=(v.min(0),v.max(0))
    def body(k):
        if k not in objects:
            verts=xyz[k]
            faces=np.asarray(d['mesh'][rows[k][3]][1]).reshape(-1,3)
            b=fcl.BVHModel()
            b.beginModel(len(verts),len(faces))
            b.addSubModel(verts,faces)
            b.endModel()
            objects[k]=fcl.CollisionObject(b)
        return objects[k]
    def dist(k,q):
        return fcl.distance(body(k),body(q),fcl.DistanceRequest(),fcl.DistanceResult())
    def pair(k,q):
        return tuple(sorted((k,q)))
    # Intentionally seated faces and nominal threaded interfaces. Positive
    # clearance and unloaded gears are checked separately from these contacts.
    seats=set()
    def group(k,*keys):
        seats.update(pair(k,q) for q in keys)
    for side in 'LR':
        tail=side+'-0'
        cap='DR-CAPR-0' if side=='R' else 'DR-GEAR2-0'
        group('DR-PIN'+tail,cap,'DR-LUG'+tail,'PIV-SCREW-'+side+'-IN','PIV-SCREW-'+side+'-OUT')
        group('DR-COLLAR'+tail,cap,'PIV-SCREW-'+side+'-IN')
        group('DR-LINK'+tail,'DR-LUG'+tail,'PIV-WASHER-'+side+'-OUT')
    group('DR-MOUNTL-0','DR-PIN0-0','DR-PIN1-0','H0880','PIV-BUSH-INPUT-0')
    group('T0093','H0802','T0077','PIV-SCREW-INPUT-IN','PIV-SCREW-INPUT-OUT')
    group('H0802','PIV-WASHER-INPUT-IN')
    group('T0077','PIV-WASHER-INPUT-OUT')
    group('P31-OUT-L','PIV-BUSH-INPUT-1')
    group('H0879','H0878')
    group('DR-MOUNTL-0','P33-CASE')
    # Shared flush corner only. Verify both separating planes explicitly.
    assert abs(ext['P33-CASE'][1][1]-ext['P31-CAP-L'][0][1])<1.e-6
    assert abs(ext['P33-CASE'][1][2]-ext['P31-CAP-L'][0][2])<1.e-6
    group('P31-CAP-L','P33-CASE')
    for i in range(len(COVER_BOLTS)):
        group('P33-CASE-BOLT-'+str(i),'DR-MOUNTL-0','P33-CASE')
    group('T0335','T0337','T0339','T0341','T0078','PIV-SCREW-OUTPUT')
    group('T0343','T0334','PIV-BUSH-OUTPUT-0','PIV-BUSH-OUTPUT-1')
    group('T0076','T0078','PIV-WASHER-OUTPUT')
    for end in ('INPUT-IN','INPUT-OUT','OUTPUT','L-OUT','R-OUT'):
        group('PIV-SCREW-'+end,'PIV-WASHER-'+end)
    checked={}
    for k in sorted(edited):
        a,b=ext[k]
        for q,(c,h) in ext.items():
            if k==q or (q in edited and q<k) or np.any(a>h+.006) or np.any(c>b+.006):continue
            checked[pair(k,q)]=dist(k,q)
    for p in seats:
        assert checked[p]<.00006,(p,checked[p])
    # Check both the original sleeve bore and the re-tessellated installed fit.
    c=np.asarray(AXES[1])
    liner=cq.importers.importStep(str(out/'native'/'H0879.step')).val()
    bore=min(e.radius()/MM for e in liner.Edges() if e.geomType()=='CIRCLE')
    assert np.linalg.norm(xyz['H0879'][:,::2]-c,axis=1).min()>.09399
    stud=np.linalg.norm(xyz['H0880'][:,::2]-c,axis=1)
    clearance=bore-stud[(xyz['H0880'][:,1]<10.364)].max()
    assert clearance>.00024,clearance
    assert checked[pair('H0879','H0880')]>.0002
    for p,val in checked.items():
        if p in seats:continue
        assert val>0,(p,val)
    for i in range(2):
        assert abs(checked[pair(f'PIV-BUSH-INPUT-{i}','T0093')]-.001)<.00006
    for i in range(4):
        assert .001<checked[pair(*GEARS[i:i+2])]<.0018
    for side in 'LR':
        for part in ('DR-BUSH'+side+'-0','P30-OUT-'+side):
            assert abs(checked[pair(part,'DR-PIN'+side+'-0')]-.001)<.00006
        assert abs(checked[pair('DR-LINK'+side+'-0','DR-PIN'+side+'-0')]-.00025)<.00002
        assert max(abs(xyz['PIV-SCREW-'+side+'-OUT'][:,1]))<13.70
    for key in ('H0880','DR-PIN0-0','DR-PIN1-0'):
        assert abs(checked[pair('P33-CASE',key)]-.00025)<.00002
    for key in GEARS:
        assert checked[pair('P33-CASE',key)]>.006
    return dict(driveParts=len(edited),neighborsAfterBroadPhase=len(checked),seats=len(seats),
                idlerNominalRadialClearanceIn=clearance,unexpectedStowedContacts=0)

if __name__=='__main__':
    out=Path(sys.argv[1])
    print(json.dumps(dict(assembly=assembly(out,sys.argv[2]),gears=tooth_test(out)),indent=2))
