"""Check all new parts against the full released mesh along the elevator stroke.

Requires NumPy and python-fcl. Uses the full Workbench mesh, 95 samples
for each candidate pair, from slight travel below home to settled extension
plus overshoot. No claim of continuous collision detection. Hinge axes are
held at home, the dogs are released, and all belt teeth stay at home phase.
"""
from pathlib import Path
import sys

import fcl
import numpy as np

from stroke import Scene


def main(folder):
    model=Scene(folder)
    # Check the close wrap on both seated bearing flanges first.
    for a,b in [('S0921','S0977'), ('S0686','S0742')]:
        d=model.distance(a,b,[0.,0.,0.])
        print(f'{a} to {b} flange mesh gap {d:.6f} in')
        assert d>.0023
    pairs=list(model.broad(.001,23.35812))
    print(len(pairs),'candidate moving pairs, 95 samples each')
    assert len(model.items)==3546 and len(model.added)==94 and pairs
    print('The timing belt lands seat on the carriage. Travel extremities include padded stops.')
    found=[]
    for k,t,l,r,_ in pairs:
        v,w=model.resource(k),model.resource(t)
        v.setTranslation(np.zeros(3))
        contacts=[]
        for x in np.linspace(l,r,95):
            w.setTranslation(np.array([x,0.,0.]))
            if fcl.collide(v,w,fcl.CollisionRequest(),fcl.CollisionResult()):
                contacts.append(x)
        if contacts:
            if (k,t) in [('S0826','S0759'),('S1061','S0994')]:
                status='belt'
            elif k in ('S0826','S1061') and t.startswith(('IMP-G-Stop-','IMP-G-Pad-')):
                status='stop'
                assert all(x==l or x==r for x in contacts)
            else:
                status='review'
                found.append((k,t))
            print(f'{status:8} {k} {t}: {len(contacts)} sample(s), shifts {contacts[0]:.5f} to {contacts[-1]:.5f}')
    assert not found,found


if __name__=='__main__':
    main(Path(sys.argv[1]))
