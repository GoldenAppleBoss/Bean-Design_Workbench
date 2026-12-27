"""Kirchhoff plate screen of a stop key. This is a static small-strain model.
Support represents bilateral pocket contact with finite normal compliance.
Units in, lbf, psi. The geometry omits the two rigid backup bosses.
"""
import numpy as np
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import spsolve

def mesh(h):
    def grid(a):
        return np.unique(np.concatenate([np.linspace(l,r,int(np.ceil((r-l)/h))+1) for l,r in zip(a[:-1],a[1:])]))
    y=grid([7.427,7.447,7.560,7.604,7.701,7.730,8.113])
    n=grid([-.706,-.430,-.298,-.248,-.132,.132,.248,.298,.430,.706])
    ny=len(y)
    x=np.array(np.meshgrid(y,n)).reshape(2,-1).T
    i=np.arange(len(x)).reshape(len(n),ny)[:-1,:-1].ravel()
    tr=np.vstack([np.stack([i,i+1,i+ny+1],1),np.stack([i,i+ny,i+ny+1],1)])
    ti=x[tr]
    c=ti.mean(1)
    area=np.prod(np.ptp(ti,axis=1),axis=1)/2
    return x,tr,c,area

def check(h,foundation):
    x,tr,c,area=mesh(h)
    # Three quadratic curvatures of a Morley triangle, with nodal deflection
    # and edge-midpoint normal rotation DOFs, as in the arm web model.
    edges=np.stack([tr,np.roll(tr,-1,axis=1)],axis=2)
    e,ed=np.unique(np.sort(edges.reshape(-1,2),axis=1),axis=0,return_inverse=True)
    ed=ed.reshape(-1,3)
    tangent=np.diff(x[e],axis=1)[:,0,:]
    unit=tangent/np.linalg.norm(tangent,axis=1)[:,None]
    direction=np.column_stack((-unit[:,1],unit[:,0]))
    interp=np.zeros((len(tr),6,6))
    p=x[tr]-c[:,None,:]
    a,b=p[:,:,0],p[:,:,1]
    interp[:,:3]=np.stack([np.ones_like(a),a,b,.5*a*a,a*b,.5*b*b],axis=2)
    mid=(p+np.roll(p,-1,axis=1))/2
    x0,y0=mid[:,:,0],mid[:,:,1]
    m,n=direction[ed,0],direction[ed,1]
    interp[:,3:]=np.stack([np.zeros_like(x0),m,n,m*x0,m*y0+n*x0,n*y0],axis=2)
    B=np.linalg.inv(interp)[:,[3,5,4]]*np.array([1,1,2])[None,:,None]
    t=.074
    E=28.5e6
    nu=.29
    d=E/(1-nu**2)*np.array([[1,nu,0],[nu,1,0],[0,0,(1-nu)/2]])
    local=B.transpose(0,2,1)@d@B*(area*t**3/12)[:,None,None]
    dof=np.hstack((tr,ed+len(x)))
    N=len(e)+len(x)
    K=coo_matrix((local.ravel(),(np.repeat(dof,6),np.tile(dof,(1,6)).ravel())),shape=(N,N)).tocsc()
    y,z=c[:,0],abs(c[:,1])
    plate=(y>7.730)|(z>.430)|((y<7.560)&(z>.248))
    pad=((y>7.447)&(y<7.604)&(z<.132))|((y>7.604)&(y<7.701)&(z<.298))
    assert abs(area[pad].sum()-.09926)<1.e-8
    def distribute(mask):
        return np.bincount(tr.ravel(),weights=np.repeat(area*mask/3,3),minlength=N)
    F=distribute(pad)*7430.6079919
    springs=distribute(plate)*foundation
    # The transverse slots for the backup shoulders have no front support.
    opened=(x[:,0]<7.727)&(abs(x[:,1])>.336)&(abs(x[:,1])<.423)
    free=distribute(plate)*foundation
    for i in range(10):
        u=spsolve(K+diags(springs),F)
        inactive=np.where(opened & (u[:len(x)]<0))[0]
        trial=free.copy()
        trial[inactive]=0
        if np.array_equal(trial,springs):break
        springs=trial
    else:raise RuntimeError("Contact iteration failed")
    R=springs*u
    assert abs(R.sum()-F.sum())<1.e-4
    stress=(d@B@u[dof][...,None])[:,:,0]*t/2
    sx,sy,txy=stress.T
    vm=np.sqrt(sx*sx-sx*sy+sy*sy+3*txy*txy)
    print('h,k, N, peak deflection mils, pressure -/+ ksi, bending VM ksi, peak at',
          h,foundation,N,round(max(u[:len(x)])*1000,4),
          np.round([min(u[springs>0])*foundation/1000,max(u[springs>0])*foundation/1000],2),
          round(vm.max()/1000,2),c[vm.argmax()],flush=True)

if __name__=='__main__':
    for h in (.035,.022,.015):
        # Foundation stiffness probes approximately E_Al / (0.20, 0.08, 0.033 in).
        for k in (5e7,1.25e8,3e8):
            check(h,k)
