"""Check the lock travel in the full CAD at the settled extension index.

Run after impact.py --preview. Requires NumPy and python-fcl. The mast,
carriage and arm sit at the same settled reference used to cut the lock seats.
This is a rigid mesh check. Deflection, tolerance and approach to the hold
index require separate review. Distances in inches.
"""
import argparse
from collections import Counter
import math
from pathlib import Path

import numpy as np

from stroke import Scene, BASIS, CENTER
from clearance import section

H = 23.285887415744867
C = 18.45
ARM = .024749218953
HOME = -.16021326679624617


class Extended(Scene):
    def geometry(self, key):
        v, f = super().geometry(key)
        angles = set(self.parents(self.items[key][2]))
        if 'Arm' in angles or 'S1080s1carrier' in angles:
            angle = HOME-ARM
            pivot = (self.links['Arm']['center']-CENTER) @ BASIS.T
            m = np.array([[math.cos(angle),0,math.sin(angle)], [0,1,0],
                          [-math.sin(angle),0,math.cos(angle)]])
            v = (v-pivot) @ m.T + pivot
        return v + [self.travel[key] @ [H,C],0,0], f

    def offset(self, key):
        if not self.hold[key]:
            return 0.
        link = self.links[self.hold[key]]
        assert link['type']=='slide' and abs(link['axis'][1])==1
        return link['axis'][1] * link['stroke']

    def check_flats(self, key, socket):
        # Read both axial flanks in the parked slider and the engaged depth
        # of the matching slot. A chord across the shaft centre avoids all
        # lead-ins. These dimensions are below common drawing round-off.
        side = -np.sign(self.offset(key))
        x,y,z = (np.asarray(self.items[key][5])-CENTER) @ BASIS.T
        x += self.travel[key] @ [H,C]
        def edges(part,dy):
            marks=section(*self.geometry(part),0,(x,y+dy*side,z))
            nearest=sorted(marks,key=lambda u:abs(u-x))[:2]
            assert len(nearest)==2
            return np.sort(nearest)-x
        pin=edges(key,.100)
        pilot=edges(key.replace('Pin','Barrel'),.100)
        seat=edges(socket,-.057)
        assert np.allclose(pin,[-.096,.096],rtol=0,atol=.000001)
        gaps=(seat-pin)*[-1,1]
        free=(pilot-pin)*[-1,1]
        assert np.allclose(gaps,.0005,rtol=0,atol=.000001), (key,gaps)
        assert np.allclose(free,.00025,rtol=0,atol=.000001), (key,free)
        print(f'    Flat pilot play per side {free[0]:.7f} / {free[1]:.7f}, '
              f'seat play {gaps[0]:.7f} / {gaps[1]:.7f}')

    def check(self):
        boxes = self.bounds
        moving = {k for k in boxes if self.hold[k]}
        seats = {'F':('S0921','S0686'), 'M':('S0992','S0757'),
                 'S':('S1061','S0826'), 'A':('S1200','S1137')}
        stops, pins, count = Counter(), [], 0
        print('Lateral lock sweep, both directions, at settled full extension')
        for key in sorted(moving):
            a0, a1 = boxes[key]
            d = self.offset(key)
            prefix, station, part = key.split('-')
            socket = seats[station[0]][station[-1]=='N']
            for target,(b0,b1) in boxes.items():
                if target in moving and (self.hold[key]==self.hold[target] or target<key):
                    continue
                # Independent extension fractions give a full interval of
                # relative positions, including opposite or delayed actuation.
                other = self.offset(target)
                offsets = [0.,-d,other,other-d]
                lo, hi = min(offsets), max(offsets)
                sep = np.maximum(a0-b1-[0.,hi,0.],b0+[0.,lo,0.]-a1)
                if np.linalg.norm(np.maximum(0,sep))>.12:
                    continue
                count += 1
                endpoint = None
                if part=='End' and target==prefix+'-'+station+'-Keeper':
                    endpoint=0.
                    stops['release'] += 1
                if part=='Pin' and target==prefix+'-'+station+'-Barrel':
                    endpoint=-d
                    stops['engage'] += 1
                if endpoint is not None:
                    # These axial faces touch at their respective hard stops.
                    # Confirm the seat and guard against rubbing over all of
                    # the remaining stroke except its final 0.00005 inches.
                    assert self.distance(key,target,[0.,endpoint,0.])<.000002, (key,target)
                    if lo==endpoint:
                        lo += .00005
                    else:
                        assert hi==endpoint
                        hi -= .00005
                intervals = [(lo,hi)]
                minimum = float('inf')
                samples = 0
                while intervals:
                    x,y=intervals.pop()
                    t=(x+y)*.5
                    gap=self.distance(key,target,[0.,t,0.])
                    minimum=min(minimum,gap)
                    samples+=1
                    assert gap>.00001 and samples<2048, (key,target,t,gap,samples)
                    # Distance can decrease by at most the translated travel.
                    # Only subdivide intervals lacking a clearance certificate.
                    if gap <= .00001+.5*(y-x):
                        intervals.extend([(x,t),(t,y)])
                if part=='Pin' and target==socket:
                    gap = self.distance(key,target,[0.,-d,0.])
                    expected=.00050 if station[0] in ('F','M') else .00200
                    assert abs(gap-expected)<.00010, (key,socket,gap)
                    pins.append(key)
                    print(f'  {key:15} to {socket} seated mesh clearance {gap:.6f}')
                    if station[0] in ('F','M'):
                        self.check_flats(key,socket)
        print(len(moving),'moving parts on',len({self.hold[k] for k in moving}),'links')
        print(count,'candidate pairs,',len(pins),'seated pins,',
              stops['release'],'release and',stops['engage'],'engagement stops')
        assert len(moving)==36 and len(pins)==12
        assert stops==dict(release=12,engage=12)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('folder',type=Path)
    args=p.parse_args()
    Extended(args.folder).check()
