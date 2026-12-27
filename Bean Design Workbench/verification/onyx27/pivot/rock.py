"""Simple pivot saddle reaction screen. Inputs onyx-r9.bin, mass.json.
The load split is hypothetical. Test joint capacity separately.
"""
import sys,math,json,hashlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'pivot'))
from loads import load

def screen(model,mass):
    assert json.loads(Path(mass).read_bytes())['sha']==hashlib.sha256(Path(model).read_bytes()).hexdigest()
    a=load(model,mass)
    w=a['movingLb']
    x,z=a['cgInRelativeToHinge']
    x-=12.36
    z+=10.94
    lane=13.11122047244+.0625+.375/2  # midplane of the 3/8 in pivot arm
    # One arm can react the full tray demand. The opposite side can help.
    # Ignore both cross-tube sharing and tower self weight here.
    g0=dict(trayWeightLbf=w,peakGravityInLb=a['peakGravityLbIn'],
            worstScrewCoupleLbf=(a['peakGravityLbIn']+w*.61)/.5)
    def plate(M,b,t):
        return dict(rollBendingKsi=6*M/(b*t*t)/1000,
                    bendingInertiaIn4=b*t**3/12)
    c={}
    for n in (1,2):
        W=w/n
        F=W*5
        # Horizontal base load in the stowed condition, each axis
        # evaluated separately. Static equilibrium excludes impact response.
        roll=F*(z-6.220)+W*abs(13.75-lane)
        pitch=F*(z-6.220)+W*abs(x+11.75)
        # Two 1/8 fillets, throat .0884. Effective lengths 1.70 each
        # at |Y|=10.615 (weld inside) and 12.875 (outside).
        L,t,span=1.70,.125/math.sqrt(2),2.26
        mj=F*(z-6.595)
        offset_x,offset_y=abs(x+11.835),abs(lane-11.745)
        A=2*L*t
        # Uniform direct and linear moment demand on a line group.
        normal=W/A+math.hypot(mj*3/(t*L**2),mj/(t*L*span))+W*(offset_x*3/(t*L**2)+offset_y/(t*L*span))
        yaw=F*math.hypot(offset_x,offset_y)
        J=A*((span/2)**2+L*L/12)
        shear=F/A+yaw*math.hypot(span/2,L/2)/J
        c[n]=dict(rollMomentInLb=roll,pitchMomentInLb=pitch,
                  priorUnsupportedBridge=plate(roll,1.85,.125),integratedBase=plate(roll,2.25,.375),
                  foreAftScrewCoupleLbf=pitch/.50,
                  lateralEdgeReactionPerScrewLbf=roll/(2*.148),
                  lineWeldNormalEnvelopeKsi=normal/1000,
                  lineWeldShearEnvelopeKsi=shear/1000)
    return dict(gravity=g0,stowed5gByActiveTowerCount=c)
if __name__=='__main__':
    print(json.dumps(screen(*sys.argv[1:3]),indent=2))
