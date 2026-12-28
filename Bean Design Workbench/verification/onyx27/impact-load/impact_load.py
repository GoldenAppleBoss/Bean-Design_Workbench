"""Equivalent-static horizontal 5g carriage screen with separate pulse sensitivities.
From verification/onyx27/impact-load: run after generating masses and whole motion
samples with loads.cjs. Uses inches and lbf for structural response and SI for
the actuator and end-pad sensitivities. Does not modify any simulation inputs.
"""
import numpy as np
import json,sys,math,gzip,argparse
from pathlib import Path
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
import shapely as sh
from scipy.spatial import Delaunay
E,nu=9.8e6,.33
G=E/(2*(1+nu))
D=E/(1-nu**2)*np.array([[1,nu,0],[nu,1,0],[0,0,(1-nu)/2]])
normal=np.array([-.65,1])/np.hypot(.65,1)
axis=np.array([1,.65])/np.hypot(.65,1)
pivot=np.array([-8.292448947110605,15.689991113640513])
def cross2(A,B):
    return A[:,0]*B[:,1]-A[:,1]*B[:,0]
def triangulate(p,h):
    # Preserve pocket boundaries. Drop triangles outside, including at holes.
    b=sh.get_coordinates(sh.segmentize(p,h))
    x0,y0,x1,y1=p.bounds
    q=np.mgrid[x0:x1:h,y0:y1:h].reshape(2,-1).T
    inside=sh.contains_xy(p.buffer(-h*.32),q[:,0],q[:,1])
    pts=np.unique(np.vstack([b,q[inside]]).round(7),axis=0)
    tr=Delaunay(pts).simplices.copy()
    region=p.buffer(.000001)
    sh.prepare(region)
    tr=tr[sh.covers(region,sh.polygons(pts[tr]))]
    xy=pts[tr]
    tr=tr[cross2(xy[:,1]-xy[:,0],xy[:,2]-xy[:,0])>1e-8]
    used,tr=np.unique(tr,return_inverse=True)
    pts=pts[used]; tr=tr.reshape(-1,3)
    xy=pts[tr]; a2=cross2(xy[:,1]-xy[:,0],xy[:,2]-xy[:,0])
    assert np.all(a2>0) and .999 < a2.sum()/(2*p.area)<1.0001
    return pts,tr,a2

from math import cos,sin,hypot
def plate(d,x,tr,a2,t,fixed,loads):
    tri=x[tr]; c=tri.mean(1)
    ntri=len(tr)
    ids=np.stack([tr,np.roll(tr,-1,axis=1)],axis=2)
    e,ed=np.unique(np.sort(ids.reshape(-1,2),axis=1),axis=0,return_inverse=True)
    ed=ed.reshape(-1,3)
    tangent=np.diff(x[e],axis=1)[:,0,:]
    unit=tangent/np.linalg.norm(tangent,axis=1)[:,None]
    direction=np.column_stack((-unit[:,1],unit[:,0]))
    C=np.zeros((ntri,6,6))
    p=tri-c[:,None,:]
    a,b=p[:,:,0],p[:,:,1]
    C[:,:3]=np.stack([np.ones_like(a),a,b,.5*a*a,a*b,.5*b*b],axis=2)
    mid=(p+np.roll(p,-1,axis=1))/2
    x0,y0=mid[:,:,0],mid[:,:,1]
    m,n=direction[ed,0],direction[ed,1]
    C[:,3:]=np.stack([np.zeros_like(x0),m,n,m*x0,m*y0+n*x0,n*y0],axis=2)
    A=np.linalg.inv(C)
    B=A[:,[3,5,4]]*np.array([1,1,2])[None,:,None]
    local=B.transpose(0,2,1)@d@B*(a2*t**3/24)[:,None,None]
    dof=np.hstack((tr,ed+len(x)))
    N=len(e)+len(x)
    K=coo_matrix((local.ravel(),(np.repeat(dof,6),np.tile(dof,(1,6)).ravel())),shape=(N,N)).tocsc()
    free=~np.concatenate([fixed,np.all(fixed[e],axis=1)])
    F=loads(x,e,direction,N)
    u=np.zeros_like(F)
    u[free]=spsolve(K[free][:,free],F[free])
    R=K@u-F
    assert abs(R[free]).max()<1.e-3
    stress=d@B@u[dof]*(t/2)[:,None,None]
    return u[:len(x)],stress,F.T@u
def loads(x,e,d,N):
    # +Fy at arm pivot and seam, +Mx,+Mz at seam.
    F=np.zeros((N,4))
    r=np.linalg.norm(x-pivot,axis=1)
    mm=r<.373; ii=np.where(mm)[0]
    F[ii,0]=1/len(ii)
    active=(x[:,0]<x[:,0].min()+.0001)&(x[:,1]>=14.959)&(x[:,1]<=16.316)
    jj=np.where(active)[0]
    F[jj,1]=1/len(jj)
    z=x[jj,1]-x[jj,1].mean()
    F[jj,2]=-z/(z@z)
    kk=np.where(active[e].all(1))[0]
    F[kk+len(x),3]=d[kk,0]/len(kk)
    return F

def profile(web):
    # Slice the production carrier at its continuous 7.215-inch web seat.
    # Clip at the top bearing engagement edge of the captured tongue.
    xyz,faces=web
    V=xyz[faces]
    C=abs(V[:,:,1])-7.215
    V=V[(C.min(1)<0)&(C.max(1)>=0)]
    C=abs(V[:,:,1])-7.215
    W=np.roll(V,1,axis=1)
    rows,cols=np.where((C<0)!=(np.roll(C,1,axis=1)<0))
    a,b=V[rows,cols],W[rows,cols]
    pts=a+(b-a)*((np.sign(a[:,1])*7.215-a[:,1])/(b[:,1]-a[:,1]))[:,None]
    curves=sh.linestrings(pts[:,::2].round(6).reshape(-1,2,2))
    p=max(sh.get_parts(sh.polygonize(curves)),key=lambda t:t.area)
    support=11.58
    pl=sh.Polygon([i*axis+j*normal for i,j in [(-10,support),(20,support),(20,21),(-10,21)]])
    top=p.intersection(pl)
    return top.simplify(.00075,preserve_topology=True),support

