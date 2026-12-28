"""Cut two load plates, two straight shear webs and a flush cap per side.
Usage: python tower.py <out>. In inches, stowed robot axes, STEP in mm.
"""
import sys,json
from pathlib import Path
import cadquery as cq
from drive import AXES, COVER_BOLTS, rod, tube, BRONZE

out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
rows=[]
def box(x,X,y,Y,z,Z):
    return cq.Solid.makeBox((X-x)*25.4,(Y-y)*25.4,(Z-z)*25.4,(x*25.4,y*25.4,z*25.4))
def plate(p,y,Y):
    return cq.Workplane('XZ',origin=(0,Y*25.4,0)).polyline([(x*25.4,z*25.4) for x,z in p]).close().extrude((Y-y)*25.4).val()
def add(key,solid,name,note,stock=('6061-T6',2700,'#BCC5CE')):
    part=(solid if side=='L' else solid.mirror('XZ')).clean()
    assert part.isValid() and len(part.Solids())==1 and part.Volume()>0
    part=part.Solids()[0]
    mat,rho,color=stock
    part.exportStep(str(out/(key+'.step')))
    rows.append(dict(id=key,description=name,link='Frame',subsystem='A09',file=key+'.step',
                     material=mat,density=rho,color=color,pos=[0]*3,rot=[0]*3,review=note))
    print(key,round(part.Volume()/25.4**3,4),round(part.Volume()*rho/453592370,5))

for side in 'LR':
    shaft=AXES[4]
    # Coped rear edge clears the existing jack pulley even before the saddle is installed.
    inner=box(-12.96,-10.71,10.365,10.615,6.595,11.59)
    inner=inner.cut(rod(shaft,.3125,10.33,10.64),
                    rod((-11.35,9.22),.706,10.33,10.64),
                    box(-11.35,-10.65,10.33,10.64,8.514,9.926))
    if side=='L':
        inner=inner.cut(rod(AXES[0],.3125,10.33,10.64),
                        *[rod(c,.09375,10.33,10.545) for c in AXES[1:4]],
                        *[rod(c,.082,10.33,10.64) for c in COVER_BOLTS])
    add('DR-MOUNT'+side+'-0',inner,'Inboard pivot plate, 1/4 x 2-1/4',
        'Saw to 4.995. Line bore both main seats together. On left line bore both .625 input seats. Ream idler seats for retaining fit.')
    outer=plate([(-12.96,6.595),(-10.71,6.595),(-10.71,10.9),(-9.21,11.905),(-9.21,13.905),(-9.96,13.905),(-12.96,11.59)],12.625,12.875)
    outer=outer.cut(rod(shaft,.3125,12.6,12.9))
    if side=='L':
        outer=outer.cut(rod(AXES[0],.3125,12.6,12.9))
    add('P31-OUT-'+side,outer,'Outboard pivot plate, 1/4 x 3-3/4',
        'Saw to 7.310 and miter the upper edge. Left plate takes the second input bushing. Line bore both input seats in the same setup.')
    for name,lo,hi,y in [('FRONT',-12.96,-12.835,10.615),('REAR',-10.835,-10.71,11.0)]:
        add('P31-'+name+'-'+side,box(lo,hi,y,12.625,6.595,11.59),
            ('Front' if name=='FRONT' else 'Rear')+' shear web, 1/8 in sheet',
            'Straight cut sheet, 4.995 tall. Weld along contacting edges to the upright plates, sole and cap. Rear web set back at pulley.')
    add('P31-CAP-'+side,box(-12.96,-10.71,10.365,12.625,11.59,11.6525),
        'Pivot tower cap, 1/16 in sheet','2.250 x 2.260. Stitch weld flush to uprights and both webs before final line boring.')
    add('P31-STOP-'+side,box(-9.96,-9.21,12.875,13.5,11.905,13.905),
        'Stow abutment, 5/8 x 3/4 solid bar','Cut 2.000. Weld along rear edge and ends to outer plate. Keep arm sweep free of bead. Finish the two stop faces together.')
    for key,start in [('DR-BUSH'+side+'-0',10.365),('P30-OUT-'+side,12.625)]:
        add(key,tube(shaft,.625,.502,start,start+.25),'Pivot plain bearing 1/2 x 5/8 x 1/4',
            'Press only after joining and line boring. Gauge .502 installed bore and seat both ends flush.',('SAE 841 bronze',6600,'#C5A26C'))
(out/'manifest.json').write_text(json.dumps(rows,indent=1)+'\n',encoding='utf8')
