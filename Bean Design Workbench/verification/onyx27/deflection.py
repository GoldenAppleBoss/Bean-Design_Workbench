"""Small-strain plane stress on the actual two-hole carriage webs.
After node verification/onyx27/loads.cjs TEMP_DIR, run
python verification/onyx27/deflection.py TEMP_DIR
Dependencies: NumPy, SciPy, Shapely 2.x. Inch, lbf and lbf-in in the
elastic model. SI in rigid-body load derivation. No animation edits.

This is a conditional linear compliance estimate. Assumes seated fasteners,
positive mast support, a joined return, a torque-coupled reducer, no slip,
elastic material and a rigid stowed intake datum. The actual shoulder-to-
plate joint, rolling contacts, preload and fabrication errors are unverified.
Results are not load ratings or evidence of physical acceptance.
"""
import numpy as np
import shapely as shp
from scipy.spatial import Delaunay, ConvexHull
import gzip, gc, argparse
from math import sin, cos
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
import json,sys
from pathlib import Path
# Slightly softer than typical 6061-T6 (10 Msi, nu .33).
# https://asm.matweb.com/search/SpecificMaterial.asp?bassnum=MA6061T6
E,nu=9.8e6,.33
G=E/(2*(1+nu))
D=E/(1-nu**2)*np.array([[1,nu,0],[nu,1,0],[0,0,(1-nu)/2]])
normal=np.array([-.65,1])/np.hypot(.65,1)
axis=np.array([1,.65])/np.hypot(.65,1)
pivot=np.array([-8.292448947110605,15.689991113640513])
bolt=np.array([[-1.03,13.18],[-2.58,12.19]])
def cross2(A,B):
    return A[:,0]*B[:,1]-A[:,1]*B[:,0]
def polygon(src):
    v=np.array(src["vertices"]); f=np.array(src["triangles"])
    y=v[:,1]; width=np.ptp(y)
    inside=y[np.abs(y).argmin()]
    p=shp.union_all(shp.polygons(v[f[np.all(abs(y[f]-inside)<1e-6,axis=1)]][:,:,[0,2]]))
    assert p.geom_type=='Polygon' and len(p.interiors)==6
    return p,width
def triangulate(p,h):
    # Preserve pocket boundaries. Drop triangles outside, including at holes.
    b=shp.get_coordinates(shp.segmentize(p,h))
    x0,y0,x1,y1=p.bounds
    q=np.mgrid[x0:x1:h,y0:y1:h].reshape(2,-1).T
    inside=shp.contains_xy(p.buffer(-h*.32),q[:,0],q[:,1])
    pts=np.unique(np.vstack([b,q[inside]]).round(7),axis=0)
    tr=Delaunay(pts).simplices.copy()
    region=p.buffer(.000001)
    shp.prepare(region)
    tr=tr[shp.covers(region,shp.polygons(pts[tr]))]
    xy=pts[tr]
    tr=tr[cross2(xy[:,1]-xy[:,0],xy[:,2]-xy[:,0])>1e-8]
    used,tr=np.unique(tr,return_inverse=True)
    pts=pts[used]; tr=tr.reshape(-1,3)
    xy=pts[tr]; a2=cross2(xy[:,1]-xy[:,0],xy[:,2]-xy[:,0])
    assert np.all(a2>0) and .999 < a2.sum()/(2*p.area)<1.0001
    return pts,tr,a2
