"""Reduced-mass Onyx side structures, jaw and fixed intake posts. Dimensions in inches."""
import sys, csv, json, math, re
from pathlib import Path
import cadquery as cq
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'lean-step'))
from fetch import placed,extract
U=25.4
out=Path(sys.argv[2]).resolve()
out.mkdir(exist_ok=True,parents=True)
cache=out/'cache'
base=Path(__file__).resolve().parent/'2f1e7cf.csv'
rows=[]
def xyz(*v):return tuple(U*a for a in v)
def pocket(x,X,y,Y,z,Z,r=.09,axis='Z'):
    q=cq.Workplane("XY").box(*xyz(X-x,Y-y,Z-z))
    if r:q=q.edges('|'+axis).fillet(r*U)
    return q.val().translate(xyz((X+x)/2,(Y+y)/2,(Z+z)/2))
def orig(key):return placed(cache,key)
def change(k,name,mat,rho,note,body=None):
    e=dict(id=k,description=name,material=mat,density=rho,review=note)
    if body is None:e['stockOnly']=True
    else:
        q=body.clean()
        assert len(q.Solids())==1 and q.isValid(),k
        q=q.Solids()[0]
        e.update(file=k+'.step',pos=[0,0,0],rot=[0,0,0],volume=q.Volume()/U**3)
        q.exportStep(str(out/e['file']))
        assert e['volume']>0
    rows.append(e)
