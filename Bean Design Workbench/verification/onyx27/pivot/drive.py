"""Onyx deployment drive, native BREP in the home frame. Dimensions in inches.

python drive.py <workbench> <out> [lean-step dir]
The carrier is machined from the archived three-pin carrier pattern. All
threaded joints use nominal cylinders. Fit notes are carried on occurrences.
"""
from pathlib import Path
import sys, json, math
from math import sin, cos, sqrt, pi, atan, atan2, hypot, tan, acos, asin
import cadquery as cq

MM=25.4
STEEL=('4340 Q&T',7850,'#84929D')
ALLOY=('7075-T6',2810,'#BCC5CE')
BRONZE=('SAE 841',6800,'#C5A26C')
BOLT=('Alloy steel',7850,'#30363D')
STAINLESS=('17-4 PH',7800,'#BFC9D4')
AXES=[(-12.134270090912576,7.682221476290869),(-12.446770090912576,8.45474215203),
      (-12.417692875408086,9.287568040186072),(-12.284127220129973,10.110127861824944),(-12.36,10.94)]
COVER_BOLTS=[(-12.75,7.095),(-11.65,7.095),(-11.65,8.25),
             (-11.65,10.20),(-11.685,11.365),(-12.785,11.415)]
OUTPUT=(8.114720172649898,7.48)
PIVOT=AXES[-1]
N,DP,PA=20,24,math.radians(20)
PITCH=N/(2*DP)
BASE=PITCH*cos(PA)
ROOT=PITCH-1.25/DP
TIP=PITCH+1/DP
PLAY=.003
STEP=2*pi/N
GEARS=['H0802','H0878','DR-GEAR0-0','DR-GEAR1-0','DR-GEAR2-0']
GEAR_LINKS=['TrayInput','TrayIdler','GearA','GearB','Tray']

def rod(c,r,start,stop):
    assert stop>start
    x,z=c
    return cq.Solid.makeCylinder(MM*r,MM*(stop-start),(MM*x,MM*start,MM*z),(0,1,0))

def tube(c,od,bore,a,b):
    return rod(c,od/2,a,b).cut(rod(c,bore/2,a-.01,b+.01))

def hexagon(c,af,start,stop,upright=False):
    x,z=c
    r=af/sqrt(3)
    pts=[]
    for i in range(6):
        t=pi*i/3+(pi/6 if upright else 0)
        pts.append(cq.Vector((x+r*cos(t))*MM,start*MM,(z+r*sin(t))*MM))
    return cq.Solid.extrudeLinear(cq.Wire.makePolygon(pts,close=True),[],(0,(stop-start)*MM,0))

def mirror(shape,sign):
    return shape if sign>0 else shape.mirror('XZ')

def phases():
    # At each line of centers, the sum of the two tooth phase errors is a half pitch.
    angles=[0.]
    for (x,z),(a,h) in zip(AXES,AXES[1:]):
        assert abs(hypot(a-x,h-z)-2*PITCH)<1.e-7
        theta=atan2(h-z,a-x)
        angles.append((2*theta+pi-angles[-1]-STEP/2)%STEP)
    return angles

def profile(c,phase,y):
    """20 degree involute, circular tip and root, tangent cutter relief at the root."""
    x,z=c
    def pt(r,a):
        return cq.Vector((x+r*cos(a))*MM,y*MM,(z+r*sin(a))*MM)
    fillet=.009
    delta=asin(fillet/(ROOT+fillet))
    join=sqrt(ROOT*(ROOT+2*fillet))
    h=STEP/4-PLAY/(4*PITCH)+tan(PA)-PA
    tmax=sqrt((TIP/BASE)**2-1)
    edges=[]
    arc=cq.Edge.makeThreePointArc
    line=cq.Edge.makeLine
    def round_mid(a,s):
        center=a+s*delta
        t=a+s*(delta/2-3*pi/4)
        return pt(ROOT+fillet,center)+cq.Vector(MM*fillet*cos(t),0,MM*fillet*sin(t))
    for i in range(N):
        a=phase+i*STEP
        def flank(sign):
            # t=tan(pressure angle), involute function t-atan(t)
            return [pt(BASE*sqrt(1+t*t),a+sign*(h-t+atan(t)))
                    for t in [tmax*j/12 for j in range(13)]]
        left,right=flank(-1),flank(1)
        lo,hi=a-h,a+h
        edges.extend([
            arc(pt(ROOT,lo-delta),round_mid(lo,-1),pt(join,lo)),
            line(pt(join,lo),left[0]),cq.Edge.makeSpline(left),
            arc(left[-1],pt(TIP,a),right[-1]),cq.Edge.makeSpline(right[::-1]),
            line(right[0],pt(join,hi)),arc(pt(join,hi),round_mid(hi,1),pt(ROOT,hi+delta)),
            arc(pt(ROOT,hi+delta),pt(ROOT,a+STEP/2),pt(ROOT,lo+STEP-delta))])
    return cq.Wire.assembleEdges(edges)

