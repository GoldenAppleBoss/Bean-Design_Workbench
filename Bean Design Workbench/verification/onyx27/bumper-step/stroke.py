"""Screen moving braces and hold mechanisms against the packed home-pose CAD.

All clearances are in inches. Read the actual mesh indices and transforms;
the auxiliary match mesh is not used. The carriage advances 18.45 in along
the rail, followed by equal travel of both mast slides. The tiny independent
end-stop margins are admitted conservatively. Hinge angles are held at home.
"""
import argparse
import json
from pathlib import Path
from collections import defaultdict
import numpy as np

# The public directory keeps the shared mesh reader one level above this file.
import sys
if (Path(__file__).resolve().parent.parent/'clearance.py').is_file():
    sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
from clearance import read_cad, rotation

RAIL = np.array((1., 0., .65))/np.hypot(1,.65)
BASIS = np.array([RAIL,[0,1,0],np.cross(RAIL,[0,1,0])])
CENTER = np.array([5.085,0.,16.86525])


def interval(pair, high):
    # Reachable relative slide displacements of two bodies, any order.
    m, c = pair
    q = [m*x + c*y for x in (0., high) for y in (-.484,18.494)]
    return min(q), max(q)


class Scene:
    def __init__(self, folder):
        self.data, self.source = read_cad(folder/'onyx-r9.bin')
        self.items = {r[0]:r for r in self.data['items']}
        self.links = self.data['links']
        self.added = {r['id'] for r in json.loads((folder/'plan.json').read_bytes())['edits']}
        self.resources = {}
        self.travel, self.hold, self.bounds = {}, {}, {}
        for key, row in self.items.items():
            chain = list(self.parents(row[2]))
            self.travel[key] = np.array([sum(l in chain for l in ['Mast1','Mast2']), int('Carriage' in chain)])
            self.hold[key] = next((l for l in chain if l.startswith('Hold')), None)
            v,_ = self.geometry(key)
            self.bounds[key] = (v.min(0),v.max(0))

    def parents(self, link):
        while link:
            yield link
            link = self.links[link]['parent']

    def geometry(self,key):
        _,_,_,m,_,pos,r,*_ = self.items[key]
        packed = self.source[m]
        split = packed.index(b'],[')
        p = np.fromstring(packed[2:split],sep=',').reshape(-1,3)
        v = (p*.001 @ rotation(r).T + pos-CENTER) @ BASIS.T
        faces = np.fromstring(packed[split+3:].rstrip(b']'),dtype=np.int32,sep=',')
        return v,faces.reshape(-1,3)

    def resource(self, key):
        import fcl
        if key not in self.resources:
            v,f = self.geometry(key)
            body = fcl.BVHModel()
            body.beginModel(len(f),len(v))
            body.addSubModel(np.ascontiguousarray(v),f)
            body.endModel()
            self.resources[key] = fcl.CollisionObject(body)
        return self.resources[key]

    def broad(self, threshold, high):
        seen=set()
        for a in sorted(self.added):
            a0, a1 = self.bounds[a]
            for b in self.items:
                if a==b or (b,a) in seen:
                    continue
                d = self.travel[b]-self.travel[a]
                if not d.any():
                    continue
                low, up = interval(d, high)
                b0, b1 = self.bounds[b]
                sep = np.maximum(a0-b1-[up,0,0],b0+[low,0,0]-a1)
                gap = np.linalg.norm(np.maximum(0,sep))
                if gap <= threshold:
                    seen.add((a,b))
                    yield a,b,low,up,gap

    def distance(self,a,b,offset):
        import fcl
        left,right = self.resource(a),self.resource(b)
        left.setTranslation(np.zeros(3))
        right.setTranslation(np.array(offset))
        return fcl.distance(left,right,fcl.DistanceRequest(),fcl.DistanceResult())

    def sweep(self,a,b,l,h,epsilon,max_steps):
        # Distance changes by at most the magnitude of relative translation.
        # Each midpoint sample certifies its entire open interval when its
        # distance exceeds half the interval plus the requested clearance.
        intervals = [(l,h)]
        steps = 0
        closest = (float('inf'),0.)
        while intervals:
            lo, hi = intervals.pop()
            s = .5*(lo+hi)
            v = self.distance(a,b,[s,0.,0.])
            steps+=1
            closest=min(closest,(v,s))
            if v <= epsilon:
                return 'review',*closest,steps
            if steps>=max_steps:
                return 'unresolved',*closest,steps
            if v <= epsilon+.5*(hi-lo):
                intervals.extend([(s,hi),(lo,s)])
        return 'clear',*closest,steps


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('folder', type=Path)
    parser.add_argument('--prefix',nargs='*')
    parser.add_argument('--distance',type=float,default=.002)
    parser.add_argument('--high',type=float,default=23.44)
    parser.add_argument('--steps',type=int,default=600)
    parser.add_argument('--broad',action='store_true')
    a=parser.parse_args()
    scene=Scene(a.folder)
    pairs=list(scene.broad(a.distance,a.high))
    summary=defaultdict(int)
    print(len(scene.items),'parts;',len(scene.added),'changed;',len(pairs),'candidate pairs')
    for x,y,lo,hi,gap in pairs:
        if a.prefix and not any(x.startswith(s) or y.startswith(s) for s in a.prefix):
            continue
        if a.broad:
            print(x,y,round(lo,5),round(hi,5),round(gap,6))
        else:
            status,d,s,n=scene.sweep(x,y,lo,hi,a.distance,a.steps)
            summary[status]+=1
            if status!='clear':
                print(status,x,y,'distance',round(d,6),'shift',round(s,6),'steps',n,flush=True)
    print(dict(summary))
