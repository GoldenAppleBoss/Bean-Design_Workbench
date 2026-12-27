"""Independent A08 geometry, weight and load screens for a rebuilt Onyx.
    python check-climb.py <onyx-r9.bin> <climb build folder> <baseline.csv>
Inputs in the build folder are emitted by climb.py. Uses the original
2f1e7cf audit CSV with columns ID, Group, Volume in3, Dry lb, Basis.
"""
from pathlib import Path
import csv, gzip, json, sys
from math import sqrt, pi, sin, cos, radians, hypot
import numpy as np

packed,folder,before=map(Path,sys.argv[1:4])
d=json.load(gzip.open(packed))
r={x[0]:x for x in d['items']}
changes=json.loads((folder/'manifest.json').read_text(encoding='utf-8-sig'))
vol=json.loads((folder/'climb-volume.json').read_text(encoding='utf-8-sig'))
original={z['ID']:(float(z['Volume in3']),float(z['Dry lb']))
          for z in csv.DictReader(before.open(encoding='utf-8-sig')) if z['Group']=='A08'}
mass={k:m for k,(_,m) in original.items()}
for change in changes:
    k=change['id']
    if change.get('remove'):
        assert k not in r
        del mass[k]
    else:
        assert r[k][7]==change['material'] and r[k][8]=='A08', k
        V=vol[k] if 'file' in change else original[k][0]
        mass[k]=V*25.4**3*change['density']/453592370
assert set(mass)=={x[0] for x in r.values() if x[8]=='A08'}
ids={base if j==1 else f'{base}-L{j:03d}' for base,n in
    {'T0018':138,'T0023':138,'T0029':122,'T0035':122}.items() for j in range(1,n+1)}
assert ids=={k for k in mass if '#25 single' in r[k][1] and 'Tsubaki RS25' in r[k][7]}
linkCAD=sum(mass[k] for k in sorted(ids))
for k in ids:
    mass[k]=.094/48
linkCatalog=.094*len(ids)/48
L=sum(v[1] for v in original.values())
b=25.4
out={'weight':dict(beforeLb=L,afterLb=sum(mass.values()),savedLb=L-sum(mass.values()),
        occurrences=len(mass),edits=len(changes),chainBeforeLb=linkCAD,chainCatalogLb=linkCatalog,
        sameBasisSavedLb=L-sum(mass.values())-linkCAD+linkCatalog,removed=sum(bool(c.get('remove')) for c in changes),
        added=len(set(mass)-set(original)),stepFiles=len(set(c['file']for c in changes if 'file' in c)))}
# Check full-revolution clearance of each enlarged segment against the installed
# home pose, bounding the shoulder plus torque laminate by one rectangular hull.
def world(q):
    k,n,l,m,c,p,a,*_=q
    v=np.array(d['mesh'][m][0]).reshape(-1,3)*.001
    for i,t in enumerate(a):
        j,h=(i+1)%3,(i+2)%3
        v[:,[j,h]]=v[:,[j,h]]@np.array([[cos(t),sin(t)],[-sin(t),cos(t)]])
    return v+p
bounds={}
for k,q in r.items():
    v=world(q)
    bounds[k]=(v.min(0),v.max(0))
def near(x,half):
    candidates=[]
    for k,(lo,hi) in bounds.items():
        if k.startswith('V28-LOW-') or k.startswith('V28-HIGH-') or k in ('S1312','S1421'):
            continue
        center=np.array([x,0,6.75])
        h=np.array([.505,half,.505])
        gap=np.maximum(np.maximum(lo-center-h,center-h-hi),0)
        candidates.append((float(np.linalg.norm(gap)),k))
    d,k=min(candidates)
    return dict(closest=k,lowerBoundIn=d)
out['shaftHome']={'Low':near(5.7,7.30),'High':near(-5.7,6.47)}
assert all(a['lowerBoundIn']>.05 for a in out['shaftHome'].values())
# V27 reported 1517 N max effective arm force, 86 Nm max arrest torque.
# Through the 2:1 low / 3:1 high cascade, divide tension across left/right.
# Use the farther return winding and nearest outboard support.
T=86e3
F=1517
mom=max((11.36-8.34)*b*F,(10.22-8.34)*b*1.5*F)
def polar(od,id):
    return pi*b**4*(od**4-id**4)/32
def drive(moment):
    def section(od,id):
        Z=polar(od,id)/(od*b)
        return dict(bendMPa=moment/Z,torsionMPa=T/(2*Z),vmMPa=hypot(moment,sqrt(3)*T/2)/Z)
    return dict(momentNm=moment/1e3,journal=section(.50,.25),spigot=section(.860,.784),
        tube=section(1.010,.870),bondCombinedMPa=hypot(moment,T/2)/(pi*(.430*b)**2*(1.80*b)))
out['winch']={
    'maxPoweredNm':7.09/366*45*60*.79,
    'reactionEnvelope':drive(mom),
    'static86NmBothDrums':drive(T*(11.36-8.34)/(.569*2)),
    'tubeToOriginalTorsionalStiffnessRatio':22*polar(1.01,.87)/(80*polar(.5,0)),
    'tubeToOriginalBendingStiffnessRatio':60*polar(1.01,.87)/(200*polar(.5,0))}
for v in (out['winch']['reactionEnvelope'],out['winch']['static86NmBothDrums']):
    assert v['journal']['vmMPa']<1500 and v['spigot']['vmMPa']<1500
    assert hypot(v['tube']['bendMPa']/400,v['tube']['torsionMPa']/180)<1
