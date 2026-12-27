"""Onyx coupled bending and linear base excitation at the stationary Gem pose.

Run after node verification/onyx27/loads.cjs WORK. All dimensions inches and
loads lbf unless labelled. No physics engine parameters are changed here.
"""
import argparse,gzip,json,sys
import numpy as np
from pathlib import Path
from scipy.spatial import ConvexHull
sys.path.append(str(Path(__file__).resolve().parent.parent/'impact-load'))
from impact_load import read,weight,shifted,A,Y,Q,C,E,G,g0,N
D=np.array([A,Y,Q])
def hybrid(span,t,bend,force,group):
    # Complementary energy of a partially composite two-layer beam. Each
    # layer carries local bending. A self-equilibrated axial couple N*d
    # transfers between layers with shear flow dN/dx in the adhesive.
    # Zero axial load at both free ends of the cap, continuous across steps.
    from scipy.linalg import solveh_banded
    a,b=span[:-1],span[1:]
    l=b-a
    cc=(a+b)/2
    w=.926
    k=49580*w/(.022 if group=='Frame' else .031)
    ratio=11.00e6/E
    H=list(); stress=[]; shear=[]
    D=np.zeros(len(cc)+1); off=np.zeros(len(cc)); F=np.zeros((len(cc)+1,bend.shape[-1]))
    for i,x in enumerate(cc):
        A0,I0,c0,p0=section(None,t[0],x+1.73e-7,True)
        A1,I1,c1,p1=section(None,t[1],x+1.73e-7,True)
        r=c1-c0
        R=np.linalg.inv(I0+ratio*I1)
        h=(r@R@r+1/A0+1/(ratio*A1))/E
        g=r@R@bend[i]/E
        # Linear axial force over each element.
        D[i:i+2]+=h*l[i]/3+1/(k*l[i])
        off[i]=h*l[i]/6-1/(k*l[i])
        F[i:i+2]+=.5*l[i]*g
        H.append((A0,A1,R,r,p0,p1))
    forces=np.zeros(F.shape)
    forces[1:-1]=solveh_banded(np.array([D[1:-1],off[1:]]),F[1:-1],lower=True)
    compliance=np.zeros((bend.shape[-1],bend.shape[-1]))
    glue=np.diff(forces,axis=0)/l[:,None]
    for i,(A0,A1,R,r,p0,p1) in enumerate(H):
        B=bend[i]
        V=force[i]
        # Wall bending and the effective axial stiffness at both ends.
        for j in (0,1):
            n=forces[i+j]
            m=R@(B+V*(j-.5)*l[i]-r[:,None]*n[None,:])
            stress.append(p0@m-n/A0)
            shear.append(ratio*(p1@m)+n/A1)
        # Condensed complementary energy after solving for the coupled
        # axial loads. Section shear compliance is included by the caller.
        compliance+=B.T@R@B*l[i]/E
    compliance-=F.T@forces
    return compliance,np.vstack(stress),np.vstack(shear),glue/w



def section(v,tri,at,separate=False):
    # Ordered cut segments in the actual local Y/normal plane, including holes.
    t=tri[(tri[:,:,0].min(1)<at)&(tri[:,:,0].max(1)>at)]
    d=t[:,:,0]-at
    i,j=np.where((d<0)!=(np.roll(d,1,axis=1)<0))
    a,b=t[i,j],t[i,j-1]
    p=(a+(b-a)*((at-a[:,0])/(b[:,0]-a[:,0]))[:,None])[:,1:]
    e,f=p[::2],p[1::2]
    q=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
    dr=f-e
    cr=(e[:,0]*f[:,1]-e[:,1]*f[:,0])*np.sign(q[:,1]*dr[:,1]-q[:,2]*dr[:,0])
    area=cr.sum()/2
    centroid=cr@(e+f)/(6*area)
    I=(e.T@(cr[:,None]*(2*e+f))+f.T@(cr[:,None]*(2*f+e)))/24-area*np.outer(centroid,centroid)
    inv=np.linalg.inv(np.sign(area)*I)
    assert np.linalg.det(inv)>0 and abs(area)>.025
    if separate:return abs(area),np.sign(area)*I,centroid,p[ConvexHull(p).vertices]-centroid
    return abs(area),inv,(p[ConvexHull(p).vertices]-centroid)@inv

