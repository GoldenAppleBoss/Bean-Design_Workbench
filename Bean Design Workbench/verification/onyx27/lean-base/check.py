"""Independent checks on re-imported STEP. Run python check.py OUT after build.py."""
from pathlib import Path
import argparse
import json
from math import pi
import cadquery as cq
from build import (MM, LB, PARTS, LAYERS, LADDERS, MOTORS, LATCHES,
                   STRIPS, SPACERS, BEARERS, RISERS, placed, check_face, box)


def largest_face(s, coordinate):
    return min(sorted(s.Faces(),key=lambda f:-f.Area())[:2],key=coordinate)


def volume(q):
    return sum(v.Volume() for v in q.Solids())/MM**3


def screen(metrics, gross=156):
    # Local static screens. Gross is deliberately above the lean target to
    # include battery, bumpers and game piece. Do not equate bumper peak to ma.
    force = 5*gross
    e = 70e9/6894.757 # psi, minimum target modulus along structural grid ribs
    # Conservative static tray check on the pair of vertical stiffeners alone.
    # Two 0.12 x 0.235 in webs. Ignore flange stiffness. 14 lbf total.
    tray_I = 2*.120*.235**3/12
    # Rectangular strip plus one co-cured pan rib. No interbay continuity credit.
    t,h,p,b = .012,.128,3.6,.056
    c = (p*t*t/2 + b*h*(t+h/2))/(p*t+b*h)
    pan_I = p*t**3/12 + p*t*(c-t/2)**2 + b*h**3/12 + b*h*(t+h/2-c)**2
    # Original sandwich with the graphic layer fully bonded. Parallel axis
    # taken at the aluminium midplane slightly overstates original rigidity.
    old = 2*69*(.016**3/12+.016*.102**2) + 2.4*(.04**3/12+.04*.130**2)
    new = 2*95*(.009**3/12+.009*.124**2)
    panel_lb = sum(metrics[k]['afterLb'] for k in LAYERS)/2
    # Equal load to four pins, at the very tips. Blind bore conservatively
    # extended through the boss. Local fillets, rail rivets and impact contact
    # require their own proof. This is a sensitivity case for retention only.
    z = (pi/4)*(.18**4-.10**4)/.18
    root = force/4*(4.7425-3.9025)/z
    # Motor spacer, 10 N m and 5g simultaneous transverse load on a 1.2 lb
    # motor. Use the smaller 1.375 in bolt circle and thinnest plate throughout.
    fastener = 10*8.85075/1.375 + 1.2*5/2
    result = dict(
        grossLb=gross, inertiaLbf=force,
        latchBossNominalKsi=root/1000, latchNominalYieldRatio=68000/root,
        latchBossNominalYieldLbf=68000*z/.84,
        motorSpacerNominalBearingKsi=fastener/(.140*.190)/1000,
        motorSpineNominalNetKsi=fastener/(.140*(.470-.201))/1000,
        panelEachLb=panel_lb, panelStiffnessRatio=new/old,
        panelRequiredModulusGPa=95*old/new,
        panelOwn5gShearPsi=(5*panel_lb/2)/(10*.239),
        designCoreBondMassGM2=(72-52)*.239*.0254*1000/2,
        bellyGridSectionEIRatio=70*pan_I/(69*p*.032**3/12),
        bellyRivetBearingKsiAt7EqualReactions=force/(7*.125*.032)/1000,
        horizontalBattery5gLbf=14*5,
        batteryTrayStaticSagIn=14*7.7**3/(48*e*tray_I),
        trayToGridClearanceIn=1.972-1.858)
    assert result['batteryTrayStaticSagIn'] < result['trayToGridClearanceIn']
    assert min(result[k] for k in ['latchNominalYieldRatio','panelStiffnessRatio',
                                    'bellyGridSectionEIRatio']) > 1
    return result


def audit(root):
    shapes = {}
    manifest = {r['id']:r for r in json.loads((root/'manifest.json').read_bytes())}
    metrics = json.loads((root/'metrics.json').read_bytes())
    assert set(PARTS)==set(metrics)==set(manifest)
    for k,entry in manifest.items():
        s = placed(root/'cache',k)
        q = s if k in LADDERS else cq.importers.importStep(str(root/entry['file'])).solids().val()
        assert q.isValid() and abs(volume(q)-metrics[k]['afterIn3']) < 1e-6,k
        assert abs(volume(q)*.0254**3*entry['density']/LB - metrics[k]['afterLb']) < 1e-6,k
        shapes[k]=q
        if k in LAYERS:
            sign,start,thickness,*_ = LAYERS[k]
            b = q.BoundingBox()
            assert abs(b.ylen/MM-thickness) < 1e-6
            assert abs(sign*b.center.y/MM-start-thickness/2) < 1e-6
        elif k=='H0478':
            check_face(q,largest_face(s,lambda f:f.Center().z))
            assert len(largest_face(q,lambda f:f.Center().z).innerWires())==44
        elif k=='S0095':
            # Every original strap slot and screw through-hole remains.
            assert len(max(q.Faces(),key=lambda f:f.Area()).innerWires())==8
        elif k in MOTORS:
            face = max(q.Faces(),key=lambda f:f.Area())
            assert len(face.innerWires())==3
            for w in max(s.Faces(),key=lambda f:f.Area()).innerWires():
                assert any(w.BoundingBox().center.sub(u.BoundingBox().center).Length < 1e-4
                           or abs((w.BoundingBox().center-u.BoundingBox().center).Length
                                  -s.BoundingBox().zlen)<1e-4 for u in face.innerWires())
        elif k in LATCHES:
            check_face(q,largest_face(s,lambda f:f.Center().z))
    # Check the added material above the pan / below the tray against all
    # occupied envelopes inside each affected bay, including the strap returns.
    pan,deck = shapes['H0478'],shapes['S0095']
    keepouts = [box(-1.375,-.905,-1.585,1.585,2.06,2.15),
                box(.905,1.375,-1.585,1.585,2.06,2.15)]
    for side in (-1,1):
        keepouts += [box(11.55,17.10,side*4.95,side*6.99,1.75,2.126),
                     box(-13.0,18.1,side*13.25,side*14.25,1.75,3.75)]
    keepouts += [box(-13,-12,-9.925,9.925,1.75,3.75),
                 box(17.10,18.1,-9.925,9.925,1.75,3.75)]
    for obs in keepouts + [shapes[k] for k in SPACERS+BEARERS]:
        for slab in (pan,deck):
            assert volume(slab.intersect(obs)) < 1e-6
    assert volume(pan.intersect(deck)) < 1e-6
    for side in (-1,1):
        # All sleeve through-seats in the foam, 12 total. Nominal diameters.
        core = shapes['T0130' if side==1 else 'T0121']
        for i in range(6):
            bush = shapes[f'K{side}b{i}']
            assert volume(core.intersect(bush)) < 1e-6
    result = dict(solids=len(shapes), changed=len(shapes)-len(LADDERS),
                  localLoadScreens=screen(metrics))
    print(json.dumps(result,indent=2))
    return result


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('out',type=Path)
    audit(parser.parse_args().out)