def fe(src,h):
    p,thick=polygon(src)
    x,tr,a2=triangulate(p,h)
    xy=x[tr];c=np.mean(xy,axis=1)
    # Bearing counterbores leave .0515 / .0825 in stock. Thin counter-
    # sink annuli to the minimum remaining depth over the entire ring.
    r=np.linalg.norm(c-pivot,axis=1)
    t=np.where(r<=.711,.0515,np.where(r<=.921,.0825,thick))
    rs=np.min(np.linalg.norm(c[:,None]-bolt,axis=2),axis=1)
    t=np.where(rs<.1801,.0339,t)
    # Constant-strain triangles.
    B=np.zeros((len(tr),3,6))
    grad=(np.roll(xy,-1,axis=1)-np.roll(xy,1,axis=1))/a2[:,None,None]
    B[:,0,::2]=B[:,2,1::2]=grad[:,:,1]
    B[:,1,1::2]=B[:,2,::2]=-grad[:,:,0]
    ke=(B.transpose(0,2,1)@D@B)*(t*a2*.5)[:,None,None]
    dof=(2*tr[:,:,None]+[0,1]).reshape(-1,6)
    K=coo_matrix((ke.ravel(),(np.repeat(dof,6),np.tile(dof,(1,6)).ravel())),shape=(x.size,x.size)).tocsc()
    # Two seated screw shanks. Retain the material of the surrounding plate.
    clamps=np.linalg.norm(x[:,None]-bolt,axis=2)<.102
    free=np.repeat(~np.any(clamps,axis=1),2)
    bearing=np.linalg.norm(x-pivot,axis=1)<.373
    land=(x[:,0]<-9.51)&(x[:,1]>=14.959)&(x[:,1]<=16.316)&(x[:,0]<x[:,0].min()+.001)
    assert bearing.sum()>=12 and np.min(clamps.sum(0))>=8 and land.sum()>=5
    # Load columns: Fx,Fz at the bearing; +My, Fx,Fz at the seam.
    F=np.zeros((len(x),2,5))
    F[bearing,0,0]=F[bearing,1,1]=1/bearing.sum()
    z=x[land,1]-x[land,1].mean()
    F[land,0,2]=z/np.dot(z,z)
    F[land,0,3]=F[land,1,4]=1/land.sum()
    F=F.reshape(x.size,5)
    U=np.zeros_like(F)
    U[free]=spsolve(K[free][:,free],F[free])
    residual=K@U-F
    assert np.max(abs(residual[free]))<1.e-5
    reaction=np.array([residual.reshape(-1,2,5)[m].sum(axis=0) for m in clamps.T])
    assert np.max(abs(reaction.sum(0)+F.reshape(-1,2,5).sum(0)))<1.e-5

    # Mean translations and virtual-work rotation at the seam.
    u=U.reshape(-1,2,5)
    return dict(disp=np.linalg.norm(u,axis=1).max(axis=0),normal=np.einsum('a,nab->nb',normal,u),reaction=reaction,
        seam=x[land].mean(0),seam_u=u[land].mean(0),theta=F[:,2]@U,
        pivot_u=u[bearing].mean(0),nodes=len(x),nel=len(tr))

def meshes(repo):
    d=json.loads(gzip.decompress((repo/'src/crystal/onyx-r9.bin').read_bytes()))
    keys={'V21-BRIDGE1','V21-BRIDGE-1','V21-MOUNT','V21-RETURN',
          'S1080','S1200','S0615','S1066','S1063','S1069','S1072','DR-UPPER-0'}
    src={}
    for key,_,link,m,_,pos,angles,*_ in d['items']:
        if key not in keys: continue
        v,f=d['mesh'][m]
        xyz=np.array(v).reshape(-1,3)*.001
        for i,r in enumerate(angles):
            j,k=(i+1)%3,(i+2)%3
            xyz[:,[j,k]]=xyz[:,[j,k]]@np.array([[cos(r),sin(r)],[-sin(r),cos(r)]])
        src[key]=dict(vertices=xyz+pos,triangles=np.array(f).reshape(-1,3))
    assert np.allclose(d['links']['Arm']['center'][::2],pivot)
    assert np.allclose(d['links']['Carriage']['axis'][::2],axis)
    return src,np.array(d['links']['Roll1']['center'])[::2]

def vec(x,z): return np.column_stack((x,z))
def ccw(v): return vec(-v[:,1],v[:,0])
def orient(v,a):
    return vec(v[0]*np.cos(a)-v[1]*np.sin(a),v[0]*np.sin(a)+v[1]*np.cos(a))
N=4.448221615  # N/lbf
Nm=N*.0254