def data(blob,parts,pose,payload,nbins):
    mesh,_,members=read(blob)
    raw=json.loads(gzip.decompress(blob.read_bytes()))
    frame,arm,_=shifted(weight(parts,mesh),pose['a'])
    ring=next(q for q in arm if q['id']=='payload')
    ring['m']=payload
    r=pose['x']/A[0]
    h=(r-18.45)/2
    u=r-8.99
    items={q[0]:q for q in raw['items']}
    rails={}
    masses=[]
    # Keep separate masses for left/right carriage and distal wrist, accounting for
    # the offset and pitch/yaw inertia. The shoe response is a massless probe.
    for group in [frame,arm[:-1],[ring]]:
        for sign in (1,-1):
            pts=[q for q in group if (q['P'][1]>=0)==(sign==1)]
            if not pts:continue
            m=sum(q['m'] for q in pts)
            p=sum(np.asarray(q['P'])*q['m'] for q in pts)/m
            masses.append((m,'Carriage',0,(p-C)@D.T))
    masses.append((0.,'Carriage',0,np.zeros(3)))
    shoe=len(masses)-1
    for s in (-1,1):
        for stage,key in enumerate(('S0615','S0686','S0757') if s<0 else ('S0850','S0921','S0992')):
            k,n,l,mi,_,p,rot,mat,*_=items[key]
            v,t=raw['mesh'][mi]
            v=np.asarray(v).reshape(-1,3)*.001
            # Some exports store the part at its assembled position.
            for i,angle in enumerate(rot):
                j,o=(i+1)%3,(i+2)%3
                co,si=np.cos(angle),np.sin(angle)
                v[:,[j,o]]=v[:,[j,o]]@np.array([[co,si],[-si,co]])
            v=(v+p-[5.085,s*[10.05,8.97,7.89][stage],16.86525])@D.T
            tri=v[np.asarray(t).reshape(-1,3)]
            def volume(q):
                return abs(np.einsum('ij,ij->i',q[:,0],np.cross(q[:,1],q[:,2])).sum()/6)*.0254**3
            distributed=volume(tri)*2810
            pieces=[tri]
            for prefix,rho in [('BOX-',1600),('BOND-',1500)]:
                piece=items.get(prefix+k)
                if not piece:continue
                assert piece[5]==p and piece[6]==rot
                xyz,idx=raw['mesh'][piece[3]]
                q=np.asarray(xyz).reshape(-1,3)[np.asarray(idx).reshape(-1,3)]*.001
                distributed+=volume(q)*rho
                if prefix=='BOX-':pieces.append(q)
            rails[s,stage]=(k,v,tuple(pieces))
            group=('Frame','Mast1','Mast2')[stage]
            # Distribute actual rail volume, including guide ribs and new chambers.
            center=np.array([5.085,0.,16.86525])
            w=[q for q in members if q['grp']==group and q['P'][1]*s>0 and q['id'] not in (k,'BOX-'+k,'BOND-'+k)]
            wm=np.array([[q['m'],np.clip((q['P']-center)@A,-12.8,12.8)] for q in w]).reshape(-1,2)
            edge=np.linspace(-12.87,12.87,nbins+1)
            for lo,hi in zip(edge[:-1],edge[1:]):
                m=wm[(wm[:,1]>=lo)&(wm[:,1]<hi)]
                # Integrate the signed volumes: centroid distribution by length
                # is approximated with the segment midpoint and uniform rail mass.
                mass=distributed/nbins
                x=(mass*(lo+hi)/2+m[:,0]@m[:,1])/(mass+m[:,0].sum())
                masses.append((mass+m[:,0].sum(),group,s,[x,0.,0.]))
    return masses,shoe,rails,u,h

