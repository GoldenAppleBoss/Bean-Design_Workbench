"""Stationary Gem hold. Loads are derived from the same base-excited mast solve."""
import sys, json, argparse, math
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'bumper-mast'))
import response
from impact_load import read, weight, shifted, C, P, A, Y, Q, N
from response import D

def norm(x):return abs(x[...,0])+np.hypot(x[...,1],x[...,2])
def vmax(x):return float(np.max(norm(x)))
def vectorpeak(x,z):
    # Bound joint norm using the maximum singular value of the horizontal
    # coefficient matrix plus the norm of the gravity vector.
    m=np.stack([x,z],1)
    return float((np.linalg.norm(m[:,:,0],axis=1)+np.linalg.svd(m[:,:,1:],compute_uv=False)[:,0]).max())
def calc(cases,args,pose,masssets,ds,dt):
    arm=masssets[1]
    a=pose['a']+.16021326679624617
    w=P.copy()
    x,z=-P[0],14.35-P[2]
    w[0]+=math.cos(a)*x-math.sin(a)*z
    w[2]+=math.sin(a)*x+math.cos(a)*z
    points=[]
    for group in [arm[:-1],[arm[-1]]]:
        for s in (1,-1):
            pts=[q for q in group if (q['P'][1]>=0)==(s==1)]
            if not pts:continue
            # Generalized arm torque reflects the linkage wrist rate 1/22.

            def effective(t):
                x=np.array(t['P'])
                if t['grp']!='Arm':x=w+(x-w)/22
                return x-P
            p=sum(q['m']*effective(q) for q in pts)/sum(q['m'] for q in pts)
            points.append(p)
    masses,shoe,rails,u,h=ds
    results={}
    more={k+'_'+str(5*s)+'g':cases[k]*np.array([1,s,s]) for k in ['33ms','67ms'] if k in cases for s in (2,4)}
    for name,f in {**cases,**more}.items():

        q=f.reshape(len(masses),3,-1,3)
        # Estimate residual arm reaction from the acceleration of each
        # moving mass group, including the separate ring centroid.
        armQ=q[shoe-len(points):shoe]
        arm_world=np.einsum('ij,njtk->nitk',D.T,armQ)
        moment=sum(p[0]*F[2]-p[2]*F[0] for p,F in zip(points,arm_world))
        fsum=q[:shoe].sum(0)
        xyz=[m[3] for m in masses[:shoe]]
        M=sum(np.einsum('tki->itk',np.cross(p,np.einsum('itk->tki',F))) for p,F in zip(xyz,q[:shoe]))
        T=vmax(moment)
        summary=dict(arm_moment_nm=T*.0254*N,arm_single_dog_lbf=T/1.285,
                     arm_X60_current_A=T*.0254*N/(7.09/366*25*.89),
                     opposed_axial={},normal_plus_axial_bound_lbf={})
        for stage,span,width,count in [(0,2*h+9.46,15.30,1),(1,11.14,19.02,2),(2,h+11.14,16.86,2)]:
            tag=['Carriage','Mast1','Mast2'][stage]
            yaw=M[2]+(u-span)*fsum[1]
            axial=fsum[0].copy()
            if stage:
                for (m,g,s,p),L in zip(masses,q):
                    if g=='Mast2' or (g=='Mast1' and stage==1):
                        yaw+=(p[0]+h*(2 if g=='Mast2' else 1)-span)*L[1]-s*(7.89 if g=='Mast2' else 8.97)*L[0]
                        axial+=L[0]
            single=max(vmax(axial/2+s*yaw/width) for s in [-1,1])
            summary['opposed_axial'][tag]=dict(both_lbf=vmax(axial),balanced_row_lbf=vmax(axial/2),
                                             with_yaw_row_lbf=single,balanced_pair_per_pin_lbf=single/count)
            if not stage:
                summary['hoist_X60_current_A']=vmax(axial)*N*(.085/math.pi)/(7.09/366*9*.89)
                lift=0
                for s in [-1,1]:
                    # Cumulative rail-normal support on that side if the
                    # shoe lock takes that resultant as well as axial load.
                    normal=fsum[2]/2+s*M[0]/15.30
                    lift=max(lift,vectorpeak(axial/2-s*yaw/width,normal))
                summary['normal_plus_axial_bound_lbf']['Carriage']=lift
        # Directional acceleration in the withdrawal direction of the dog.
        # Every nonzero mass station in each supporting member is screened.
        summary['outboard_g']={}
        for group in ['Carriage','Mast2','Mast1','Frame']:
            summary['outboard_g'][group]=max(vmax(Q[1])*N/(9.80665*m)
                for (m,g,s,p),Q in zip(masses,q) if m>0 and g==group)
        results[name]=summary
    return results

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('work',type=Path)
    ap.add_argument('--bin',type=Path,default=Path(__file__).resolve().parents[3]/'src/crystal/onyx-r9.bin')
    ap.add_argument('--output',type=Path,default=Path('dog-loads.json'))
    args=ap.parse_args()
    rows=json.loads((args.work/'masses.json').read_bytes())
    whole=json.loads((args.work/'whole.json').read_bytes())
    pose=next(r for r in whole if r['k']=='gem' and r['t']>=3.58)
    masssets=shifted(weight(rows,read(args.bin)[0]),pose['a'])
    ds=response.data(args.bin,rows,pose,1.746784,5)
    out={}
    def collect(dataset,cases,dt):
        out.update(calc(cases,args,pose,masssets,dataset,dt))
    response.observer=collect
    summary=response.solve(ds,.20,.001,[.033,.050,.067,.100,.150])
    print('kg',summary['masses_kg']); print('largest 5g outward accelerations',max(max(r['outboard_g'].values()) for k,r in out.items() if '_' not in k))
    for key,row in out.items():
        print(key,round(row['arm_moment_nm'],2),round(row['arm_single_dog_lbf'],1),
              {tag:round(q['with_yaw_row_lbf'],2)for tag,q in row['opposed_axial'].items()},
              round(row['normal_plus_axial_bound_lbf']['Carriage'],2))
    args.output.write_text(json.dumps(out,indent=2)+'\n')
if __name__=='__main__':main()