def rigid(rows,masses):
    # Use each CAD occurrence's home centroid. Approximate centroidal Iy
    # by a box. Hold the wrist payload at its home configuration. Omit
    # separate jaw travel, chain dynamics, yaw and lateral impacts.
    def f(k): return np.array([r[k] for r in rows])
    n=len(rows)
    omega,alpha,a,p=f("w"),f("alpha"),f("a"),f("p")
    acc=vec(f("pivotAx"),f("pivotAz"))
    acw=vec(f("wx"),f("wz"))
    force=np.zeros_like(acc)
    torque=np.zeros(n)
    for r in masses:
        if r["grp"]=="Carriage": continue
        arm=r["grp"]=="Arm"
        ph=a+.16021326679624617 if arm else -p
        origin=pivot if arm else np.array([0.,14.35])
        offset=orient((np.array(r["P"])[::2]-origin)*.0254,ph)
        lever=offset if arm else offset+orient([8.4*.0254,0],a)
        az=alpha if arm else alpha/22
        w=omega if arm else omega/22
        accel=(acc if arm else acw)+az[:,None]*ccw(offset)-w[:,None]**2*offset
        force-=r["m"]*accel
        inertia=r["m"]*np.sum((np.array(r['size'])[::2]*.0254)**2)/12
        torque+=cross2(lever,r["m"]*accel)+inertia*az
    ring=1.746784*(f('ring')=='held')[:,None]*vec(f("ringAx"),f("ringAz"))
    force-=ring
    torque+=cross2(vec(f("ringX"),f("ringZ")),ring)
    return force/N,acc,torque,f("Ta"),f("x")

def rail(src,F,M,x):
    # Sensitivity, not a claimed guide support. All three 25.73 in
    # tubes modeled in series with end pins near home. Direct the entire
    # inertial load down one side; use only the top and bottom flange
    # contribution (.085 in^4 nominal, .075 used) and a reduced
    # effective shear area .040 in^2 through service-window sections.
    tube=src["S0615"]["vertices"][:,::2]@axis
    L=np.ptp(tube)
    bearing=np.array([(np.max(src[k]["vertices"],0)+np.min(src[k]["vertices"],0))[::2]/2
                      for k in ("S1063","S1066","S1069","S1072")])
    stations=bearing.reshape(2,2,2).mean(1)@axis
    span=stations[1]-stations[0]
    assert np.isclose(L,25.726,atol=.01) and np.isclose(span,4.5565,atol=.01)
    u=stations[0]-min(tube)+x/axis[0]
    v=u+span
    assert min(u)>0 and max(v)<L
    # M is +Y torque about the arm pivot in lbf-in.
    q=pivot-bearing.mean(0)
    couple=M+F[:,0]*q[1]-F[:,1]*q[0]
    P=.5*(F@normal)+couple/span
    Q=F@normal-P
    def flex(i,j):
        b,c=np.minimum(i,j),L-np.maximum(i,j)
        return b*c*(L**2-b*b-c*c)/(6*E*.075*L)+b*c/(G*.04*L)
    A=P*flex(u,u)+Q*flex(u,v)
    B=P*flex(v,u)+Q*flex(v,v)
    # Linear guide pitch projected to both extremes of the monitored region.
    ends=np.array([0.,3.1])-stations[0]
    return 3*np.max(abs(A[:,None]+(B-A)[:,None]*ends/span),axis=1)

def hull(x):
    points=np.unique(x[:,::2],axis=0)
    return points[ConvexHull(points).vertices]
def support(w,a):
    out=np.full(len(a),-np.inf)
    for i in range(0,len(w),64):
        block=w[i:i+64]
        high=np.cos(a)[:,None]*(block@normal)-np.sin(a)[:,None]*(ccw(block)@normal)
        out=np.maximum(out,high.max(1))
    return out
def maxproduct(A,B):
    # Chunk work by poses; never form a full nodes-by-samples array.
    return np.concatenate([(A@B[i:i+48].T).max(0) for i in range(0,len(B),48)])