def guide_span(rails, h, stage):
    # Pairwise projected overlap on the actual loaded end. The second
    # interface has no wing extension. Ends of the original track are ±12.850.
    if stage==2:return 25.70-h
    def contact_end(s,k,sign,y):
        v=rails[s,k][1]
        sel=(v[:,1]*s*y>.471)&(np.abs(v[:,2])>.520)&(np.abs(v[:,2])<.89)
        return np.max(v[sel,0]*sign)
    return min(contact_end(s,0,1,-1)+contact_end(s,1,-1,1) for s in (-1,1))-h

def influence(dataset,dx):
    masses,shoe,rails,u,h=dataset
    dof=3*len(masses)
    compliance=np.zeros((dof,dof))
    load=np.eye(dof).reshape(len(masses),3,dof)
    car=np.array([g=='Carriage' for m,g,s,p in masses])
    F=load[car].sum(0)
    M=sum(np.cross(p,L.T).T for (m,g,s,p),L in zip(masses,load) if g=='Carriage')
    responses={}
    def record(key,op):
        responses[key]=np.atleast_2d(op)
    for stage,span,width in [(0,2*h+9.46,15.30),(1,h/2,19.02),(2,1.5*h,16.86)]:
        tag=['Carriage','Mast1','Mast2'][stage]
        yaw=M[2]+(u-span)*F[1]
        axial=F[0].copy()
        if stage:
            for (m,g,s,p),L in zip(masses,load):
                if g=='Mast2' or (g=='Mast1' and stage==1):
                    yaw+=(p[0]+h*(2 if g=='Mast2' else 1)-span)*L[1]-s*(7.89 if g=='Mast2' else 8.97)*L[0]
                    axial+=L[0]
        record(tag+'_equal_axial_lbf',axial/2)
        record(tag+'_full_yaw_lbf_in',yaw)
        record(tag+'_diff_axial_lbf',np.stack([axial/2+yaw/width,axial/2-yaw/width]))
    for side in (-1,1):
        prefix='left' if side<0 else 'right'
        # Captured shoes on 15.30 in spacing react roll. Opposed shoe ends
        # carry pitch/yaw, assigning no couple resistance to the paired detents.
        pitch=2.90
        loc=np.array([u-pitch/2,u+pitch/2])
        L=np.array([[F[1]/4+i*M[2]/(2*pitch),F[2]/4+side*M[0]/30.60-i*M[1]/(2*pitch)] for i in (-1,1)])
        for stage in (2,1,0):
            k,v,pieces=rails[side,stage]
            t=pieces[0]
            group=('Frame','Mast1','Mast2')[stage]
            center=h*stage
            support=center-h/2 if stage else 0.
            half=guide_span(rails,h,stage)/3 if stage else 12.80
            lo,hi=support-half,support+half
            pts=[(p[0]+center,l[1:]) for (m,g,s,p),l in zip(masses,load) if g==group and s==side]
            loc=np.r_[loc,[p[0] for p in pts]]
            L=np.concatenate([L,np.array([p[1] for p in pts])])
            reactions=-np.einsum('ij,jal->ial',np.array([hi-loc,loc-lo])/(hi-lo),L)
            for f,axis in enumerate(('lateral','normal')):
                record(prefix+'_'+group+'_support_'+axis+'_lbf',reactions[:,f])
            stations=np.r_[loc,lo,hi]
            loads=np.concatenate([L,reactions])
            assert abs(loads.sum(0)).max()<1.e-6
            assert abs(np.einsum('i,ijl->jl',stations,loads)).max()<1.e-6
            # Audit the outboard guide extensions independently. A uniformly
            # loaded end zone extends beyond the original last supported section.
            if stage in (0,1) and guide_span(rails,h,1)>2.7:
                length=guide_span(rails,h,1)/3
                gap=guide_span(rails,h,1)/2+h/2-12.85
                root=12.8521 if stage==0 else -12.8521
                area0,_,coeff=section(v,t,root)
                force=L[1] if stage==0 else reactions[0]
                record(k+'_return_bending_psi',(coeff@force)*(gap**2/(2*length)))
                record(k+'_return_mean_shear_psi',force*(gap/length/area0))
            # Unit-load virtual work. The inverse 2x2 sectional tensor carries
            # the product of inertia of an unsymmetrical rail through every cut.
            xx=np.unique(np.r_[np.linspace(center-12.85,center+12.85,1+int(np.ceil(25.7/dx))),stations])
            bonded=len(pieces)>1
            if bonded:
                lo_cap,hi_cap=pieces[1][:,:,0].min(),pieces[1][:,:,0].max()
                cut=np.linspace(lo_cap,hi_cap,1+int(np.ceil((hi_cap-lo_cap)/min(dx,.085))))
                xx=np.unique(np.r_[xx,cut+center,2.80+center])
                xx=xx[np.r_[True,np.diff(xx)>1.e-6]]
            moment=[]; shear=[]; area=[]; stress=[]
            capped=[]
            for a,b in zip(xx[:-1],xx[1:]):
                x=(a+b)/2
                dist=x-stations
                B=np.einsum('i,ijl->jl',np.maximum(0,dist),loads)
                V=loads[dist>0].sum(0)
                A0,I,coeff=section(v,t,x-center+1.73e-7)
                if bonded and lo_cap<x-center<hi_cap:
                    capped.append(len(moment))
                    compliance+=V.T@V/(G*.040)*(b-a)
                else:
                    compliance+=(B.T@I@B/E+V.T@V/(G*.040))*(b-a)
                    stress.append(coeff@B)
                moment.append(B);shear.append(V);area.append(A0)
            if bonded:
                dH,alloy,skin,glue=hybrid(xx[capped[0]:capped[-1]+2]-center,pieces,
                       np.asarray(moment)[capped],np.asarray(shear)[capped],group)
                compliance+=dH
                stress.append(alloy)
                record(k+'_laminate_psi',skin)
                record(k+'_bond_shear_psi',glue)
            # Evaluate both banks of structural steps explicitly. Midpoint
            # integration can miss peaks at abrupt changes of section.
            if stage!=2:
                for x0 in (-11.30,-10.2827,-10.26,-9.8777,-9.4727,-9.42,-3.60,-2.40,2.40,2.80,9.4773,9.8823,10.2873,11.28,11.30):
                    for xn in (x0-.00141,x0+.00141):
                        if bonded and lo_cap<xn<hi_cap:continue
                        _,_,coef=section(v,t,xn+1.73e-7)
                        B=np.einsum('i,ijl->jl',np.maximum(0,xn+center-stations),loads)
                        stress.append(coef@B)
            record(k+'_bending_psi',np.vstack(stress))
            record(k+'_mean_shear_psi',(np.array(shear)/np.array(area)[:,None,None]).reshape(-1,dof))
            record(k+'_root_moment_lbf_in',np.array(moment).reshape(-1,dof))
            loc=np.array([lo,hi]);L=-reactions
    for index,name in [(shoe,'carriage'),(shoe-1,'payload')]:
        for j,axis in enumerate(('rail','lateral','normal')):
            record(name+'_'+axis+'_in',compliance[index*3+j])
    return compliance,responses

