"""Recalculate unloaded yaw inertia relative to the moving CG. Input coordinates in mm."""
from state import *
W=np.array([mass(i) for i in items])
centers=np.array([np.r_[props[i[3]][1],1] for i in items])
dims=np.array([np.ptp(mesh[i[3]][0],axis=0) for i in items])
def inertia(q):
 M=state(q)
 x=np.einsum('ijk,ik->ij',M[:,:3],centers)
 cg=np.average(x,weights=W,axis=0)
 # Rigid box approximation of local inertia only, parallel axes use part centroids.
 xx=((M[:,:2,:3]*dims[:,None,:])**2).sum(axis=(1,2))/12
 J=np.dot(W,((x[:,:2]-cg[:2])**2).sum(axis=1)+xx)*1e-6
 return round(float(J),6),round(float(cg[2]*.001),6)
result=dict(mass_kg=round(float(W.sum()),6),half_axle_m=.288925)
for index,k in enumerate(['pickup','pitch','barn']):
 a=np.zeros(3)
 pts=[]
 for u in np.linspace(0,1,11):
  a[index]=u;pts.append(inertia(a))
 result[k]=dict(yaw_kg_m2=[j for j,z in pts],cg_m=[z for j,z in pts])
json.dump(result,open('dynamics.json','w'),indent=2)