def fe(src,h):
    p,root=profile(src)
    x,tr,a2=triangulate(p,h)
    ok=a2>1.e-6
    ix,tr=np.unique(tr[ok],return_inverse=True)
    x=x[ix];tr=tr.reshape(-1,3);a2=a2[ok]
    xy=x[tr];c=np.mean(xy,axis=1)
    u=c@axis
    ledge=np.interp(u,[3.94,4.57],[15.1,13.55])
    inner=np.where((c[:,0]<-9.35),7.1975,6.95)
    outer=np.where(c@normal>ledge,7.8225,7.36)
    r=np.linalg.norm(c-pivot,axis=1)
    t=np.where(r<=.711,.0515,np.where(r<=.930,.0825,outer-inner))
    fixed=(x@normal)<root+.0001
    free=np.repeat(~fixed,2)

    B=np.zeros((len(tr),3,6))
    grad=(np.roll(xy,-1,axis=1)-np.roll(xy,1,axis=1))/a2[:,None,None]
    B[:,0,::2]=B[:,2,1::2]=grad[:,:,1]
    B[:,1,1::2]=B[:,2,::2]=-grad[:,:,0]
    ke=(B.transpose(0,2,1)@D@B)*(t*a2*.5)[:,None,None]
    dof=(2*tr[:,:,None]+[0,1]).reshape(-1,6)
    K=coo_matrix((ke.ravel(),(np.repeat(dof,6),np.tile(dof,(1,6)).ravel())),shape=(x.size,x.size)).tocsc()

    bearing=np.linalg.norm(x-pivot,axis=1)<.374
    land=(x[:,0]<-9.51)&(x[:,1]>=14.959)&(x[:,1]<=16.316)&(x[:,0]<x[:,0].min()+.001)
    assert bearing.sum()>=12 and fixed.sum()>=8 and land.sum()>=5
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

    U=U.reshape(-1,2,5)
    stress=D@B@U.reshape(-1,5)[dof]
    V,S,J=plate(D,x,tr,a2,t,fixed,loads)
    return dict(x=x,c=c,stress=stress,bending=S,inplane=U,plate=V,
                reaction=J,rim=bearing,land=land,thickness=t)
def read(path):
    d=json.loads(gzip.decompress(path.read_bytes()))
    meshes={}
    for k,n,l,m,col,pos,angles,*_ in d['items']:
        if k not in ['S1061','S0826','S1080','S1200','V21-RETURN','V21-MOUNT','DR-UPPER-0']: continue
        xyz,f=d['mesh'][m]
        xyz=np.array(xyz).reshape(-1,3)*.001
        for i,a in enumerate(angles):
            j,o=(i+1)%3,(i+2)%3
            xyz[:,[j,o]]=xyz[:,[j,o]]@np.array([[cos(a),sin(a)],[-sin(a),cos(a)]])
        meshes[k]=xyz+pos,np.array(f).reshape(-1,3)
    import hashlib
    ledger=json.loads((Path(__file__).resolve().parents[1]/'lean/mass.json').read_bytes())
    assert ledger['sha']==hashlib.sha256(path.read_bytes()).hexdigest()
    result=basics(d)
    for q in result:q['m']=ledger['byID'][q['id']]*.45359237
    return meshes,d['links'],result
# Units: G/G0 in chassis coordinates, lbf / inches in structural solve.
N=4.448221615
g0=9.80665
A=np.array([axis[0],0,axis[1]])
Y=np.array([0,1,0])
Q=np.array([normal[0],0,normal[1]])
C=np.array([-2.5,0,11.935])
P=np.array([pivot[0],0,pivot[1]])
def peaks(response):
    # Every linear output a+b cos + c sin. Include all horizontal directions.
    return abs(response[...,0])+np.hypot(response[...,1],response[...,2])
def weight(rows,deck):
    # Ignore historical web records if present. Update merged members from their packed volumes.
    omit=('V21-HEAD','V21-STUD','V21-BRIDGE','H0313','H0353')
    rows=[dict(r) for r in rows if not r['id'].startswith(omit)]
    for k in ['S1061','S0826']:
        occ=next(r for r in rows if r['id']==k)
        v,t=deck[k]; q=v[t]
        dv=np.einsum('ij,ij->i',q[:,0],np.cross(q[:,1],q[:,2]))/6
        occ.update(m=abs(dv.sum())*2810*.0254**3,P=np.average(q.sum(1)/4,axis=0,weights=dv))
    ring=dict(id='payload',grp='Ring',P=[6.65,0,11.0],m=1.746784)
    frame=[r for r in rows if r['grp']=='Carriage']
    arm=[r for r in rows if r['grp']!='Carriage']+[ring]
    bracket=[r for r in frame if r['id'] in ('S1080','H0672','H0673','V21-MOUNT','V21-RETURN')
             or r['id'].startswith('T01') and 151<=int(r['id'][1:])<=173 or r['id'].startswith('IMP-R')]
    # Account for the integral return and
    # faceplate on the cantilever, already included in carrier mass.
    bracket.append(dict(m=.055,P=[-8.9,5.9,15.6]))
    return frame,arm,bracket
def wrench(parts,ref):
    accel=-g0/N*np.array([[0.,5,0],[0,0,5],[1,0,0]])
    m=sum(r['m'] for r in parts)
    p=sum(r['m']*np.array(r['P']) for r in parts)/m
    f=m*accel
    return f,np.cross(p-ref,f.T).T,m,p