def gear(i,phase):
    c=AXES[i]
    a,b=(10.198,10.362) if i<2 else (10.20,10.36)
    blank=cq.Solid.extrudeLinear(profile(c,phase,a),[],(0,MM*(b-a),0))
    bore=hexagon(c,.3755,a-.01,b+.01) if i in (0,4) else rod(c,.125 if i==1 else .094,a-.01,b+.01)
    return blank.cut(bore)

def screw(c,face,sign):
    # 10-32 x 1/2 in. Socket button head, nominal external diameter.
    shank=rod(c,.095,face-.5,face)
    barrel=rod(c,.1805,face,face+.025)
    cap=cq.Solid.makeCone(.1805*MM,.112*MM,.076*MM,(MM*c[0],MM*(face+.025),MM*c[1]),(0,1,0))
    return mirror(shank.fuse(barrel,cap).cut(hexagon(c,.125,face+.035,face+.112)),sign)

class Build:
    def __init__(self,out):
        self.out=out
        self.rows=[]
        self.solids={}
        self.weight={}
    def add(self,key,name,link,solid,stock,note):
        assert key not in self.solids
        mat,density,color=stock
        solids=solid.clean().Solids()
        assert len(solids)==1 and solids[0].isValid(),key
        p=self.out/(key+'.step')
        solids[0].exportStep(str(p))
        read=cq.importers.importStep(str(p)).solids().vals()
        assert len(read)==1 and read[0].isValid(),key
        assert abs(read[0].Volume()-solids[0].Volume())<.1,key
        self.solids[key]=read[0]
        self.weight[key]=read[0].Volume()*1.e-9*density/.45359237
        self.rows.append(dict(id=key,description=name,link=link,color=color,subsystem='A08' if key=='T0093' else 'A09',
                              file=p.name,material=mat,density=density,review=note,
                              pos=[0,0,0],rot=[0,0,0]))
    def end(self,tag,link,c,y,sign,washer_id=None,od=.55):
        self.add(washer_id or 'PIV-WASHER-'+tag,'Hardened thrust washer '+tag,link,
                 tube(c,od,.198,min(y,y+sign*.05),max(y,y+sign*.05)),STEEL,
                 'Face ground .050 thick. Seat on gear, spacer or link, clear of the spindle end.')
        self.add('PIV-SCREW-'+tag,'10-32 x 1/2 button socket screw '+tag,link,
                 screw(c,sign*y+.05,sign),BOLT,
                 'Nominal thread. Degrease and use removable threadlocker. Torque per screw supplier and witness mark.')
    def pivots(self):
        c=PIVOT
        inner=13.11122047244+.0625
        outer=inner+.375
        shoulder=12.880
        for side,sign in [('L',1),('R',-1)]:
            shaft=rod(c,.25,10.360,shoulder).fuse(hexagon(c,.375,10.201,10.360),
                     hexagon(c,.375,shoulder,outer-.001))
            shaft=shaft.cut(rod(c,.095,10.19,10.78),rod(c,.095,outer-.551,outer+.01))
            self.add('DR-PIN'+side+'-0','Ground dual-journal spindle '+side,'Tray',
                     mirror(shaft,sign),STEEL,
                     'Turn and grind .500 journals, mill both .375 AF ends in phase. Tap 10-32 x .55 deep both ends. Leave .001 clamp relief.')
            self.add('DR-LUG'+side+'-0','Shoulder spacer '+side,'Tray',
                     mirror(tube(c,.625,.438,shoulder,inner),sign),ALLOY,
                     'Face parallel to .29372 length. Round through bore clears .375 AF corners for axial shoulder preload.')
            if sign<0:
                self.add('DR-CAPR-0','Broached idle spindle thrust ring','Tray',
                         mirror(rod(c,.625/2,10.2,10.36).cut(hexagon(c,.3755,10.19,10.37)),sign),
                         STEEL,'Broach to .3755 AF. Inboard stop substitutes for gear at the passive end.')
            self.end(side+'-IN','Tray',c,sign*10.2,-sign,'DR-COLLAR'+side+'-0')
            self.end(side+'-OUT','Tray',c,sign*outer,sign)
    def train(self):
        for i,phase in enumerate(phases()):
            bore=['.3755 AF','.250 liner seat','.188 journal','.188 journal','.3755 AF'][i]
            self.add(GEARS[i], 'Deployment 20T 24DP gear, '+bore, GEAR_LINKS[i],gear(i,phase),STEEL,
                     '20 degree involute, .003 pair backlash. Clock to indexed home position. Harden and finish-grind tooth flanks. Confirm contact under load.')
        # The removable front wall carries the free ends of all three
        # idler journals. Blind seats trap the pins at assembly.
        y=9.900
        cap=cq.Workplane('XZ',origin=(0,10.365*MM,0)).center(-12.225*MM,9.255*MM).rect(1.53*MM,4.67*MM).extrude(.465*MM).edges('|Y').fillet(.145*MM).val()
        cap=cap.cut(rod((-11.35,9.22),.325,9.85,10.4))
        for i,c in enumerate(AXES):
            cap=cap.cut(rod(c,.481,10.191,10.390))
            if i in (0,4):
                cap=cap.cut(rod(c,.307,10.005,10.195))
            else:
                cap=cap.cut(rod(c,.094,10.012,10.20))
                pin=rod(c,.09375,10.015,10.545)
                k=['H0880','DR-PIN0-0','DR-PIN1-0'][i-1]
                self.add(k,'3/16 ground gear pin, supported at each end','Frame',pin,STEEL,
                    'Press in the .180 deep tower seat. Capture in slip-fit cover seat. Grind to fit .188 running bore, check end float.')
        for i,c in enumerate(COVER_BOLTS):
            cap=cap.cut(rod(c,.090,9.87,10.38))
            h=rod(c,.082,9.90,10.525).fuse(rod(c,.135,9.736,9.90))
            h=h.cut(hexagon(c,.140625,9.73,9.83))
            self.add('P33-CASE-BOLT-'+str(i),'8-32 x 5/8 socket screw, idler case','Frame',h,BOLT,
                'Full shank envelope. Thread into tower from inboard, install before adjacent rollers.')
        self.add('P33-CASE','Removable deployment gear housing and pin carrier','Frame',cap,ALLOY,
            'Machine 7075 from 1/2 stock, pocket to .174. Finish idler bores on the assembled tower datum. Verify side clearance, pin fit, end float and contact pattern.')
    def countershaft(self):
        c=AXES[0]
        body=rod(c,.25,10.362,12.900).fuse(hexagon(c,.375,10.199,10.362),
                    rod(c,.3125,12.9,13.058),hexagon(c,.5,13.058,13.161,True))
        body=body.cut(rod(c,.095,10.18,10.78),rod(c,.095,12.58,13.18))
        self.add('T0093','Tray input integral gear and chain spindle','TrayInput',body,STEEL,
                 'Insert from outside. .500 ground journal, .375 AF inboard gear, integral outboard .500 AF. Tap both ends 10-32 x .55 deep.')
        self.end('INPUT-IN','TrayInput',c,10.198,-1)
        self.end('INPUT-OUT','TrayInput',c,13.162,1,od=.68)
        # Separate seats permit service from either side after welding.
        self.rows.append(dict(id='H0877',remove=True))
        self.liners(c,'INPUT',10.365,12.625)
    def liners(self,c,tag,near,far):
        for i,y in enumerate((near,far)):
            self.add('PIV-BUSH-'+tag+'-'+str(i),'Oil bronze journal '+tag+' '+str(i),'Frame',
                     tube(c,.625,.502,y,y+.25),BRONZE,
                     'Nominal press seat, .625 OD x .250. Gauge .502 installed running bore and common axis after pressing.')
    def reducer(self,native):
        c=OUTPUT
        # Keep the three original planet centers. Match .139 ground pin lands at their press seats.
        pin_centers=[(e.arcCenter().x/MM,e.arcCenter().z/MM) for e in native.Edges()
                     if e.geomType()=='CIRCLE' and abs(e.radius()/MM-.07)<1.e-6 and abs(e.arcCenter().y/MM-11.30)<1.e-6]
        assert len(pin_centers)==3
        carrier=rod(c,native.BoundingBox().xlen/MM/2,11.222,11.30)
        for pos in pin_centers:
            carrier=carrier.cut(rod(pos,.0695,11.20,11.32))
        carrier=carrier.fuse(rod(c,.25,11.30,12.9),hexagon(c,.375,12.90,13.160))
        carrier=carrier.cut(rod(c,.095,12.58,13.18))
        self.add('T0335','Integral three-pin carrier and output spindle','H0796s1carrier',carrier,STEEL,
                 'One-piece turned blank. Press .139 planet pins into matched holes at original axes. Grind .500 journal, mill .375 AF, tap end 10-32 x .55.')
        self.rows.append({'id':'T0342','remove':True})
        adapter=rod(c,.3125,12.9,13.058).fuse(hexagon(c,.500,13.058,13.161,True))
        adapter=adapter.cut(hexagon(c,.3755,12.89,13.17))
        self.add('T0078','Broached output sprocket driver','Output796',adapter,STEEL,
                 'Slide .3755 AF bore over carrier end after bearing installation. .500 AF boss drives original 16T sprocket. Keep .001 washer relief.')
        self.end('OUTPUT','Output796',c,13.162,1,od=.68)
        r=.771689
        cap=rod(c,.84,11.012,11.480).fuse(rod(c,.375,11.48,12.88))
        cap=cap.cut(rod(c,r,11.00,11.212),rod(c,r-.060,11.212,11.305),rod(c,.259,11.305,12.90),
                    rod(c,.3125,11.305,11.555),rod(c,.3125,12.645,12.90))
        self.add('T0343','Registered reducer bearing end cover','Frame',cap,ALLOY,
                 'Fit .200 overlap pilot to final ring OD. Use cylindrical retaining compound and gauge coaxiality. Press bearings before fitting driver.')
        self.liners(c,'OUTPUT',11.305,12.645)

if __name__=='__main__':
    repo,out=map(lambda s:Path(s).resolve(),sys.argv[1:3])
    sys.path.insert(0,str(Path(sys.argv[3]) if len(sys.argv)>3 else Path(__file__).resolve().parents[1]/'lean-step'))
    from fetch import extract,placed
    out.mkdir(exist_ok=True,parents=True)
    if not all((out/'native'/(k+'.step')).is_file() for k in ['T0335','H0879']):
        extract(repo,out/'native',['T0335','H0879'])
    b=Build(out)
    b.pivots()
    # The archived 25-sided viewer bore intersects its pin. Re-tessellate
    # the actual sleeve at the same placement, with no change in diameter.
    b.add('H0879','Tray idler liner','TrayIdler',placed(out/'native','H0879'),
          ('Acetal',1410,'#263955'),'Source P0725. Preserve the .188 bore. Gauge running clearance after installation.')
    b.train()
    b.countershaft()
    b.reducer(placed(out/'native','T0335'))
    (out/'manifest.json').write_text(json.dumps(b.rows,indent=2)+'\n',encoding='utf8')
    print('Drive changes',len(b.rows),'New pounds',sum(b.weight.values()))