def analyze(src,center,masses,rows,h,whole):
    plus=fe(src["V21-BRIDGE1"],h)
    minus=fe(src["V21-BRIDGE-1"],h)
    def pts(k): return src[k]["vertices"]
    roller=np.linalg.norm(pts('DR-UPPER-0')[:,::2]-center,axis=1).max()
    datum=center@normal-roller
    def gap(k): return datum-np.max(pts(k)[:,::2]@normal)
    left,right=pts("V21-RETURN").min(0),pts("V21-RETURN").max(0)
    t,L,_=right-left
    b=right[2]-14.96  # conservative height from common web land
    assert np.allclose([t,L,b],[.25,1.5425,1.355],atol=.001)
    O=np.array([(right[0]+left[0])/2,14.96+b/2])
    # Free warping rectangular Saint-Venant torsion and cantilever
    # bending. J is the thin-rectangle approximation with the positive
    # high-order correction dropped. No weld stiffness credited.
    # https://engineeringlibrary.org/reference/beam-torsion-air-force-stress-manual
    J=b*t**3/3*(1-.63*t/b)
    I=np.array([b*t**3/12,t*b**3/12])
    mparts=[r for r in masses if r['id'] in ('S1080','H0672','H0673','V21-MOUNT','V21-RETURN')
            or r['id'].startswith('T01') and 151<=int(r['id'][1:])<=173]
    mm=sum(r["m"] for r in mparts)
    mc=sum(np.array(r["P"])*r["m"] for r in mparts)/mm
    e=left[1]-mc[1]
    carriage=[r for r in masses if r["grp"]=="Carriage"]
    cm=sum(r["m"] for r in carriage)
    cg=sum(np.array(r["P"])*r["m"] for r in carriage)/cm
    rm=sum(r["m"] for r in masses if r["grp"]!="Carriage")+1.746784
    boss=pts('S1200')
    radius=np.linalg.norm(boss[:,::2]-pivot,axis=1).max()
    baseboss=pivot[0]-right[0]-radius
    keys=['V21-MOUNT','V21-RETURN','V21-BRIDGE1','V21-BRIDGE-1','S1080']
    base={k:gap(k) for k in keys}
    design=min(base.values())
    def case(F,A,T,X):
        # F is the inertial reaction of the arm and payload in lbf.
        # A includes gravity, T is the +Y moment reaction in N m.
        mf=-mm*A/N
        torque=T/Nm
        M=torque+mf[:,0]*(mc[2]-O[1])-mf[:,1]*(mc[0]-O[0])
        CF=-cm*A/N
        railgap=rail(src,F+CF,torque+CF[:,0]*(cg[2]-pivot[1])-CF[:,1]*(cg[0]-pivot[0]),X)
        bending=mf*L**2*(2*L+3*e)/(6*E*I)
        slope=mf*L*(L/2+e)/(E*I)
        twist=M*L/(G*J)
        # In-plane flex of reducer bulkhead treated as a one-inch-
        # effective-height cantilever along +x (net section at bore >1).
        c=pivot[0]-O[0]
        EI=E*.125/12
        # +Y end moment moves a point on +x downwards. M already
        # includes the moment of the motor's vertical reaction, so
        # use only the end torque and end force in the beam equations.
        theta=(torque*c-mf[:,1]*c**2/2)/EI
        dz=(-torque*c**2/2+mf[:,1]*c**3/3)/EI
        ub=vec(mf[:,0]*c/(E*.125),dz)
        bounds={}
        def record(name,a):
            bounds[name]=np.minimum(bounds.get(name,np.inf),a)
        peakreaction=0.
        for share in (0.,1.):
            # Allow zero to 100% side loading. Put the complete torque
            # on the return side, no nominal split across bearings.
            loads=np.column_stack([share*F,M,mf])
            opposite=np.column_stack([(1-share)*F,np.zeros((len(F),3))])
            U=loads@plus["seam_u"].T
            angle=loads@plus["theta"]
            bearing=loads@plus["pivot_u"].T
            for model,v,key in [(plus,loads,'V21-BRIDGE1'),(minus,opposite,'V21-BRIDGE-1')]:
                record(key,base[key]-maxproduct(model['normal'],v))
                peakreaction=max(peakreaction,float(np.linalg.norm(model['reaction']@v.T,axis=1).max()))
            # Max support in the roller-normal direction. Patches use
            # the entire continuous positive stroke, not pose proximity.
            outer=U+bending
            phi=angle+twist
            # Bound bulkhead flexibility at any point by the sum of
            # beam translation and end-slope lever arm, even on back edge.
            mount=hull(pts('V21-MOUNT'))
            flex=np.linalg.norm(ub,axis=1)+abs(theta)*np.linalg.norm(mount-pivot,axis=1).max()
            record('V21-MOUNT',datum-O@normal-outer@normal-support(mount-O,phi)-flex)
            # Free-end slope of return propagates over the motor length.
            overhang=np.minimum((pts('S1080')[:,1].min()-left[1])*(-slope@normal),0)
            shifted=orient(pivot-O,-phi)+outer+ub
            record('S1080',datum-O@normal-shifted@normal-support(hull(pts('S1080'))-pivot,phi+theta)+overhang)
            # Continuous over y by bounding all linear and rotational
            # closures separately. Relative motion cancels guide shift.
            arm=np.linalg.norm(hull(pts("V21-RETURN"))-O,axis=1).max()
            record('V21-RETURN',base['V21-RETURN']-U@normal-abs(bending)@abs(normal)-arm*(abs(angle)+abs(twist)))
            y=right[1]-boss[:,1].min()
            flex=mf*y**2*(3*(L+e)-y)/(6*E*I)
            a=abs(angle)+abs(twist)*y/L
            d=pivot+bearing-(O+U)
            record('S1200',d[:,0]*np.cos(a)-abs(flex[:,0])-(abs(d[:,1])+abs(flex[:,1]))*a-t/2-radius)
        local=np.min([bounds[k] for k in keys],axis=0)
        # Reserve support loss regardless of sign, at the worst instant.
        dec=np.maximum(0.,design-local.min())+railgap.max()
        db=np.maximum(0.,baseboss-bounds['S1200'].min())
        return dict(n=len(F),moment_Nm=[min(T),max(T)],max_force_N=np.linalg.norm(F,axis=1).max()*N,
                    twist_rad=max(abs(twist)),torsional_shear_psi=max(abs(M))*t/J,
                    screw_reaction_lbf=peakreaction,
                    local_gap_in={k:float(v.min()) for k,v in bounds.items()},
                    local_roller_min_in=local.min(),max_abs_rail_in=railgap.max(),
                    worst_elastic_roller_in=design-dec,worst_elastic_boss_in=baseboss-db,
                    roller_before_allowance_in=design-1.25*dec,
                    boss_before_allowance_in=baseboss-1.25*db,
                    trial_roller_in=design-1.25*dec-.040,
                    trial_boss_in=baseboss-1.25*db-.020)

    F,A,T,Tsim,X=rigid(rows,masses)
    # Extra stress case: independent +/-3.4 g components in plane,
    # including ring, with both signs of peak drive torque, even where
    # that combination is absent from the trace. Not a time history.
    g=3.4*9.80665
    box=np.array([(x,z,s,u) for x in (-g,g) for z in (-g,g)
                   for s in (-22.41,22.41) for u in np.linspace(min(X),max(X),21)])
    # Sample a resultant 3.4 g at 15 degree increments. Exercise both
    # signs of torque with the full ring, an independent sensitivity.
    circle=np.array([(g*cos(d),g*sin(d),s,u)
                     for d in np.linspace(0,2*np.pi,24,endpoint=False)
                     for s in (-22.41,22.41) for u in np.linspace(min(X),max(X),21)])
    cases=dict(inertia=case(F,A,T,X),reversed=case(F,A,-T,X),
               resultant=case(-circle[:,:2]*rm/N,circle[:,:2],circle[:,2],circle[:,3]),
               drive=case(F,A,Tsim,X),box=case(-box[:,:2]*rm/N,box[:,:2],box[:,2],box[:,3]))
    # Beyond +3.5 in a diagonal separating plane yields a growing
    # clearance for the entire remaining stroke. Every +x inch of
    # carriage motion adds hypot(1,.65)/sqrt(2) to this bound.
    diag=(axis-normal)/np.sqrt(2)
    rigid_late=min(np.min((pts(k)[:,::2]-center)@diag) for k in keys)
    rigid_late+=3.5/(axis[0]*np.sqrt(2))-roller
    later=[r for r in whole if r['x']>3.5]
    assert len(later)+len(rows)==len(whole)
    LF,LA,LT,Lsim,LX=rigid(later,masses)
    # The cone trajectories do not specify the payload inertia. For
    # gem-held records add a separate sensitivity equal to one ring
    # mass at a 21 in arm, evaluated at the saved ring-center acceleration.
    extra=1.746784*np.array([np.hypot(r["ringAx"],r["ringAz"]) if r['ring']=='gem_held' else 0. for r in later])
    af=np.linalg.norm(LA,axis=1)
    force=np.linalg.norm(LF,axis=1)+extra/N
    moment=(np.maximum(abs(LT),abs(Lsim))+.0254*21*extra)/Nm
    mf=mm*af/N
    M=moment+mf*np.linalg.norm(mc[::2]-O)
    mag=np.array([force.max(),force.max(),M.max(),mf.max(),mf.max()])
    web=max(plus["disp"]@mag,minus["disp"]@mag)
    rotation=abs(plus["theta"])@mag+M.max()*L/(G*J)
    bend=mf.max()*L**2*(2*L+3*e)/(6*E*I.min())
    slope=mf.max()*L*(L/2+e)/(E*I.min())
    flex=moment.max()*2.8**2/(E*.125/12)
    lever=max(np.linalg.norm(pts(k)[:,::2]-O,axis=1).max() for k in ['V21-MOUNT','V21-RETURN','S1080'])
    local=web+rotation*lever+bend+slope*(left[1]-pts("S1080")[:,1].min())+flex
    # Absolute work bound for a point load and moment at any station
    # on three pin-ended beams. L2 influence norms per beam are
    # sqrt(L^3/48) for force and sqrt(L/3) for moment in bending,
    # sqrt(L/4) and 1/sqrt(L) respectively in shear. The monitor
    # is extrapolated 4.7 in beyond the guide center.
    span=np.ptp(pts('S0615')[:,::2]@axis)
    force_c=cm*af/N
    reaction=force+force_c
    guide=np.array([-2.502,11.934])
    couple=moment+force*np.linalg.norm(pivot-guide)+force_c*np.linalg.norm(cg[::2]-guide)
    def energy(a,b,k): return (reaction*a+couple*b)*(a+4.7*b)/k
    beams=3*(energy(np.sqrt(span**3/48),np.sqrt(span/3),E*.075)
             +energy(np.sqrt(span/4),1/np.sqrt(span),G*.040))
    # Relative return-to-pivot motion also matters away from the
    # intake. Use the full rotating boss radius at every arm angle.
    y=right[1]-boss[:,1].min()
    ba=abs(plus["theta"])@mag+M.max()*y/(G*J)
    bflex=mf.max()*y**2*(3*(L+e)-y)/(6*E*I)
    rx,rz=abs(plus['pivot_u']-plus['seam_u'])@mag+bflex
    lateboss=((pivot[0]-O[0]-rx)*np.cos(ba)
              -(abs(pivot[1]-O[1])+rz)*ba-t/2-radius)
    late=dict(worst_elastic_boss_in=lateboss,
              trial_boss_in=baseboss-1.25*(baseboss-lateboss)-.020,
              n=len(later),x_max_in=max(LX),rigid_diagonal_in=rigid_late,
              peak_arm_force_N=force.max()*N,peak_moment_Nm=moment.max()*Nm,
              local_movement_in=local,beam_movement_in=beams.max(),
              worst_elastic_roller_in=rigid_late-local-beams.max(),
              trial_roller_in=rigid_late-1.25*(local+beams.max())-.040)
    return dict(later=late,mesh_in=h,nodes=[plus['nodes'],minus['nodes']],elements=[plus['nel'],minus['nel']],
                static_gap_in=base,static_boss_in=baseboss,roller_radius_in=roller,
                arm_and_ring_kg=rm,carriage_kg=cm,gearmotor_kg=mm,stVenant_J_in4=J,
                assumptions=dict(elastic_loss_factor=1.25,trial_roller_extra_in=.040,trial_boss_extra_in=.020),
                cases=cases)

