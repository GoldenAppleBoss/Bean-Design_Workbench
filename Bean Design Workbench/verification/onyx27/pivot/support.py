"""At each angle, route 100 percent of static intake weight through one arm.
This is a conservative one-sided screen. No friction credit for the clamp.
"""
from pathlib import Path
import json,math,sys
from loads import load
def main(mesh,ledger):
    case=load(mesh,ledger)
    W=case['movingLb']
    # Bound the original two-bolt pair alone, without credit for the rear three.
    # Signed projection of the two original Citrus holes about the spindle.
    a=(-12.29171747+12.36,14.75035193-10.94)
    b=(-11.50088891+12.36,16.08595851-10.94)
    pitch=math.dist(a,b)
    x,z=case['cgInRelativeToHinge']
    X,Z=x-(a[0]+b[0])/2,z-(a[1]+b[1])/2
    # Vector triangle inequality over the full stroke, direct shear +
    # a pure couple. Pressure uses actual .23622 plate, no guard credit.
    bolt=W*(.5+math.hypot(X,Z)/pitch)
    trayTorque=case['peakGravityLbIn']
    # Journal overhang starts at the center of the outside bearing.
    span=12.75-10.49
    over=(13.54872047244+13.17372047244)/2-12.75
    gearOver=10.49-10.28
    radial=case['gravity']['worstMeshLbf']/math.cos(math.radians(20))
    r1=radial*(1+gearOver/span)+W*over/span
    r2=W*(1+over/span)+radial*gearOver/span
    # Conservative independent peaks. Hex inscribed section, axial screw bore.
    J=math.pi*(.375**4-.190**4)/32
    M=max(W*over,radial*gearOver)
    bend=M*.375/J
    torsion=trayTorque*.1875/J
    result=dict(boltPitchIn=pitch,oneSideWeightLb=W,boltDemandLbf=bolt,
        boltThreadShearKsi=bolt/(math.pi*.196**2/4)/1000,
        compositeBearingKsi=bolt/(.23622*.25)/1000,bladeBearingKsi=bolt/(.375*.25)/1000,
        bladeNominalBendingKsi=6*trayTorque/(.225*3.0**2)/1000,
        journalSpanIn=span,overhangIn=over,innerBearingLbf=r1,outerBearingLbf=r2,
        peakProjectedBearingPsi=max(r1,r2)/(.5*.25),
        spindleNominalBendingKsi=bend/1000,spindleNominalVonMisesKsi=math.hypot(bend,math.sqrt(3)*torsion)/1000)
    assert pitch>1.55 and span>=2.26 and over<.612
    print(json.dumps(dict(drive=case,support=result),indent=2))
if __name__=='__main__':main(*sys.argv[1:])
