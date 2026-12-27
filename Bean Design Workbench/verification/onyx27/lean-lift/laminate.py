"""Independent laminate screening for the proposed Onyx ribbed caps.
SI elastic data from NASA 20170010327 Table II, converted to psi. Nominal balanced
layup, plate estimate only. Test buckling and bond coupons before loading.
"""
import numpy as np
def check(stack):
    E1,E2,G=np.array([140653.,8703.,5164.])*145.0377377
    v=.32
    q11=E1/(1-v*v*E2/E1)
    q22=q11*E2/E1
    q12=v*q22
    Q=np.array([[q11,q12,0],[q12,q22,0],[0,0,G]])
    ply=np.linspace(-.5,.5,len(stack)+1)
    A=np.zeros_like(Q)
    D=A.copy()
    for p,z,Z in zip(stack,ply,ply[1:]):
        m,n=np.cos(np.deg2rad(p)),np.sin(np.deg2rad(p))
        t=np.array([[m*m,n*n,m*n],[n*n,m*m,-m*n],[-2*m*n,2*m*n,m*m-n*n]])
        K=t.T@Q@t
        A+=K*(Z-z); D+=K*(Z**3-z**3)/3
    e=1/np.linalg.inv(A).diagonal()
    print(stack,'Ex/Ey/Gxy (Msi)',(e/1e6).round(3),'D16,D26 (normalized)',(D[:2,2]/np.sqrt(D[2,2]*D.diagonal()[:2])).round(3))
    for name,t,b in [('middle sides',.041,1.217),('middle rib',.046,1.220),('fixed outboard',.041,.94),('fixed upper',.041,.864)]:
        # Long simply supported orthotropic plate. Neglect bend/twist
        # coupling in this screening estimate. Full box tests still required.
        s=2*np.pi**2*(t/b)**2*(np.sqrt(D[0,0]*D[1,1])+D[0,1]+2*D[2,2])
        print(name,round(s))
def belt(stud=.280,span=.930):
    # Both ears installed. Upper bound for a full reversal over one stud
    # with 330 N line tension on both sides. Additional preload is separate.
    force=2*330/4.448221615
    inertia=np.pi*stud**4/64
    for name,modulus in [('steel',29e6),('grade 5 titanium',15.95e6)]:
        delta=force*span**3/(48*modulus*inertia)
        sigma=force*span*stud/(8*inertia)
        print(name,'sag in',round(delta,7),'stress psi',round(sigma))
if __name__=='__main__':
    check([45,-45,0,90,0,0,0,0,90,0,-45,45])
    belt()