def main():
    args=argparse.ArgumentParser()
    args.add_argument("work",type=Path)
    args.add_argument("--repo",type=Path,default=Path(__file__).resolve().parents[2])
    args.add_argument("--candidate",type=Path,help="Optional STEP meshes in home coordinates for pre-pack analysis")
    args.add_argument("--spacing",nargs='+',type=float,default=[.05,.032])
    a=args.parse_args()
    src,center=meshes(a.repo)
    if a.candidate:
        for k,v in json.loads(a.candidate.read_text()).items():
            src[k]={key:np.asarray(val) for key,val in v.items()}
    gc.collect()
    rows=json.loads((a.work/"loads.json").read_text(encoding='utf8'))
    whole=json.loads((a.work/'whole.json').read_text(encoding='utf8'))
    masses=json.loads((a.work/"masses.json").read_text(encoding='utf8'))
    out=[]
    for h in a.spacing:
        result=analyze(src,center,masses,rows,h,whole)
        print('later',json.dumps(result['later']))
        out.append(result)
        print("web elements",result['elements'],flush=True)
        for name,v in result['cases'].items():
            print(name,'local, rail, elastic, trial, boss, trial boss (in)',
                  *(round(float(v[k]),6) for k in ('local_roller_min_in','max_abs_rail_in',
                      'worst_elastic_roller_in','trial_roller_in','worst_elastic_boss_in','trial_boss_in')),flush=True)
    (a.work/'deflection.json').write_text(json.dumps(out,indent=2,allow_nan=False)+'\n',encoding='utf8')
if __name__=="__main__":
    main()
