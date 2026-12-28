"""Check pivot fasteners, moving blades, and reworked towers in the installed viewer."""
import sys, numpy as np, fcl, gzip,json
def matrix(i,a):
    m=np.eye(3);j,k=(i+1)%3,(i+2)%3
    m[j,j]=m[k,k]=np.cos(a);m[j,k]=np.sin(a);m[k,j]=-np.sin(a)
    return m
def xyz(d,r):
    k,n,j,m,c,pos,rot,*_=r
    v,t=d['mesh'][m]
    q=np.array(v).reshape(-1,3)*.001
    for i,a in enumerate(rot):
        if a:q=q@matrix(i,a)
    return q+pos,np.array(t).reshape(-1,3)
def obj(v,t):
    m=fcl.BVHModel();m.beginModel(len(v),len(t));m.addSubModel(v,t);m.endModel()
    return fcl.CollisionObject(m)
d=json.load(gzip.open(sys.argv[1]))
g={r[0]:(*xyz(d,r),r) for r in d['items']}
assert d['links']['Tray']['center']==[-12.36,0,10.94]
g={k:(v,t,r) for k,(v,t,r) in g.items() if v[:,0].min()<-9.7 and max(abs(v[:,1]))>9.8 and v[:,2].min()<23}
O={k:obj(v,t) for k,(v,t,r) in g.items()}
a=np.array([-12.36,0.,10.94]); stats={}
def checks(k):
    if k.startswith(('DR-LINK','P30-NUT','P30-SHCS','P30-WASH')):return 1
    if k.startswith(('DR-MOUNT','P30-OUT','DR-BUSH','P31-','P32-','P33-','DR-FOOT')):return 2
    return 0
def on_arm(link):
    while link and link!='Frame':
        if link=='Tray':return True
        link=d['links'][link]['parent']
    return False
for k,(v,t,r) in g.items():
    q=checks(k)
    if not q:continue
    jobs=[b for b,(w,h,s) in g.items() if b!=k and on_arm(s[2])==(q==1)]
    lo,hi=v.min(0),v.max(0)
    for b in jobs:
        w=g[b][0]
        if np.any(w.min(0)>hi+.01) or np.any(w.max(0)<lo-.01):continue
        dist=fcl.distance(O[k],O[b],fcl.DistanceRequest(),fcl.DistanceResult())
        if b in ('H0102','H0092'):
            assert dist>.030,(k,b,dist)
        if dist<.002:print('seat',k,b,round(dist,5))
for k,(v,t,r) in g.items():
    if not on_arm(r[2]):continue
    q=checks(k)
    static=[b for b,(w,h,s) in g.items() if not on_arm(s[2]) and (q or checks(b)==2) and w[:,1].min()<v[:,1].max()+.06 and w[:,1].max()>v[:,1].min()-.06]
    if not static:continue
    lo=np.array([g[b][0].min(0) for b in static]);hi=np.array([g[b][0].max(0) for b in static])
    from itertools import product
    bb=np.array(list(product(*zip(v.min(0),v.max(0)))))
    for i,theta in enumerate(np.linspace(0,-2.445,281)):
        rot=matrix(1,theta);u=(bb-a)@rot+a
        candidates=np.where(np.all((u.min(0)<=hi+.06)&(u.max(0)>=lo-.06),axis=1))[0]
        if len(candidates)==0:continue
        O[k].setTransform(fcl.Transform(rot.T,a-a@rot))
        for j in candidates:
            b=static[j]
            val=fcl.distance(O[k],O[b],fcl.DistanceRequest(),fcl.DistanceResult())
            if val<.025:
                stats.setdefault((k,b),[]).append((i,val))
    O[k].setTransform(fcl.Transform(np.eye(3),np.zeros(3)))
for side in 'LR':
    link='DR-LINK'+side+'-0'
    assert min(dist for i,dist in stats[link,'P31-STOP-'+side] if i==0)<1e-5
    for seat in ('P30-OUT-'+side,'DR-BUSH'+side+'-0'):
        gap=stats['DR-PIN'+side+'-0',seat]
        assert len(gap)==281 and min(v for i,v in gap)>.0008
# Validate full-stroke contact on both sides. Bound every triangle over the
# hem's entire X interval, including edge intersections with the two limits.
# The mesh is rounded to one millionth of an inch per vertex. The companion
# seat.py uses the unrounded STEP solids to measure area and penetration.
for side in 'LR':
    link='DR-LINK'+side+'-0'
    v,t,_=g[link]
    u=(v-a)@matrix(1,-2.445)+a
    hem=g['S0028'][0]
    start,end=hem[:,0].min(),hem[:,0].max()
    low=u[(u[:,0]>=start)&(u[:,0]<=end),2].min()
    left=u[t].reshape(-1,3)
    right=np.roll(u[t],1,axis=1).reshape(-1,3)
    for bound in (start,end):
        crossing=(left[:,0]<bound)!=(right[:,0]<bound)
        if not crossing.any():continue
        p=left[crossing];delta=right[crossing]-p
        low=min(low,np.min(p[:,2]+(bound-p[:,0])*delta[:,2]/delta[:,0]))
    clearance=low-hem[:,2].max()
    assert abs(clearance)<1e-6,(link,clearance)
    samples=stats[link,'S0028']
    assert samples[-1][0]==280 and all(d>0 for i,d in samples if i<280)
    print('hem',link,'signed plane clearance',clearance)
for (k,b),samples in stats.items():
    hit=[i for i,val in samples if val<=0]
    if hit:
        assert k in ('DR-LINKL-0','DR-LINKR-0'),(k,b,hit)
        assert ((b=='P31-STOP-'+k[7] and hit==[0]) or
                (b=='S0028' and hit==[280])),(k,b,hit)
    print('sweep',k,b,round(min(v for i,v in samples),5),len(hit),hit[:1],hit[-1:])