def fe_cases(fe,arm,bracket,side,axial):
    # Two radial bearings, axial load split 'axial' to the +Y side.
    # Net torque reaction on the actuator side.
    F,M,_,_=wrench(arm,P)
    y=7.26
    xz=np.array([F[0]/2-side*M[2]/(2*y),F[2]/2+side*M[0]/(2*y)])
    fy=F[1]*(axial if side==1 else 1-axial)
    # Radial loads are referred to the bearing mid-plane.
    offset=0.0
    O=np.array([-9.58545,7.26,(14.96+16.315)/2])
    B,T,_,_=wrench(bracket,O)
    if side<0:
        T*=0;B*=0
    else:T[1]+=M[1]
    inload=np.vstack((xz,T[1],B[0],B[2]))
    oload=np.vstack((fy,B[1],T[0]+offset*xz[1],T[2]-offset*xz[0]))
    u=fe['inplane']@inload
    v=fe['plate']@oload
    membrane=fe['stress']@inload
    bending=fe['bending']@oload
    # Von Mises norm upper bound using exact azimuth extrema of transformed components.
    def vm(s):
        components=np.array([(s[:,0]+s[:,1])*.5,(s[:,0]-s[:,1])*np.sqrt(.75),s[:,2]*np.sqrt(3)])
        return np.linalg.norm(peaks(components),axis=0)
    equivalent=np.maximum(vm(membrane+bending),vm(membrane-bending))
    tip=fe['rim']; land=fe['land']
    normal_u=np.einsum("nac,a->nc",u,normal)
    # Extract movement of the web/bearing and displacement of the
    # reaction land at root to propagate into the reducer and motor.
    out=dict(web_normal_in=peaks(normal_u).max(),web_lateral_in=peaks(v).max(),
             bearing_lateral_in=peaks(v[tip].mean(0)),bearing_normal_in=peaks(normal_u[tip].mean(0)),
             seam_normal_in=peaks(normal_u[land].mean(0)),seam_lateral_in=peaks(v[land].mean(0)),
             equivalent_max_psi=equivalent.max(),equivalent_99pct_psi=np.percentile(equivalent,99),
             hp=fe['c'][np.argmax(equivalent)].tolist())
    return out
def material(nm,mat):
    name=(nm+' '+mat).lower()
    if 'CFRP' in mat:return 1600.
    if '2216 B/A' in mat:return 1500.
    if 'POM-H' in mat:return 1430.
    if 'Ti-6Al-4V' in mat:return 4430.
    if '718' in mat:return 8190.
    if 'copper winding' in mat.lower():return 8960.
    if 'ndfeb' in mat.lower():return 7600.
    if '7075' in mat:return 2810.
    if '6061' in mat:return 2700.
    if any(q in name for q in ('polycarb','delrin','timing belt','tread','urethane','rubber')):return 1200.
    if any(q in name for q in ('steel','bolt','screw','bearing','shaft','stud','pinion','journal','spindle','axle','nut ','chain pin')):return 7850.
    return 2700.
def basics(d):
    out=[]
    for key,nm,l,m,color,pos,angles,mat,*_ in d['items']:
        grp=l
        while grp and grp not in ['Tray','Carriage','Mast1','Mast2','Arm','Wrist']:
            grp=d['links'][grp]['parent']
        if grp not in ['Tray','Mast1','Mast2']:continue
        xyz,f=d['mesh'][m]
        xyz=np.array(xyz).reshape(-1,3)*.001
        for i,a in enumerate(angles):
            j,o=(i+1)%3,(i+2)%3
            xyz[:,[j,o]]=xyz[:,[j,o]]@np.array([[cos(a),sin(a)],[-sin(a),cos(a)]])
        tri=xyz[np.array(f).reshape(-1,3)]
        dv=np.einsum('ij,ij->i',tri[:,0],np.cross(tri[:,1],tri[:,2]))/6
        if abs(dv.sum())<1.e-8:continue
        com=pos+np.average(tri.sum(1)/4,axis=0,weights=dv)
        mass=abs(dv.sum())*material(nm,mat)*.0254**3
        out.append(dict(id=key,P=com,m=mass,grp=grp,size=np.ptp(xyz,0)))
    return out
def tray_model(q,center):
    tray=[r for r in q if r['grp']=='Tray']
    _,M,m,p=wrench(tray,center)
    J=sum(r['m']*(sum((r['P'][::2]-center[::2])**2)+sum(r['size'][::2]**2)/12)*.0254**2 for r in tray)
    return dict(mass_kg=m,com_in=p.tolist(),momentNm=(M[1]*N*.0254).tolist(),inertia_kgm2=J,
                cap_Nm=4.11/279*16*.89*32,hold_A=peaks(M[1])*N*.0254/(4.11/279*16*.89))

def section(v,t,at):
    # Plane cuts through the actual service-window pattern, oriented edges.
    xyz=v[t]; mask=(xyz[:,:,0].min(1)<at)&(xyz[:,:,0].max(1)>at)
    xyz=xyz[mask]
    C=xyz[:,:,0]-at
    i,j=np.where((C<0)!=(np.roll(C,1,axis=1)<0))
    a=xyz[i,j];b=xyz[i,j-1]
    p=a+(b-a)*((at-a[:,0])/(b[:,0]-a[:,0]))[:,None]
    e,f=p[::2,1:],p[1::2,1:]
    q=np.cross(xyz[:,1]-xyz[:,0],xyz[:,2]-xyz[:,0])
    dr=f-e
    sign=np.sign(q[:,1]*dr[:,1]-q[:,2]*dr[:,0])
    cr=(e[:,0]*f[:,1]-e[:,1]*f[:,0])*sign
    area=.5*sum(cr)
    uv=np.einsum('n,na->a',cr,e+f)/(6*area)
    I=np.einsum('n,na->a',cr,e*e+e*f+f*f)/12-area*uv*uv
    return np.r_[abs(area),abs(I)]
def railshape(d):
    out={}
    for k,n,l,m,col,pos,angles,*_ in d['items']:
        if k not in ['S0615','S0686','S0757']:continue
        xyz,f=d['mesh'][m]
        v=np.array(xyz).reshape(-1,3)*.001
        t=np.array(f).reshape(-1,3)

        # World-space STEP occurrences must be re-expressed in their own beam frame.
        if k=='S0757' and all(a==0 for a in angles) and all(p==0 for p in pos):
            v=(v-[5.085,-7.89,16.86525])@np.array([A,Y,Q]).T
        xx=np.linspace(-12.6,12.6,93)+.000017
        bounds=np.column_stack([xx,np.array([section(v,t,x) for x in xx])])
        out[k]=bounds
    return out