def skin_limits():
    # Isotropic comparison. Use lean-lift/laminate.py for the composite layup.
    # Long simply supported plates in uniaxial compression, k = 4.
    # The guide overhang return has one free edge, k = .43.
    return {key:k*np.pi**2*E/(12*(1-.33**2))*(t/span)**2 for key,t,span,k in (
        ('middle_side',.041,1.2115,4), ('middle_center',.046,1.210,4),
        ('fixed_outboard',.041,.935,4), ('fixed_upper',.041,.864,4),
        ('closed_belt_channel',.045,1.13,4), ('overhang_return',.083,.831,.43))}
def peak(v): return np.abs(v[...,0])+np.hypot(v[...,1],v[...,2])
def ways(N,Y,span):
    # N and Y are signed load coefficients at each support. Treat one third
    # of the overlap as a loaded zone per end. Two parallel T sections.
    length=span/2
    fz,fy=N/2,Y/4
    def root(width,axial,shear,arm,side_arm):
        # Combined reversible bending over all azimuths. The larger of
        # abs(A+B) and abs(A-B) is abs(A)+abs(B) at any single azimuth.
        area=length*width
        normal=(1+6*side_arm/width)*axial
        bending=6*arm/width*shear
        sigma=np.maximum(peak(normal+bending),peak(normal-bending))/area
        return np.hypot(sigma,np.sqrt(3)*1.5*peak(shear)/area)
    return dict(
        bearing_normal=peak(N)/(2*.067*length),
        bearing_lateral=peak(Y)/(4*.024*length),
        male_root=root(.122,2*fy,fz,.1045,0),
        female_root=root(.089,fy,fz,.0355,.0585),
        flange=root(.067,0,fy,.016,0))