def build():
    needs=['DR-MOUNTL-0','DR-MOUNTR-0','DR-FOOTL-0','DR-FOOTR-0','V17K44_WMP_R1','V17K44_WMP_L1','VIS-L01','VIS-R12','H0814']
    missing=[k for k in needs if not (cache/(k+'.step')).exists()]
    if missing:extract(sys.argv[1],cache,missing)
    for side in 'LR':
        def mirror(q):return q if side=='L' else q.mirror('XZ')
        k='DR-MOUNT'+side+'-0'
        q=mirror(orig(k))
        # Mill open from above and from the outside. Keep the uninterrupted
        # stop face (-11.955 to -11.915), bearing cheeks and both foot lands.
        tools=[
           pocket(-11.75,-11.00,12.05,13.22,11.94,14.15,.1),
           pocket(-12.71,-11.02,10.55,11.73,11.42,12.28,.12),
           pocket(-13.1,-12.61,10.77,12.43,7.06,10.16,.26,'X'),
           pocket(-11.33,-11.00,11.78,12.75,7.00,11.32,.146,'Y')]
        for t in tools:q=q.cut(t)
        change(k,'Windowed hinge tower with full stop land','6061-T6',2700,
            'Leave 0.15 in front flanges, 0.22 rear edge rails, full bearing seat and the original strap datum. Finish line bores and stow stops after joining.',mirror(q))
        k='DR-FOOT'+side+'-0'
        q=mirror(orig(k)).cut(pocket(-12.55,-11.58,10.75,12.43,6.2,6.9,.18))
        change(k,'Perimeter hinge saddle shoe','6061-T6',2700,'Maintain full contact under both ribs and the outer guide post. Verify saddle attachment before loading.',mirror(q))
        k='V17K44_WMP_'+side+'1'
        q=mirror(orig(k))
        # Underside recesses only. Keep the two tower welds, servo screw
        # rows, left and right deck ties and four corner pads full thickness.
        for x,X,y,Y in [(-1.01,-.19,4.19,6.21),(-2.23,-.76,3.14,4.23),(.44,1.23,3.14,4.23)]:
            q=q.cut(pocket(x,X,y,Y,17.38,17.631,.16))
        change(k,side+' ribbed SRS V2 deck','6061-T6',2700,'Underside relief only. Keep through holes and weld lands. Machine before tower fit-up.',mirror(q))
        k='VIS-L01' if side=='L' else 'VIS-R12'
        # Both cameras use the same back clearance. Keep the cap seat, grille
        # and side-contact lip unchanged, clamp only at the original pads.
        q=orig(k)
        for z in [14.00,16.28]:
            x,X=(10.18,12.21) if side=='L' else (-7.11,-5.08)
            q=q.cut(pocket(x,X,-16.50,-16.29,z,z+.60,.18,'Y'))
        change(k,'Relieved optical carrier '+side,'Quasi-isotropic CFRP',1550,
            'Mold stepped pad in balanced carbon/epoxy with continuous wraps at the return. Seal edges, isolate from frame and keep the grille and cap in metal.',q)
    k='H0814'
    q=orig(k)
    for a in [42,90,138,222,270,318]:
        x,z=-8.6466+.60*math.cos(math.radians(a)),7.2475+.60*math.sin(math.radians(a))
        q=q.cut(cq.Solid.makeCylinder(.206*U,1.44*U,xyz(x,5.09,z),(0,1,0)))
    change(k,'Six-web passive bearing support','6061-T6',2700,'Preserve bearing bore and two counterbored fastener lands. Drill 0.412 in on a 1.2 in circle.',q)
    def stock(keys,label,mat,density,note):
        for k in keys.split():change(k,label if label=='Roller' else label+' '+k,mat,density,note)
    cf='Quasi-isotropic CFRP'
    ti='Ti-6Al-4V'
    stock('DR-E248B4-0 DR-E248B21-0','Citrus cheek',cf,1550,
        '6 mm balanced carbon/epoxy with toughened woven outer plies. Keep bumper relief. Sealed slip fits and isolated bearing seats. Proof test edge impact and breakout.')
    stock('DR-E248B14-0 DR-E248B32-0','Side-drive guard',cf,1550,
        '1/16 in woven outer guard. Keep original mounting pattern. Seal cut edges, inspect for delamination after hits.')
    stock('DR-E248B18-0','Cross tube','CFRP tube',1550,'Roll wrapped axial and bias prepreg. Retain 1 in OD, 7/8 in bore and both stock end fittings. Isolate aluminum.')
    stock('S1210','Wrist bridge',cf,1550,'Balanced laminate with axial cap plies. Seal edges and lap bearing seats. Verify transverse compression and fit.')
    stock('S1249 S1285','Jaw hex slide',ti,4430,'Finish grind, wear coat sliding flats and lubricate against galling. Preserve threads and original pin bore.')
    stock('H0094 H0104 H0095 H0105 H0802 R0016','Ground journal',ti,4430,'Finish grind to original bearing fit. Use wear treatment on sliding contact and verify end retention.')
    stock('V006 V007','10-32 header tie',ti,4430,'Retain grip and thread. Use compatible anti-seize, verify thread preload separately.')
    stock('S1060 S1050 S0989 S0979 S0908 S0825 S0815 S0754 S0744 S0673','Redirect journal pin',ti,4430,
        'Retain the double-supported redirect fit. Hard finish at journal, verify pin bending, wear and free motion before loading.')
    stock('S2579 S2583 S2618 S2622','Roller','Acetal',1410,'Turn concentric from POM stock to original dimensions. Verify drive fit and belt tracking. No change to exposed tread.')
    stock('S1057 S1054 S1047 S1044 S0986 S0983 S0976 S0973 S0915 S0912 S0905 S0902 S0822 S0819 S0812 S0809 S0751 S0748 S0741 S0738 S0680 S0677 S0670 S0667',
        'Shoulder stud',ti,4430,'Ground shoulder with wear treatment, rolled threads and controlled lubricated preload. Verify journal shoulder deflection and fit.')
    stock('S1140 S1079 S0844 S1073 S1070 S1067 S1064 S0838 S0835 S0832 S0829',
        'Hex axle',ti,4430,'Maintain original flats, fillet transitions and retention. Check axial engagement and windup.')
    stock('B0088 B0060 B0074 B0046','Shaft extension',ti,4430,
        'Maintain engagement, bearing fits and shoulder runout. Isolate dissimilar metals and verify drive phase under torque.')
    stock('DR-E167B0-0 DR-E182B0-0','32T HTD5 9mm pulley','Acetal',1410,
        'Machine the original belt and flange profile in acetal. Preserve bore depth, clocking and retention. Test for tooth jump at peak tension.')
    stock('DR-E186B0-0 DR-E194B0-0 DR-E245B0-0','18T HTD5 9mm pulley','Acetal',1410,
        'Machine to existing HTD profile and hex. Keep motor pinion metallic. Test at load for web cracking and creep.')
    stock('DR-E248B23-0 DR-E248B24-0 DR-E248B26-0 DR-E248B31-0','Citrus roller pulley','Acetal',1410,
        'Retain the exact roller and hub fit in one-piece machined POM. Verify hex bearing pressure, concentricity, tension and torque transfer under a jam.')
    stock('DR-E248B12-0 S2354','Bias reinforced hollow hex','CFRP hollow hex',1580,
        'Closed mold axial and +/-45 degree prepreg over removable mandrel, woven bearing wraps, no cut load-bearing flats. Preserve original bore and radiused hex. Coupon torsion and loaded shaft tests required.')
    stock('V001','Punched indexer header','CFRP box tube',1580,'Drill and seal to original pattern. Maintain tie lengths, full bearing lands and isolate from hardware.')
    stock('V002 V003','Indexer hanger cheek',cf,1550,'Seal bores and edges. Preserve the shoulder and header stack, verify bearing press and tracking.')
    stock('S1234 S1270','Jaw timing pulley','Acetal',1410,'Keep bore and pulley profiles. Check tooth load, hub creep and backlash at stalled servo.')
    stock('S1223 S1259 H0826 H0828','32T jaw gear','Acetal',1410,'Machine to existing tooth module. Preserve bore, backlash and retention, verify servo stall mesh and root fatigue.')
    stock('S1241 S1277','Jaw drive sleeve','CFRP sleeve',1580,'Bias-reinforced laminate around original telescoping section. Seal and wear coat the inner flats. Measure torque, fit and wear through full travel.')
    # The original exporter assigned steel to the complete K43 plastic bearing,
    # including the two races. Keep the steel ball allowance on every ball.
    stock(' '.join('DR-E%dB0-0'%i for i in [162,174,177,213,157,183,184,191]),'6455K43 plastic bearing race','Acetal',1410,
        'Budget the two plastic races as POM. Balls carry the original steel allowance. Verify the exact assembly mass at receipt.')
    (out/'manifest.json').write_text(json.dumps(rows,indent=1)+'\n')
if __name__=='__main__':build()