# Pivot bridge. Distinguish v27 measured output from steady 45 A demand.
angle=radians(20)
rp=.25*b/(2*sin(pi/16))
def pivot(t):
    # The reduced elastic modulus uses two like materials on the external gears.
    def gear(n,E,nu=.33):
        radius=n*b/(16*2)
        width=.309*b
        ft=t/radius
        R=radius*sin(angle)/2
        reduced=E/(2*(1-nu**2))
        pressure=sqrt(ft*reduced/(pi*R*width*cos(angle)))
        return dict(rootLewisMPa=ft/(width*(b/16)*pi*(.154-.912/n)),
            pitchHertzMPa=pressure,subsurfaceEstimateMPa=.62*pressure)
    return dict(torqueNm=t/1e3,inscribedAnnulusMPa=t*.25*b/polar(.500,.388),
        tensionPerChainN=t/(rp*2),gear28Ti=gear(28,114e3,.34),gear44Al=gear(44,71.7e3))
out['pivot']={
  'trace':pivot(43.004e3/(48/18)),'command45A':pivot(45*4.11e3/279*(5*3.5*5)*.72)}
cap=out['pivot']['command45A']
assert cap['inscribedAnnulusMPa']<480/sqrt(3)
assert cap['gear28Ti']['subsurfaceEstimateMPa']<828 and cap['gear44Al']['subsurfaceEstimateMPa']<480
# Stage 3 is the highest-torque annulus. 72T ring, 27T planet, 18T sun.
# Use 1.5 times ideal three-planet load as a load-sharing sensitivity.
def internal(t,ratio,n,planet,dp,width):
    R=n*b/dp/2
    r=planet*b/dp/2
    Rred=sin(angle)/(1/r-1/R)
    Ered=1/((1-.33**2)/71.7e3+(1-.30**2)/205e3)
    ft=t*(1-1/ratio)*1.50/(R*3)
    p=sqrt(ft*Ered/(pi*Rred*width*b*cos(angle)))
    return dict(toothN=ft,hertzMPa=p,subsurfaceEstimateMPa=.62*p)
cmd=cap['torqueNm']*1e3
out['annulus']={
    'first':internal(cmd/(5*3.5),5,72,27,45/(2*.5581),.191),
    'second':internal(cmd/5,3.5,60,18,42/(2*.6201),.261),
    'third':internal(cmd,5,72,27,45/(2*.5581),.317)}
assert all(a['subsurfaceEstimateMPa']<480 for a in out['annulus'].values())
# Tsubaki RS25 catalog. Allowable working limit only, no claim for impact.
rated=140*4.44822
out['chain']={'count':(138+122)*2,'allowedPerRowN':rated,'idealBridgeAtAllowableNm':2*rp*rated/1000,
              'staticTraceMargin':rated/out['pivot']['trace']['tensionPerChainN'],
              'sustainedStallMargin':rated/cap['tensionPerChainN']}
# J side pair under one hook's full reaction. Centered 0.177 in through hole.
A=b*b*.158*(.6-.177)
Z=b**3*.158*(.6**3-.177**3)/(6*.6)
out['hook']={'pairNominalMPa':F/2*(1/A+1.50*b/Z),
    'threadRootDoubleShearMPa':F/(2*pi*(.130*b)**2/4),
    'axisBearingMPa':F/(2*.164*.158*b**2),
    'sheavePinBearingMPa':F/(2*.118*.052*b*b)}
# Conservative constant net section cutting both pairs of walls at once.
# Upper bound on 5g inertia moment uses every moving A08 item's entire mass
# at its upper bound, including hardware on distal telescoping stages.
stages={}
for prefix,count in (('Low',3),('High',4)):
    links=[prefix]+[prefix+str(i) for i in range(1,count)]
    for i,link in enumerate(links):
        web=next(k for k in mass if r[k][2]==link and r[k][1]=='Windowed telescope web')
        ret=next(k for k in mass if r[k][2]==link and r[k][1]=='Perforated stage return')
        lo,hi=bounds[web]
        W,tw,h=hi-lo
        tr,D,_=bounds[ret][1]-bounds[ret][0]
        H=D+2*tw
        ww=W*.62+.003
        dr=D*.48+.003
        # Ignore full-thickness lands and end collars, count the reduced
        # wall alone, including its smaller distance from the neutral axis.
        innerW=W-2*tr
        tw=.034
        tr=.042
        W,H=innerW+2*tr,D+2*tw
        A=2*((W-ww)*tw+(D-dr)*tr)*b*b
        Iweak=b**4*((W-ww)*(H**3-D**3)+2*tr*(D**3-dr**3))/12
        Istrong=b**4*((D-dr)*(W**3-(W-2*tr)**3)+2*tw*(W**3-ww**3))/12
        netZ=min(2*Iweak/(H*b),2*Istrong/(W*b))
        M=[]
        for sign in (-1,1):
            root=lo[2] if i else 16.35
            M.append(sum(mass[k]*.45359237*5*9.80665*max(abs(z-root) for z in (bounds[k][0][2],bounds[k][1][2]))*b
                for k in mass if r[k][2] in links[i:] and sign*r[k][5][1]>0))
        stages[link]=dict(areaMM2=A,axialMPa=F/A,pinnedSegmentEulerN=pi*pi*120000*min(Iweak,Istrong)/(h*b)**2,
            stowedMoment5gNm=max(M)/1e3,stowedNominalBend5gMPa=max(M)/netZ)
out['stage']=stages
save=folder/'climb-screen.json'
save.write_text(json.dumps(out,indent=2)+'\n',encoding='utf8')
print(out['weight'],out['shaftHome'])