def beams(frame,arm,weights,s,sections):
    # Statically determinate hierarchy. Each shoe/way pair carries load at
    # its two footprint stations. Unit virtual work gives displacement and
    # slope at the carrier including compliance propagated from earlier stages.
    c=min(s,18.45); h=max(s-c,0)*.5
    u=2*h+c-8.99
    F,M,*_=wrench(arm+frame,C)
    Fx,Fy,Fz=np.array([A,Y,Q])@F
    Mx,My,Mz=np.array([A,Y,Q])@M
    result={}
    for side in (-1,1):
        p=2.9
        z=Fz/2+side*Mx/15.3
        y=Fy/2
        # columns normal and lateral reactions with 3 azimuth
        # coefficients each, then unit load and unit slope virtual work
        r=np.array([np.r_[z/2-i*(My+1.10*Fx)/(2*p),y/2+i*Mz/(2*p),.5,i/p] for i in (-1,1)])
        loc=np.array([u-p/2,u+p/2])
        dz=np.zeros((2,3));dy=np.zeros_like(dz)
        sig={}
        for k,xc,support,grp in [
            ('S0757',2*h,1.5*h,'Mast2'),('S0686',h,h/2,'Mast1'),('S0615',0,0,'Frame')]:
            half=12.80 if k=='S0615' else (25.7-h)/3
            lo,hi=support-half,support+half
            mid=[q for q in weights if q['grp']==grp]
            if mid:
                extra=wrench(mid,np.zeros(3))[0]*.5
                loc=np.r_[loc,xc]
                r=np.vstack((r,np.r_[Q@extra,Y@extra,0.,0.]))
            reac=-np.array([(hi-loc)@r,(loc-lo)@r])/(hi-lo)
            stations=np.r_[loc,lo,hi]
            loads=np.vstack((r,reac))
            assert np.max(abs(loads.sum(0)))<1.e-6
            assert np.max(abs(stations@loads))<1.e-6
            # Section inertia interpolated to integration stations.
            xx=np.unique(np.r_[np.linspace(xc-12.85,xc+12.85,211),stations])
            dx=np.diff(xx)
            xmid=.5*(xx[1:]+xx[:-1])
            sec=sections[k]
            iy=np.interp(xmid-xc,sec[:,0],sec[:,2])
            iz=np.interp(xmid-xc,sec[:,0],sec[:,3])
            dist=xmid[:,None]-stations
            V=(dist>0)@loads
            B=np.maximum(dist,0.)@loads
            def work(slc,I):
                return (B[:,6:].T*(dx/(E*I)))@B[:,slc]+(V[:,6:].T*(dx/(G*.04)))@V[:,slc]
            dz+=work(slice(0,3),iz)
            dy+=work(slice(3,6),iy)
            bn=B[:,:3]*.984/iz[:,None]
            by=B[:,3:6]*.608/iy[:,None]
            stress=np.maximum(peaks(bn+by),peaks(bn-by))
            i=stress.argmax()
            sig[k]=dict(peak_psi=stress[i],station_in=xmid[i]-xc)
            loc=np.array([lo,hi]);r=-reac
        result[side]=dict(dz=dz,dy=dy,stress=sig)
    return result


def evaluate_post(tray):
    # Credited only inward. Two seated stops or one-sided catch on initial contact.
    # Y-axis torque orientation +Y drives the blade toward its machined abutment.
    arm=1.96
    R=tray['momentNm'][0]+abs(tray['momentNm'][1])
    torque=R/(N*.0254)
    # Credit only the continuous 1/8 in front and rear sheet webs.
    # Both run from base to cap. The quarter-inch bearing plates
    # couple the pair. Omit their own bending stiffness and the lid.
    sections=[(-12.8975,.125,2.010),(-10.7725,.125,1.625)]
    x0=sum(x*b*w for x,b,w in sections)/sum(b*w for _,b,w in sections)
    I=sum(b*w*(b*b/12+(x-x0)**2) for x,b,w in sections)
    assert .50<I<.52
    for count in [2,1]:
        force=torque/arm/count
        tilt=(torque/count+tray['mass_kg']*5*g0/N*4.6/count)*4.6/(E*I)
        # Lower fastener is nearest the stop. Bound bending with the
        # 3 in root and only the .225 in floor under its reliefs.
        # Omit the full-depth triangular ribs and all rear fasteners.
        k=.225*3.0**3/12
        extension=3.81-arm
        blade=force*extension**3/(3*E*k*3.81)
        # Stop bar and the narrowest .75 x .25 upper extension in series.
        # Bound the arm of the load from the base of the outer miter.
        ear_I=.25*.75**3/12
        block_I=2*.75**3/12
        land=force/(3*E)*(1.315**3/ear_I+.625**3/block_I)
        # Two press-fit bushes, .500 journal and .375 AF outboard end.
        # Bound end compliance with an inscribed round for the hex.
        span=12.75-10.49
        overhang=(13.54872+13.17372)/2-12.75
        journal=force*overhang**2/(3*29e6)*(span/(np.pi*.5**4/64)+overhang/(np.pi*.375**4/64))
        elastic=7.37*(tilt+blade+(journal+land)/arm)
        yield_screen=force*extension*(3./2)/k
        tray['two_stops' if count==2 else 'single_stop']=dict(reaction_lbf=force,arm_in=arm,
            strap_bend_screen_psi=yield_screen,post_I_in4=I,elastic_normal_in=elastic,
            post_bend_psi=(torque+tray['mass_kg']*5*g0/N*4.6)*max(x0+12.96,-10.71-x0)/count/I,
            journal_play_in=.002*(1+2*overhang/span)*7.37/arm)
    return tray

