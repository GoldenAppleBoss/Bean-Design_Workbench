"""Second operation on existing Roll 2 bearing cheeks and wrist servo decks.
Usage: python finish_webs.py assembled-manifest.json fresh-output-dir
"""
from pathlib import Path
import sys, json
import cadquery as cq

U=25.4
def tool(x,X,y,Y,z,Z,r,axis):
    box=cq.Workplane("XY").box((X-x)*U,(Y-y)*U,(Z-z)*U)
    return box.edges('|'+axis).fillet(r*U).val().translate(((x+X)*U/2,(y+Y)*U/2,(z+Z)*U/2))

def deck(shape):
    # Original recesses under the two tower weld strips retain .090 in
    # floors. The central window is entirely between the two servo rows.
    bays=[(-1.01,-.19,4.19,6.21,.16,.070),(-2.23,-.76,3.14,4.23,.16,.09),(.44,1.23,3.14,4.23,.16,.09),
          (.96,1.325,4.375,6.43,.115,.070),(-2.35,-2.146,4.375,6.43,.09,.070)]
    tools=[tool(x,X,y,Y,17.38,17.75-t,r,'Z') for x,X,y,Y,r,t in bays]
    result=shape.cut(*tools).clean()
    # All mounting holes, servo cutouts and entire upper and lower support faces retained except for two new outboard reliefs.
    cut=shape.cut(result)
    for f in shape.Faces():
        b=f.BoundingBox()
        if f.geomType()=='CYLINDER' and b.zlen>.245*U:
            assert cut.distance(f)>.095*U
    return result, 'Deepen undercut with .090 in floors under the tower welds, .070 in elsewhere. Two outboard recesses. Mill before welding and verify flatness and servo travel.'

def cheek(shape):
    # Right (tower) end: .085 in remaining inner floor and full-thickness
    # socket cap lands. Left: open the two original bays beside the middle rib.
    through=[(-6.21,-5.54,10.97,12.1,.14),(-5.39,-4.72,10.97,12.1,.14)]
    blind=[(-2.46,-1.77,10.955,12.755,.16),(-6.235,-4.70,10.565,10.84,.12)]
    tools=[tool(x,X,11.1,11.6,z,Z,r,'Y') for x,X,z,Z,r in through]
    tools.extend(tool(x,X,11.34,11.6,z,Z,r,'Y') for x,X,z,Z,r in blind)
    result=shape.cut(*tools).clean()
    removed=shape.cut(result)
    for x,z,r in [(-2.08,10.63,.31),(-2.08,13.08,.31),(-5.5145,12.8835,.642)]:
        safe=cq.Solid.makeCylinder(r*U,.41*U,(x*U,11.20*U,z*U),(0,1,0))
        assert removed.intersect(safe).Volume()<.001
    return result,'Keep original bearing, two bolt lands, .150 in full-height rib and .085 in inside floors. Open only the two adjacent under-bearing pockets through. Check bearing alignment and web deflection.'

def generate(source,out):
    rows={r['id']:r for r in json.loads(source.read_bytes())}
    out.mkdir(parents=True,exist_ok=True)
    changes=[]
    total=0
    for k,op,flip in [('V17R2P1',cheek,True),('V17R2P2',cheek,False),('V17K44_WMP_L1',deck,False),('V17K44_WMP_R1',deck,True)]:
        row=rows[k].copy()
        assert row['density']==2700 and row['pos']==row['rot']==[0,0,0]
        old,=cq.importers.importStep(str(source.parent/row['file'])).solids().vals()
        mirror=lambda s:s.mirror('XZ') if flip else s
        result,review=op(mirror(old))
        result=mirror(result)
        assert result.isValid() and len(result.Solids())==1 and result.cut(old).Volume()<.001
        name=k+'.step'
        result.exportStep(str(out/name))
        part,=cq.importers.importStep(str(out/name)).solids().vals()
        assert part.isValid() and abs(part.Volume()-result.Volume())<.01
        save=(old.Volume()-part.Volume())*2700/453592370
        assert save>0
        total+=save
        row.update(file=name,review=review,volume=part.Volume()/U**3)
        changes.append(row)
        print(k,save,flush=True)
    print('Total lb',total)
    (out/'manifest.json').write_text(json.dumps(changes,indent=1)+'\n')

if __name__=='__main__':
    generate(*map(Path,sys.argv[1:]))
