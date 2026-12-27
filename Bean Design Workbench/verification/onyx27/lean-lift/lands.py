"""Check the two new rail lands against independent axial sweeps.
Pass the packed inspector model. This is a relative-translation test, with
secondary rotations at home, supplemental to full mechanism sweeps.
"""
import fcl
import gzip,json,math,sys
import numpy as np
d=json.load(gzip.open(sys.argv[1]))
def stage(l):
    reach={'Mast1':23.44,'Mast2':46.88,'Carriage':65.33,'Frame':0}
    while l not in reach:
        l=d['links'][l]['parent']
    return reach[l]
def verts(p,r,m):
    v=np.array(d['mesh'][m][0]).reshape(-1,3)*.001
    for i,a in enumerate(r):
        j,o=(i+1)%3,(i+2)%3
        co,si=np.cos(a),np.sin(a)
        v[:,[j,o]]=v[:,[j,o]]@np.array([[co,si],[-si,co]])
    a=np.array(d['links']['Mast1']['axis'])
    return (v+p-[5.085,0,16.86525])@np.array([a,[0.,1.,0.],[-a[2],0.,a[0]]]).T
near={}
bad=[]
for k,desc,l,m,_,p,r,*_ in d['items']:
    if k.startswith(('BOX-','BOND-')) or k in ['S0615','S0850','S0686','S0921']:continue
    v=verts(p,r,m)
    for s in [-1,1]:
        for tag,travel,x0,x1,y0,y1,z0,z1 in [('closure',0,-3.60,11.30,9.643,10.457,1.98,2.010),('foot',23.44,-10.26,11.30,9.24,9.433,2.064,2.136)]:
            delta=travel-stage(l)
            lo=np.array([x0+min(delta,0.),y0 if s>0 else -y1,z0])
            hi=np.array([x1+max(delta,0.),y1 if s>0 else -y0,z1])
            if np.any(hi+.06<v.min(0)) or np.any(lo-.06>v.max(0)):continue
            tri=np.asarray(d['mesh'][m][1]).reshape(-1,3)
            model=fcl.BVHModel()
            model.beginModel(len(v),len(tri))
            model.addSubModel(v,tri)
            model.endModel()
            a=fcl.CollisionObject(model)
            b=fcl.CollisionObject(fcl.Box(*(hi-lo-.00002)),fcl.Transform((lo+hi)*.5))
            dist=fcl.distance(a,b,fcl.DistanceRequest(),fcl.DistanceResult())
            if dist<1.e-6:bad.append((tag,k,l))
            near.setdefault((s,tag),[]).append((dist,k,l))
print('penetrations',bad[:20])
for k,v in near.items():print(k,sorted(v)[:4])
assert not bad