def tower_load(frame,arm,weights,s):
    # Resultant about the carriage bearing midpoint, then each interface.
    # Interstage inertia acts through the respective CAD centroids.
    c=min(18.45,s)
    h=max(0,(s-c)/2)
    aa=[r for r in weights if r['grp']=='Mast1']
    bb=[r for r in weights if r['grp']=='Mast2']
    out={}
    for name,lead,pitch,width,zeta in [('carriage',0,2.90,15.3,1.10),
        ('Mast2',c-8.99+h/2,(25.7-h)*2/3,16.86,0),
        ('Mast1',c-8.99+1.5*h,(25.7-h)*2/3,19.02,0)]:
        F,M,*_=wrench(arm+frame,C-lead*A)
        if name!='carriage':
            for r,off in [(bb,h/2 if name=='Mast2' else 1.5*h),(aa,h/2)]:
                if name=='Mast2' and r is aa:continue
                center=np.array([5.085,0,16.86525])-off*A
                f,m,*_=wrench(r,center)
                F+=f;M+=m
        fx,fy,fz=np.array([A,Y,Q])@F
        mx,my,mz=np.array([A,Y,Q])@M
        # Centered belts and backlash-free differential belts are alternatives.
        out[name]=dict(pitch_in=pitch,force_lbf=peaks(np.array([fx,fy,fz])).tolist(),
                       moment_lb_in=peaks(np.array([mx,my,mz])).tolist())
        for eta in [0,1]:
            normal=[];side=[];axial=[]
            for sign in [-1,1]:
                axial.append(fx/2-sign*eta*mz/width)
                for u in [-1,1]:
                    normal.append(fz/4+sign*mx/(2*width)-u*(my+zeta*fx)/(2*pitch))
                    side.append(fy/4+u*(1-eta)*mz/(2*pitch))
            out[name]['centered' if not eta else 'differential']=dict(
                N_lbf=peaks(np.array(normal)).max(),Y_lbf=peaks(np.array(side)).max(),axial_lbf=peaks(np.array(axial)).max())
        # Two rails, no sideway torsion benefit from differential belts.
        # Use reduced nominal section properties and gross peak bending before
        # local concentration, material verification or eccentric fasteners.
        if name!='carriage':
            bn=(my/2)*.89/.075
            by=(mz/2)*.47/.027
            out[name]['nominal_peak_psi']=max(peaks(bn+by),peaks(bn-by))
    return out


def return_load(model,parts,axial,meshes,stations,beamd,post):
    # Compare each physical corner to the complete cylinder envelope.
    frame,arm,bracket=parts
    F,M,_,_=wrench(arm,P)
    y=7.26
    Fx=F[0]/2-M[2]/(2*y); Fz=F[2]/2+M[0]/(2*y)
    O=np.array([-9.58545,7.26,(14.96+16.315)/2])
    B,T,mb,pc=wrench(bracket,O)
    T[1]+=M[1]
    incoming=np.vstack([Fx,Fz,T[1],B[0],B[2]])
    out=np.vstack([F[1]*axial,B[1],T[0],T[2]])
    U=model['inplane']@incoming
    slope=model['reaction']@out
    land=model['land']
    z=model['x'][land,1]
    z=z-z.mean()
    theta=z@U[land,0]/(z@z)
    translation=normal@U[land].mean(0)
    twist=normal[1]*slope[2]-normal[0]*slope[3]
    t,L,b=.25,1.5425,1.355
    J=b*t**3/3*(1-.63*t/b)
    e=5.655-pc[1]
    I=np.array([b*t**3/12,t*b**3/12])
    # Saint-Venant torsion and two cantilever bending directions.
    B2=B[::2]
    phi=T[1]*L/(G*J)
    bend=B2*L**2*(2*L+3*e)/(6*E*I[:,None])
    rate=B2*L*(L/2+e)/(E*I[:,None])
    shear=peaks(T[1])*t/J
    axial_stress=B[1]/(b*t)
    bx=T[0]*(b/2)/I[1]
    bz=T[2]*(t/2)/I[0]
    normalstress=max(peaks(axial_stress+i*bx+j*bz) for i in (1,-1) for j in (1,-1))
    root=hypot(normalstress,np.sqrt(3)*shear)
    # Bulkhead treated as an effective 1 inch deep .125 inch strip.
    c=pivot[0]-O[0]
    EI=E*.125/12
    flex=(M[1]*c-B[2]*c**2/2)/EI
    bulk=np.vstack([B[0]*c/(E*.125),(-M[1]*c*c/2+B[2]*c**3/3)/EI])
    roller=np.array([-8.268493825594424,18.14858575271731])
    radius=np.linalg.norm(meshes['DR-UPPER-0'][0][:,::2]-roller,axis=1).max()
    datum=roller@normal-radius
    touched={}
    def gap(v,motor=False):
        # Normal projection is a supporting plane of the spun roller for
        # every lift position. At each vertex, evaluate at the travel
        # which places that vertex at the roller tangency. Bound changes
        # away from this location using the rail response range.
        v=v[(datum-v[:,::2]@normal)<.70]
        stage=((roller-v[:,::2])@axis)*axis[0]
        key="motor" if motor else "bulkhead"
        i=v[:,1]
        travel=np.clip(7.1975-i,0,L)
        disp=translation+(i-y)[:,None]*twist
        rot=theta+travel[:,None]/L*phi
        arm=(v[:,2]-O[2])*normal[0]-(v[:,0]-O[0])*normal[1]
        disp+=arm[:,None]*rot
        disp+=travel[:,None]**2*(3*(L+e)-travel[:,None])*(normal@(B2/(6*E*I[:,None])))
        disp+=(5.655-i).clip(0)[:,None]*(normal@rate)
        if motor:
            disp+=normal@bulk
            disp+=((v[:,2]-P[2])*normal[0]-(v[:,0]-P[0])*normal[1])[:,None]*flex
        elif not motor:
            local=np.clip((v[:,0]-O[0])/c,0,1)
            disp+=local[:,None]**2*(normal@bulk)
        lever=(v[:,::2]-C[::2])@axis
        q=np.minimum(len(stations)-1,np.maximum(0,np.rint((stage-stations[0])/(stations[1]-stations[0])).astype(int)))
        rail=beamd[q,0]+lever[:,None]*beamd[q,1]
        stop=np.array(post['momentNm'])*post['two_stops']['elastic_normal_in']/sum(abs(np.array(post['momentNm'])))
        # Nonnegative stow-stop reaction. Max of two affine branches.
        vectors=disp+rail
        raw=datum-v[:,::2]@normal
        # Exact azimuth maximum per branch; the same azimuth acts on
        # everything including the frame, carriage and restrained tray.
        responses=[]
        for dlf in [1.,2.]:
            for count in [1,2]:
                u=vectors+2/count*stop
                cap=np.maximum(vectors[:,0]+dlf*np.linalg.norm(vectors[:,1:],axis=1),
                               u[:,0]+dlf*np.linalg.norm(u[:,1:],axis=1))
                j=(raw-cap).argmin()
                z=max((vectors[j],u[j]),key=lambda d:d[0]+dlf*np.linalg.norm(d[1:]))
                # A uniform conservative bound on beam response variation
                # outside the tangent station over the whole close pass.
                delta=np.ptp(beamd,axis=0)
                bound=peaks(delta[0]+max(abs(lever))*delta[1])*dlf
                raw_clear=raw[j]-cap[j]-post['two_stops']['journal_play_in']
                reserve=min(raw-1.25*np.maximum(0,cap))-1.25*bound-post['two_stops']['journal_play_in']-.040
                responses.append(dict(stops=count,dlf=dlf,travel_in=stage[j],azimuth_deg=np.degrees(np.arctan2(z[2],z[1])),
                     static_in=raw[j],signed_closure_in=cap[j],beam_grid_range_in=bound,
                     with_play_in=raw_clear,with_allowances_in=reserve))
        touched[key]=responses
        return min(e['with_play_in'] for e in responses if e['dlf']==1 and e['stops']==2)
    shell=meshes['S1061'][0]
    # Include land, reaction plate, the integrated bulkhead and the motor.
    nose=shell[(shell[:,1]<6.90)&(shell[:,0]<-7.)]
    if not len(nose):
        raise ValueError("Expected integrated torque bulkhead in S1061")
    planes=gap(nose)
    motor=gap(meshes['S1080'][0],True)
    # Boss is compared against the closest portion of the return.
    # Gap includes radial clearance for a fully rotated pivot.
    boss=meshes['S1200'][0]
    # The v27 lock lug is not a rotating cylinder. Enclose the CAD hub
    # and both lobe cylinders separately from bumper-hold/arm.py. The
    # actuator wall lies behind x=-9.4604489471 and above z=14.865.
    # During the measured positive sweep both lobe centres move forward
    # and remain below the wall. The initial pose minimizes distance to it.
    home=-.16021326679624617
    tab_angle=np.deg2rad(240)-(.024749218953-home)
    low,high=meshes['arm_sweep']
    points=boss[:,::2]-pivot
    outer=np.linalg.norm(points,axis=1)
    base=pivot[0]+9.4604489471-1.1151
    inside=outer<=1.1151
    for r,radius in [(1.285,.3301),(.774*1.285,.2821)]:
        centre=r*np.array([np.cos(tab_angle),np.sin(tab_angle)])
        inside|=np.linalg.norm(points-centre,axis=1)<=radius
        aa=tab_angle+np.array([low,high])-home
        assert np.pi<aa[0]<=aa[1]<2*np.pi
        lower=pivot[1]+r*np.sin(aa)
        xgap=pivot[0]+r*np.cos(aa[0])+9.4604489471
        zgap=max(0.,14.865-lower.max())
        base=min(base,np.hypot(max(xgap,0.),zgap)-radius)
    assert inside.all(), 'Re-evaluate the hub envelope for changed lug geometry'
    q=7.1975-min(boss[:,1])
    ux=U[land,0].mean(0)-U[model['rim'],0].mean(0)
    boss_elastic=(peaks(ux)+q*peaks(slope[3])+peaks(bend[0])+
        .055*peaks(theta+phi*q/L)+.75*peaks(theta+phi*q/L)**2)
    return dict(signed=touched,root_shear_psi=shear,nominal_root_vm_psi=root,shaft_boss_remaining_in=base-boss_elastic,
                land_slope_rad=peaks(twist),return_twist_rad=peaks(phi),motor_gap_in=motor,plate_gap_in=planes)

