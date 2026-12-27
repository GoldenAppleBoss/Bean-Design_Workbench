"""Sweep the paired climbing booms against all fixed elevator members.
Arguments: installed A08 packed model, lift-only packed model, JSONL trace.
Rows: [seconds, High tilt radians, Low lean radians, hook inches, reach inches].
"""
import numpy as np,json,gzip,fcl,time,sys,math
from pathlib import Path
def body(v,t):
    m=fcl.BVHModel();m.beginModel(len(v),len(t));m.addSubModel(v,t);m.endModel()
    return fcl.CollisionObject(m)
def geom(d,i):
    k,_,l,m,_,p,r,*_=i
    xyz,tr=d['mesh'][m]
    v=np.asarray(xyz).reshape(-1,3)*.001
    for j,a in enumerate(r):
        b,c=(j+1)%3,(j+2)%3
        co,si=np.cos(a),np.sin(a)
        v[:,[b,c]]=v[:,[b,c]]@np.array([[co,si],[-si,co]])
    return v+p,np.array(tr).reshape(-1,3)
def boom(d):
    names=['High','Low','High1','High2','High3','Low1','Low2']
    base={n:[] for n in names}
    for i in d['items']:
        l=i[2]
        while l not in names and l is not None:l=d['links'][l]['parent']
        if l is None:continue
        v,t=geom(d,i)
        if v[:,1].max()<-12.51 or v[:,1].min()>12.51 or (v[:,1].max()<9.4 and v[:,1].min()>-9.4):continue
        base[l].append((v,t))
    for name,pairs in base.items():
        if not pairs:continue
        n=0;vo=[];to=[]
        for v,t in pairs:
            vo.append(v);to.append(t+n);n+=len(v)
        yield name,body(np.vstack(vo),np.vstack(to))
def sweep(input,case,trace):
    b=json.load(gzip.open(input))
    s=dict(boom(b)); home=b['home'];center=np.array(b['links']['High']['center'])
    del b
    print('stages',list(s),'pivot',center,flush=True)
    assert set(s)==set(('High','Low','High1','High2','High3','Low1','Low2'))
    a=json.load(gzip.open(case))
    targets={k:body(*geom(a,i)) for i in a['items'] for k in [i[0]] if k in ['S0615','S0850','BOND-S0615','BOND-S0850','BOX-S0615','BOX-S0850']}
    del a
    best={};clash={};samples=0
    R=fcl.DistanceRequest(); P=fcl.DistanceResult
    for line in Path(trace).read_text(encoding='utf-8-sig').splitlines():
        if not line.startswith('['):continue
        sec,T,L,hook,reach=json.loads(line)
        samples+=1
        for name,obj in s.items():
            h=name.startswith('High');a=T if h else L
            co,si=math.cos(a),math.sin(a)
            rot=np.array([[co,0.,si],[0.,1.,0.],[-si,0.,co]])
            r=(reach-home['reach'])/3 if h else (hook-home['hook'])/2
            ext=r*int(name[-1]) if name[-1].isdigit() else 0.
            obj.setTransform(fcl.Transform(rot,center+rot@([0.,0.,ext]-center)))
            for k,t in targets.items():
                dist=fcl.distance(obj,t,R,P())
                if dist<1.e-7:clash[k]=clash.get(k,0)+1
                if k not in best or dist<best[k][0]:best[k]=(dist,name,sec,a)
    print(samples,'samples',best,'collisions',clash,flush=True)
    return clash
if __name__=='__main__':sweep(*sys.argv[1:4])