observer=None
def solve(ds,dx,dt,pulses,external=None):
    m,shoe,rails,u,h=ds
    H,ops=influence(ds,dx)
    kg=np.repeat(np.array([q[0] for q in m]),3)
    # lbf times s^2/in. Resolve the true excitation vectors. Gravity is always
    # present. Horizontal direction is continuous, not a worst-of-cardinal scan.
    mass=np.sqrt(kg*.0254/N)
    f=np.tile(-D@np.array([[0.,5.,0.],[0.,0.,5.],[1.,0.,0.]])*g0/N,(len(m),1))*kg[:,None]
    Hm=mass[:,None]*H*mass[None,:]
    v,modes=np.linalg.eigh(Hm)
    ix=np.flatnonzero(v>1.e-11)[::-1]
    w=1/np.sqrt(v[ix]); modes=modes[:,ix]
    part=modes.T@np.divide(f[:,1:],mass[:,None],out=np.zeros_like(f[:,1:]),where=mass[:,None]>0)
    phi=mass[:,None]*modes
    resid=f[:,1:]-phi@part
    cases={'static':f[:,None,:]}
    for T in pulses:
        # Undamped q'' + w² q = w² sin(pi*t/T) from rest, then free vibration.
        tau=np.arange(0.,max(.8,2*np.pi/w[0]+T),dt)
        om=np.pi/T
        def sine(t):
            return (np.sin(t*om)-om/w[:,None]*np.sin(w[:,None]*t))*(w*w/(w*w-om*om))[:,None]
        response=sine(tau)+sine(np.maximum(0,tau-T))
        base=np.where(tau<T,np.sin(tau*om),0.)
        p=np.empty((len(kg),len(tau),3))
        p[:,:,0]=f[:,0,None]
        for j in range(2):
            p[:,:,j+1]=(phi*part[:,j])@response+resid[:,j,None]*base
        cases[str(round(T*1000))+'ms']=p
    if external is not None:
        calculate,inputs=external
        for key,case in inputs.items():
            cases[key]=calculate(w,phi,part,resid,f[:,0],dt,case)
    if observer is not None:observer(ds,cases,dt)
    for key in ('33ms','67ms'):
        if key not in cases:continue
        for scale in (2,4):cases[key+'_'+str(scale*5)+'g']=cases[key]*np.array([1,scale,scale])
    result=dict(masses_kg={g:sum(q[0] for q in m if q[1]==g) for g in ['Carriage','Mast2','Mast1','Frame']},
                guide_overlaps_in=[guide_span(rails,h,i) for i in (1,2)],first_hz=(w[:8]/(2*np.pi)).tolist(),span_stations_in=[u,h],response={})
    for case,q in cases.items():
        out={}
        for name,op in ops.items():
            # A scalar attains its exact directional peak at atan2(Y,X) or antipode.
            best=None
            for i in range(0,len(op),768):
                z=op[i:i+768]
                a,b,c=[z@q[:,:,j] for j in range(3)]
                vals=np.abs(a)+np.sqrt(b*b+c*c)
                j,k=np.unravel_index(np.argmax(vals),vals.shape)
                if best and vals[j,k]<best[0]:continue
                best=(vals[j,k],dict(peak=vals[j,k],degrees=(np.degrees(np.arctan2(c[j,k],b[j,k]))+(180 if a[j,k]<0 else 0))%360,t=k*dt,
                                      row=int(i+j),g=a[j,k],x5=b[j,k],y5=c[j,k]))
            out[name]=best[1]
        for stage in ('Mast1','Mast2'):
            for left in ('left','right'):
                span=guide_span(rails,h,1 if stage=='Mast1' else 2)*2/3
                y=ops[left+'_'+stage+'_support_lateral_lbf']
                n=ops[left+'_'+stage+'_support_normal_lbf']
                # Guide root and flank checks from impact-guide/strength.py.
                y=(y@q.reshape(len(kg),-1)).reshape(2,-1,3)
                n=(n@q.reshape(len(kg),-1)).reshape(2,-1,3)
                for key,a in ways(n,y,span).items():
                    out[left+'_'+stage+'_'+key+'_psi']=dict(peak=float(a.max()))
        # The spectral norm bounds all simultaneous axes without combining
        # impossible independent maxima at different instants or directions.
        for group in ('carriage','payload'):
            z=np.stack([ops[group+'_'+name+'_in'][0] for name in ('rail','lateral','normal')])
            R=(z@q.reshape(len(kg),-1)).reshape(3,-1,3).transpose(1,0,2)
            r=np.linalg.norm(R[:,:,0],axis=1)+np.linalg.svd(R[:,:,1:],compute_uv=False)[:,0]
            out[group+'_radius_bound_in']=dict(peak=float(r.max()))
        result['response'][case]=out
    # Single-sided play at the two contact centers per stage. This is
    # kinematic travel, not an increase in elastic stress or a shock model.
    result['clearance_play_in']={}
    for du,group in [(0.,'carriage'),(m[shoe-1][3][0],'payload')]:
        target=u+du
        def play(delta):
            return sum(delta*max(1,2*abs(target-x)/span) for x,span in
                [(u,2.90),(1.5*h,guide_span(rails,h,2)*2/3),(.5*h,guide_span(rails,h,1)*2/3)])
        result['clearance_play_in'][group]=dict(lateral=play(.002),normal=play(.004))
    if any(len(m[2])>1 for m in rails.values()):result['panel_buckling_estimates_psi']=skin_limits()
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('work',type=Path)
    p.add_argument('--bin',type=Path,default=Path(__file__).resolve().parents[3]/'src/crystal/onyx-r9.bin')
    p.add_argument('--output',type=Path,default=Path('mast-response.json'))
    p.add_argument('--payload',type=float,default=1.746784)
    p.add_argument('--dt',type=float,default=.001)
    p.add_argument('--dx',type=float,default=.20)
    p.add_argument('--bins',type=int,default=5)
    p.add_argument('--pulses',type=float,nargs='*',default=[.033,.050,.067,.100,.150])
    args=p.parse_args()
    rows=json.loads((args.work/'masses.json').read_bytes())
    whole=json.loads((args.work/'whole.json').read_bytes())
    pose=next(r for r in whole if r['k']=='gem' and r['t']>=3.58)
    ds=data(args.bin,rows,pose,args.payload,args.bins)
    out=solve(ds,args.dx,args.dt,args.pulses)
    out['pose']={k:pose[k] for k in ('k','x','t','a','ring')}
    out['payload_kg']=args.payload
    out['rail_pitch_deg']=float(np.degrees(np.arctan(.65)))
    print('kg',json.dumps(out['masses_kg']),'First frequencies, Hz',out['first_hz'][:5])
    for case,vals in out['response'].items():
        print(case,'lateral / normal (in), bending / guide (ksi)', *[round(vals['carriage_'+d+'_in']['peak'],3) for d in ('lateral','normal')],*[round(max(v['peak'] for k,v in vals.items() if k.endswith(end))/1000,3) for end in ('bending_psi','root_psi')])
    args.output.write_text(json.dumps(out,indent=2)+'\n')
if __name__=='__main__':main()