def pulse(frame,arm,moving,whole,smax):
    # Two-coordinate frozen-Jacobian backdrive sensitivity. Initial velocities
    # zero. Perfect opposing torque up to the stator caps, or coast. Ignore
    # brake friction, backlash, rotor inertia, controller delay and hard stops.
    tau=4.8/(5*g0)   # Onyx drive speed in src/play/engine.mjs
    ka=7.09/366*.89*25
    ks=7.09/366*.89*9/(.085/np.pi)
    fixed=sum(q['m'] for q in frame+arm)
    m1=sum(q['m'] for q in moving if q['grp']=='Mast1')
    m2=sum(q['m'] for q in moving if q['grp']=='Mast2')
    a0=-.16021326679624617
    def R(q,a):
        return np.array([[cos(a),-sin(a)],[sin(a),cos(a)]])@q
    wrist=np.array([0,14.35])
    def resolution(a):
        cross=J=0.;g=np.zeros(2)
        for r in arm:
            q=np.array(r['P'])[::2]
            m=r['m']
            if r['grp']=='Arm':
                rot=R(q-pivot,a-a0)
                omega=1
            else:
                rot=R(wrist-pivot,a-a0)+R(q-wrist,(a-a0)/22)/22
                omega=1/22
            da=np.array([-rot[1],rot[0]])*.0254
            g+=m*da
            cross+=m*(da@axis)
            if r['grp']=='Ring':inertia=m*.1143**2/2
            else:inertia=m*np.sum((np.array(r['size'])[::2]*.0254)**2)/12
            J+=m*(da@da)+omega**2*inertia
        return cross,J,g
    def solve(M,F,caps):
        # At rest enumerate which joints are held and which saturate.
        import itertools
        for mode in itertools.product([0,1,-1],repeat=2):
            s=np.array(mode)
            use=np.flatnonzero(s)
            acc=np.zeros(2)
            if len(use):
                p=M[np.ix_(use,use)]
                acc[use]=np.linalg.solve(p,(F-s*caps)[use])
            if all(s*acc>=-1.e-8) and all(abs(F-M@acc)<=caps+1.e-8):return acc
        raise AssertionError("unsolved active set")
    def pose(a,extension):
        cross,J,g=resolution(a)
        # Components follow the nominal hoist sharing only away from
        # the switching point. No saturation by a fictitious travel clamp.
        mass=fixed+(m2+m1/4 if extension else 0.)
        net=fixed+(m2+m1/2 if extension else 0.)
        M=np.array([[mass,cross],[cross,J]])
        result=dict(elevation_deg=np.degrees(a),mass_matrix=M.tolist(),x_events=[])
        for sign in [-1,1]:
            eq=-g0*np.array([5*sign,1])
            F=np.array([net*(eq@axis),eq@g])
            detail=dict(x_g=5*sign,holding_A=(abs(F)/[ks,ka]).tolist())
            for state,capacity in [('capped',[55*ks,50*ka]),('coast',[0.,0.])]:
                acc=solve(M,F,np.array(capacity))
                delta=acc*tau**2/2
                detail[state]=dict(rail_in=delta[0]/.0254,arm_deg=np.degrees(delta[1]))
            result['x_events'].append(detail)
        return result
    held=max((x for x in whole if x['ring']=='held'),key=lambda x:x['a'])
    return dict(duration_s=tau,stop_m=4.8*tau/2,smax_in=smax,stowed=pose(a0,False),
                full_stroke_home_angle=pose(a0,True),
                raised_ring=pose(held['a'],True),
                note="Unconstrained incremental demand. A predicted motion through a stop means a separate stop load must be resolved.")

