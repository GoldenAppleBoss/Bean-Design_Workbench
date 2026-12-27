"""Check both pivots, their backers, all new B-reps and four stop positions.
python anchors.py path/to/lean-climb/output path/to/backers path/to/manifest.json
Use the existing lean-step/fetch.py for H0057 H0058 H0059 H0060.
"""
from functools import lru_cache
from pathlib import Path
from math import degrees
import sys
import json

import cadquery as cq
from takeup import axis,MM

climb,back,manifest=map(Path,sys.argv[1:])
entries={r['id']:r for r in json.loads(manifest.read_bytes())}

@lru_cache(None)
def read(path):
    a,=cq.importers.importStep(str(path)).solids().vals()
    assert a.isValid()
    return a

def moved(s,v):
    return s.translate(tuple(i*MM for i in v))

def check(a,b):
    if a.distance(b)>1e-5:
        return
    v=sum(x.Volume() for x in a.intersect(b).Solids())
    assert v<.0001,v

for sign,side,plate,bars,nums in [(-1,'R','S1534',['H0057','H0058'],[1539,1540,1547,1548]),(1,'L','S1726',['H0059','H0060'],[1723,1724,1731,1732])]:
    tab='V29-TAKE-'+side+'-'
    web=moved(read(climb/(plate+'.step')),[-.5,sign*11.564,10.805])
    stay=[moved(read(back/(k+'.step')),[x,sign*11.49675,10.68]) for k,x in zip(bars,(-1.11,.11))]
    group=[tab+'BASE']+['S'+str(n) for n in nums]+[k for k in entries if k.startswith(tab) and k!=tab+'BASE']
    solids={}
    for key in group:
        r=entries[key]
        body=read(manifest.parent/r['file'])
        angle=r['rot'][0]
        if angle:body=body.rotate((0,0,0),(1,0,0),degrees(angle))
        body=moved(body,r['pos'])
        solids[key]=body
        check(web,body)
        for b in stay:check(b,body)
    base=solids[tab+'BASE']
    assert web.distance(base)<1e-5
    for n in nums:
        b=solids['S'+str(n)]
        assert min(s.distance(b) for s in stay)<1e-5 and base.distance(b)<1e-5
        check(base,b)
    for which in ('low','high'):
        c,n=axis(which)
        for stroke in (-.04,0,.196,.432):
            stack={}
            for role in ['NUT','BOLT','PIN','ROLL','CAP']:
                s=solids[tab+which.upper()+'-'+role]
                b=moved(s,[-stroke*n[0],0,-stroke*n[1]])
                check(b,base)
                for prev in stack.values():check(b,prev)
                stack[role]=b
            for x,y in [('NUT',None),('PIN',None),('CAP','PIN'),('CAP','BOLT')]:
                assert stack[x].distance(base if not y else stack[y])<1e-5
            assert .00199<stack['ROLL'].distance(stack['PIN'])/MM<.00201
            assert .00899<stack['ROLL'].distance(stack['CAP'])/MM<.00901
    print(plate, 'four tie holes aligned, rivet head and tail seated, two free shoulders swept at four settings')
