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
        for side,sign in [('L',1),('R',-1)]:
            shaft=rod(c,.25,10.360,12.655).fuse(hexagon(c,.375,10.201,10.360),
                     hexagon(c,.375,12.655,13.448))
            shaft=shaft.cut(rod(c,.095,10.19,10.78),rod(c,.095,12.87,13.46))
            self.add('DR-PIN'+side+'-0','Ground dual-journal spindle '+side,'Tray',
                     mirror(shaft,sign),STEEL,
                     'Turn and grind .500 journals, mill both .375 AF ends in phase. Tap 10-32 x .55 deep both ends. Leave .001 clamp relief.')
            self.add('DR-LUG'+side+'-0','Shoulder spacer '+side,'Tray',
                     mirror(tube(c,.625,.438,12.655,13.11122047244+.0625),sign),ALLOY,
                     'Face parallel to .51872 length. Round through bore clears .375 AF corners for axial shoulder preload.')
            if sign<0:
                self.add('DR-CAPR-0','Broached idle spindle thrust ring','Tray',
                         mirror(rod(c,.625/2,10.2,10.36).cut(hexagon(c,.3755,10.19,10.37)),sign),
                         STEEL,'Broach to .3755 AF. Inboard stop substitutes for gear at the passive end.')
            self.end(side+'-IN','Tray',c,sign*10.2,-sign,'DR-COLLAR'+side+'-0')
            self.end(side+'-OUT','Tray',c,sign*13.449,sign)
    def train(self):
        for i,phase in enumerate(phases()):
            bore=['.3755 AF','.250 liner seat','.188 journal','.188 journal','.3755 AF'][i]
            self.add(GEARS[i], 'Deployment 20T 24DP gear, '+bore, GEAR_LINKS[i],gear(i,phase),STEEL,
                     '20 degree involute, .003 pair backlash. Clock to indexed home position. Harden and finish-grind tooth flanks. Confirm contact under load.')
        for i in (2,3):
            c=AXES[i]
            pin=rod(c,.093,10.195,10.545).fuse(rod(c,.143,10.145,10.195))
            self.add('DR-PIN'+str(i-2)+'-0','Headed idler spindle '+str(i-2),'Frame',
                     pin,STEEL,'Ream tower for retaining fit on .186 spindle. Nominal seat shown. Press from gear side, use retaining compound and gauge end float.')
        c=AXES[1]
        # The .380 tower hole holds a shouldered stud. The idler is serviced from the inboard side.
        boss=rod(c,.19,10.365,10.545).fuse(rod(c,.09375,10.194,10.365)).cut(rod(c,.056,10.18,10.55))
        self.add('H0880','Tray idler stepped journal','Frame',boss,STEEL,
                 'Press and retain .380 register in tower. Ground .1875 journal. Tap 4-40 through for removable thrust screw.')
        head=rod(c,.056,10.194,10.5065).fuse(rod(c,.0915,10.082,10.194))
        # Thin washer bridges the .188 running bore. Account for its thickness under the head.
        head=head.cut(hexagon(c,.09375,10.07,10.14)).translate((0,-MM*.025,0))
        self.add('PIV-IDLER-WASHER','No. 4 idler thrust washer','Frame',tube(c,.268,.12,10.169,10.194),STEEL,
                 'Seat against end of spindle, clear of rotating sleeve and gear.')
        self.add('PIV-IDLER-SCREW','4-40 x 5/16 socket screw','Frame',head,BOLT,
                 'Use removable threadlocker. Check that idler floats between thrust faces.')
    def countershaft(self):
        c=AXES[0]
        body=rod(c,.25,10.362,12.900).fuse(hexagon(c,.375,10.199,10.362),
                    rod(c,.3125,12.9,13.058),hexagon(c,.5,13.058,13.161,True))
        body=body.cut(rod(c,.095,10.18,10.78),rod(c,.095,12.58,13.18))
        self.add('T0093','Tray input integral gear and chain spindle','TrayInput',body,STEEL,
                 'Insert from outside. .500 ground journal, .375 AF inboard gear, integral outboard .500 AF. Tap both ends 10-32 x .55 deep.')
        self.end('INPUT-IN','TrayInput',c,10.198,-1)
        self.end('INPUT-OUT','TrayInput',c,13.162,1,od=.68)
        # Thread envelope at the pilot, two wrench flats on a full shouldered steel barrel.
        support=rod(c,.3125,10.365,10.545).fuse(hexagon(c,.800,10.545,10.795),
                    rod(c,.375,10.795,12.88)).cut(rod(c,.259,10.35,12.90),
                    rod(c,.3125,10.565,10.815),rod(c,.3125,12.645,12.90))
        self.add('H0877','Threaded tray input bearing carrier','Frame',support,STAINLESS,
                 '5/8-24 male pilot in tapped tower. Seat hex shoulder against wall and secure with retaining compound. Line ream the two .625 seats.')
        self.liners(c,'INPUT',10.565,12.645)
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
    b.train()
    b.countershaft()
    b.reducer(placed(out/'native','T0335'))
    (out/'manifest.json').write_text(json.dumps(b.rows,indent=2)+'\n',encoding='utf8')
    print('Drive changes',len(b.rows),'New pounds',sum(b.weight.values()))