def signed_web(model,arm,side,fraction,stations,beam,post,meshes):
    # Match signed membrane displacement and the associated guide pitch.
    # Out-of-plane web flex is evaluated separately for the return and motor.
    F,M,_,_=wrench(arm[1],P)
    xz=np.array([F[0]/2-side*M[2]/14.52,F[2]/2+side*M[0]/14.52])
    B,T,_,_=wrench(arm[2],np.array([-9.58545,7.26,15.6375]))
    if side<0:
        B*=0;T*=0
    else:T[1]+=M[1]
    loads=np.vstack([xz,T[1],B[0],B[2]])
    u=model['inplane']@loads
    normal_displacement=np.einsum('nak,a->nk',u,normal)
    ctr=np.array([-8.268493825594424,18.14858575271731])
    r=np.linalg.norm(meshes['DR-UPPER-0'][0][:,::2]-ctr,axis=1).max()
    raw=(ctr-model['x'])@normal-r
    st=(ctr-model['x'])@axis*axis[0]
    q=np.clip(np.rint((st-stations[0])/(stations[1]-stations[0])).astype(int),0,len(stations)-1)
    lever=(model['x']-C[::2])@axis
    use=raw<.70
    defl=normal_displacement+beam[q,0]+lever[:,None]*beam[q,1]
    stop=np.array(post['momentNm'])*post['two_stops']['elastic_normal_in']/sum(abs(np.array(post['momentNm'])))
    answers=[]
    for dlf in [1.,2.]:
        for count in [1,2]:
            moved=defl+2/count*stop
            cap=np.maximum(defl[:,0]+dlf*np.linalg.norm(defl[:,1:],axis=1),
                        moved[:,0]+dlf*np.linalg.norm(moved[:,1:],axis=1))
            j=(raw-cap).argmin()
            z=max((defl[j],moved[j]),key=lambda d:d[0]+dlf*np.linalg.norm(d[1:]))
            delta=np.ptp(beam,axis=0)
            bound=peaks(delta[0]+max(abs(lever[use]))*delta[1])*dlf
            p=post['two_stops']['journal_play_in']
            answers.append(dict(stops=count,dlf=dlf,travel_in=st[j],
                  azimuth_deg=np.degrees(np.arctan2(z[2],z[1])),
                  static_in=raw[j],signed_closure_in=cap[j],beam_grid_range_in=bound,
                  with_play_in=raw[j]-cap[j]-p,
                  with_allowances_in=min(raw-1.25*cap)-p-.040-1.25*bound))
    return answers


def pad_demand(motion):
    # Proposed contact system. 2.5 J per pair over .030 inches is a
    # performance target, not an inferred property of a CAD appearance.
    stroke=.030*.0254
    capacity=2.50
    k=2*capacity/stroke**2
    target={}
    for name,index,sign,clear in [('home','stowed',-1,.450),
                                  ('upper','full_stroke_home_angle',1,.010)]:
        m=motion[index]['mass_matrix'][0][0]
        d=clear*.0254
        row=max(motion[index]['x_events'],key=lambda e:sign*e['capped']['rail_in'])
        incoming=sign*row['capped']['rail_in']*.0254
        t=motion['duration_s']
        a=2*incoming/t**2
        force=m*a
        speed=np.sqrt(2*a*d)
        # Driven linear spring until first peak. No credit for damping.
        delta=(force+np.sqrt(force**2+k*m*speed**2))/k
        omega=np.sqrt(k/m)
        arrival=np.sqrt(2*d/a)
        first=arrival+(np.pi-np.arctan2(speed*omega,a))/omega
        assert first<t
        target[name]=dict(free_run_in=clear,contact_ms=arrival*1e3,
              equivalent_mass_kg=m,force_deficit_N=force,arrival_energy_J=force*d,
              velocity_m_s=speed,linear_peak_time_ms=first*1e3,
              compression_in=delta/.0254,combined_reaction_N=k*delta,
              required_work_J=.5*k*delta**2,working_margin_in=.030-delta/.0254,
              hard_margin_in=.034-delta/.0254)
    return dict(target_pair_J=capacity,stroke_in=.030,target_linear_pair_N_mm=k/1000,
                target_peak_pair_N=k*stroke,assumed_linear=target,
                note="Component targets only. Measure both ends for energy, dynamic stiffness, individual pad load sharing and rebound.")

def check_pins(motion):
    row=motion['stowed']
    inward=min(row['x_events'],key=lambda a:a['capped']['rail_in'])
    s=abs(inward['capped']['rail_in'])*.0254
    gap=(11.29-.046875-8.99-1.75)*.0254
    a=2*s/motion['duration_s']**2
    mass=row['mass_matrix'][0][0]
    speed=np.sqrt(2*gap*a)
    work=mass*gap*a
    # Simple-supported 3/32 in transverse dowel under full-span uniform
    # loading. This is favorable to the dowels. No alloy strength is certified.
    d,L=.09375,.860
    I=np.pi*d**4/64
    trial=150000.
    yield_force=trial*np.pi*d**3/(4*L)
    elastic=2*yield_force**2*L**3/(240*29.e6*I)*N*.0254
    return dict(reach_in=gap/.0254,capped_intrusion_in=s/.0254,net_force_N=mass*a,
                contact_ms=1000*np.sqrt(2*gap/a),contact_speed_m_s=speed,energy_J=work,
                trial_strength_psi=trial,elastic_limit_per_pin_lbf=yield_force,
                elastic_pair_J=elastic,trial_required_strength_psi=trial*np.sqrt(work/elastic),
                reaches_limit=bool(s>=gap),model="Capped-drive estimate at onset of contact. Excludes belt dissipation and post-contact drive work.")

