"""Impact while facing the Cave. Run after contact.py, from the Workbench root."""
import gzip,math,json,sys
from pathlib import Path
from contact import striker,inch,g,table
import numpy as np

def dock():
    # Cave CAD in centi-inches, projected onto inspector docking heading.
    d=json.load(gzip.open('src/crystal/elements.gz'))
    a=7*math.pi/8
    frame=np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]])
    vertices=[]
    for key,_,xyz,faces in d['cave']:
        p=np.array(xyz).reshape(-1,3)*.01
        if p[:,2].max()<1.55 or p[:,2].min()>6.59:continue
        # Clip each triangular face to the height and width of the front bumper.
        p[:,:2]=p[:,:2]@frame
        for tri in p[np.array(faces).reshape(-1,3)]:
            pts=list(tri)
            for axis,sign,limit in ((2,-1,-1.55),(2,1,6.59),(1,-1,17.023),(1,1,17.023)):
                q=[]
                for prev,v in zip(pts[-1:]+pts[:-1],pts):
                    u,w=sign*prev[axis]-limit,sign*v[axis]-limit
                    if (u>0)!=(w>0):q.append(prev+(v-prev)*u/(u-w))
                    if w<=0:q.append(v)
                pts=q
            vertices.extend((v[0],key) for v in pts)
    face,part=max(vertices)
    # The display mesh is full size. Two different docking conventions should
    # not be interpreted as a measured initial compression.
    return dict(Cave_part=part,face_in=float(face),dock_in=1.557/inch,
                centered_gap_in=1.557/inch-18.8-face,
                CAD_origin_gap_in=1.557/inch-21.35-face,
                inspector_surrogate_radius_in=.98/inch,
                backed_model_initial_gap_in=0.)
def solve(mass,speed,angle,crush,n,unload,wall,dt=.00002,history=None):
    # E at peak compression of the *fixed target* reference sets k. Hold k
    # fixed for other speeds, angles, a free target and a compliant backstop.
    K=(n+1)*.5*striker*6.2**2/(crush*inch)**(n+1)
    vi=speed*math.cos(math.radians(angle))
    energy=.5*striker*vi**2
    a=b=u=t=prev_a=prev_b=Fi=Fw=0.
    v=vi
    mx=net=wallmax=back=0.
    imp=wallimp=0.
    bottom=False
    for i in range(int(.20/dt)):
        # Velocity Verlet on the two translational coordinates. Normal forces
        # only, no grip or wheel constraint. 'unload' is a force multiplier
        # on unloading, i.e. an idealized hysteresis loop.
        v-=Fi/striker*dt/2
        u+=(Fi-Fw)/mass*dt/2
        a+=v*dt
        b+=u*dt
        x=max(0.,a-b)
        y=max(0.,b) if wall else 0.
        if x>5*inch or y>2.5*inch:
            bottom=True
            break
        prev_a=max(prev_a,x)
        prev_b=max(prev_b,y)
        Fi=K*x**n*(1 if v>=u else unload)
        Fw=K*(2*y)**n*(1 if u>=0 else unload)
        v-=Fi/striker*dt/2
        u+=(Fi-Fw)/mass*dt/2
        if history is not None:history.append((Fi-Fw)/(mass*g))
        imp+=Fi*dt
        wallimp+=Fw*dt
        t+=dt
        mx=max(mx,Fi)
        wallmax=max(wallmax,Fw)
        net=max(net,Fi-Fw)
        back=max(back,Fw-Fi)
        if x==0 and v<=u and y==0:
            break
    assert abs(striker*(vi-v)-imp)<.05
    assert abs(mass*u-imp+wallimp)<.05
    if not bottom and x==0 and y==0:
        remaining=.5*(striker*v*v+mass*u*u)
        assert remaining<1.003*energy
        if unload==1:assert abs(remaining-energy)<.0001*energy
    return dict(face='rear' if wall else 'side',speed_mps=speed,incidence_deg=angle,
                reference_in=crush,exponent=n,unload=unload,normal_energy_J=energy,
                peak_contact_N=mx,peak_wall_N=wallmax,peak_net_g=net/(mass*g),
                reverse_g=back/(mass*g),contact_crush_in=prev_a/inch,front_crush_in=prev_b/inch,
                contact_impulse_Ns=imp,wall_impulse_Ns=wallimp,
                response_ms=t*1000,bottomed=bottom)
def main(root):
    M=json.loads((root/'contact.json').read_bytes())['reference']['mass_kg']
    clearance=dock()
    rows=[solve(M,v,angle,d,n,h,wall) for v in (3,4.8,4.978,6.2)
          for angle in (0,15,30,45,60,75) for d in (2,3,4)
          for n in (1,2) for h in (.25,1) for wall in (False,True)]
    assert len(rows)==576
    table(root/'parked.csv',rows)
    result={'dock':clearance,'rows':len(rows),'bottomed':sum(r['bottomed'] for r in rows)}
    for side in ('side','rear'):
        for v in (4.8,4.978,6.2):
            rr=[r for r in rows if r['speed_mps']==v and r['face']==side and r['incidence_deg']==0 and not r['bottomed']]
            worst=max(rr,key=lambda r:r['peak_contact_N'])
            check=solve(M,v,0,worst['reference_in'],worst['exponent'],worst['unload'],side=='rear',.00001)
            assert abs(check['peak_contact_N']/worst['peak_contact_N']-1)<.001
            result[side+'_'+str(v)]=[min(x[k] for x in rr) if j==0 else max(x[k] for x in rr)
                for j,k in enumerate(('peak_contact_N','peak_contact_N','peak_net_g','reverse_g'))]
    result['range_columns']=['min_peak_N','max_peak_N','max_positive_g','max_reverse_g']
    print(json.dumps(result,indent=1))
    (root/'parked.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf8')
if __name__=='__main__':main(Path(sys.argv[1]))