def shifted(parts,angle):
    # Freeze the payload at the hand even if a simulation later releases it.
    # Arm and wrist center data are expressed in inches in the packed home pose.
    da=angle+.16021326679624617
    wrist=np.array([0.,14.35])
    def rot(v,a):
        return np.array([[cos(a),-sin(a)],[sin(a),cos(a)]])@v
    frame,arm,bracket=parts
    changed=[]
    for item in arm:
        z=np.array(item['P'],float)
        if item['grp']=='Arm':
            z[::2]=pivot+rot(z[::2]-pivot,da)
        else:
            z[::2]=pivot+rot(wrist-pivot,da)+rot(z[::2]-wrist,da/22)
        changed.append(dict(item,P=z))
    return frame,changed,bracket

def run():
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path,help="Directory containing masses.json and whole.json from loads.cjs")
    p.add_argument('--bin',type=Path,default=Path(__file__).resolve().parents[3]/'src/crystal/onyx-r9.bin')
    p.add_argument('--spacing',type=float,nargs='+',default=[.10,.075])
    args=p.parse_args()
    meshes,links,wts=read(args.bin)
    sections=railshape(json.loads(gzip.decompress(args.bin.read_bytes())))
    r=weight(json.loads((args.work/'masses.json').read_bytes()),meshes)
    whole=json.loads((args.work/'whole.json').read_bytes())
    meshes['arm_sweep']=(min(row['a'] for row in whole),max(row['a'] for row in whole))
    smax=max(t['x'] for t in whole)/axis[0]
    tray=evaluate_post(tray_model(wts,np.array(links['Tray']['center'])))
    travel=np.linspace(-.5,3.5,81)
    near=[beams(*r[:2],wts,x/axis[0],sections) for x in travel]
    far=[beams(*r[:2],wts,s,sections) for s in np.linspace(3.5/axis[0],smax,151)]
    output=dict(roller_stops=tray,arm_loaded_kg=sum(t['m'] for t in r[1]),
                moving_carriage_kg=sum(t['m'] for t in r[0]+r[1]),
                max_horizontal_in=float(smax*axis[0]),mesh=[],rail={},pulse=pulse(*r[:2],wts,whole,smax),
                guide_loads_home=tower_load(*r[:2],wts,0),
                guide_loads_raised=tower_load(*r[:2],wts,smax))
    output['superseded_pin_sensitivity']=check_pins(output['pulse'])
    output['proposed_pads']=pad_demand(output['pulse'])
    # The positive axial support axis grows monotonically beyond +3.5 in.
    # Include every vertex of each new combined carrier plus the motor.
    roller=np.array(links['Roll1']['center'])[::2]
    rmax=np.linalg.norm(meshes['DR-UPPER-0'][0][:,::2]-roller,axis=1).max()
    diag=(axis-normal)/np.sqrt(2)
    base=min(np.min((meshes[k][0][:,::2]-roller)@diag) for k in ('S1061','S0826','S1080'))-rmax
    slots=np.linspace(3.5/axis[0],smax,151)
    output['far_diagonal']=dict(rigid_first_in=base+slots[0]/np.sqrt(2),
        after_rail_in=min(base+s/np.sqrt(2)-max(peaks(np.array([1,r0])@u[i]['dz'])
            for i in [-1,1] for r0 in [-4.7,3.6]) for u,s in zip(far,slots)))
    for name,d in [('near',near),('far',far)]:
        table=output['rail'][name]={}
        for k in sections:
            table[k]=max((u[i]['stress'][k] for i in [-1,1] for u in d),key=lambda row:row['peak_psi'])
        for ax in ['dy','dz']:
            table[ax+'_in']=max(peaks(np.array([1.,-4.2])@u[i][ax]) for i in [-1,1] for u in d)
    high=max((row for row in whole if row['ring']=='held'),key=lambda row:row['a'])
    elevated=shifted(r,high['a'])
    output['elevated']={'horizontal_in':high['x'],'arm_deg':np.degrees(high['a'])}
    for h in args.spacing:
        summary=dict(spacing_in=h,web={},root={},contacts={})
        for side,key in [(1,'S1061'),(-1,'S0826')]:
            model=fe(meshes[key],h)
            beam=np.array([u[side]['dz'] for u in near])
            summary['web'][key]=dict(elements=len(model['c']),
                responses=[fe_cases(model,r[1],r[2],side,a) for a in (0,.5,1)])
            summary['contacts'][key]=signed_web(model,r,side,1,travel,beam,tray,meshes)
            if side==1:
                output['elevated']['reaction_member']=return_load(model,elevated,1,meshes,travel,beam,tray)
                output['elevated']['reaction_member'].pop('signed')
                output['elevated']['reaction_member'].pop('motor_gap_in')
                output['elevated']['reaction_member'].pop('plate_gap_in')
                output['elevated']['web']=fe_cases(model,elevated[1],elevated[2],1,1)
                for frac in (0,.5,1):
                    result=return_load(model,r,frac,meshes,travel,beam,tray)
                    for k,v in result.pop("signed").items():
                        summary['contacts'][k+'_'+str(frac)]=v
                    summary['root'][str(frac)]=result
        summary['governing']=[]
        for index in range(4):
            pair=min(((k,v[index]) for k,v in summary['contacts'].items()),key=lambda it:it[1]['with_allowances_in'])
            summary['governing'].append(dict(part=pair[0],**pair[1]))
        output['mesh'].append(summary)
        print(h,json.dumps(summary['governing']),flush=True)
    (args.work/'impact.json').write_text(json.dumps(output,indent=1,allow_nan=False)+'\n')
if __name__=='__main__':run()
