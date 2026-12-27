"""Stationary Onyx. SI units unless labelled. Run with a loads.cjs directory.
Usage from Workbench root: python verification/onyx27/bumper/contact.py OUT
"""
from pathlib import Path
import math as m
import json,sys,csv,hashlib
import numpy as np
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'impact-load'))
from impact_load import shifted,weight,read
g=9.80665
lb=.45359237
striker=130*lb
inch=.0254
nominal=69.
ring=1.746784
# Each crush assumption applies to the centered normal strike for this restraint,
# speed and mass. Keep that spring law fixed when changing incidence or offset.
def contact(speed,mass,incidence,crush_in,n=1,pinned=False,offset=0.,yaw=0.):
    normal=speed*max(0.,m.cos(m.radians(incidence))) if incidence<90 else 0.
    ref=1/(1/striker+(0 if pinned else 1/mass))
    eff=ref if not offset or pinned else 1/(1/ref+offset**2/yaw)
    E=.5*eff*normal**2
    k=(n+1)*.5*ref*speed**2/(crush_in*inch)**(n+1)
    d=((n+1)*E/k)**(1/(n+1))
    pk=k*d**n
    # Compression time from energy conservation. Substitute x=1-u²
    # in integral 0..1 of dx/sqrt(1-x^(n+1)) to avoid the endpoint.
    factor=m.pi/2 if n==1 else quad
    t=factor*d/normal if normal else 0.
    J=eff*normal
    assert abs(pk*d/(n+1)-E)<1.e-7
    return dict(kg_eff=eff,normal_mps=normal,E_J=E,crush_mm=1000*d,
        compression_ms=t*1000,compression_Ns=J,avg_distance_N=pk/(n+1),
        avg_time_N=J/t if t else 0.,peak_N=pk,
        free_CG_g=None if pinned else pk/mass/g,
        yaw_rad_s2=None if pinned or not yaw else pk*offset/yaw)
u=np.polynomial.legendre.leggauss(64)
s=(1+u[0])/2
quad=float(sum(u[1]*s/np.sqrt(1-(1-s*s)**3)))
def extended(binfile,folder,mass,payload,base_z):
    mesh,links,wts=read(binfile)
    a,b,_=shifted(weight(json.loads((folder/'masses.json').read_bytes()),mesh),.024749218953)
    pieces=[]
    for r in a+b+wts:
        if r['grp']=='Tray':continue
        dist={'Mast1':23.285887416,'Mast2':46.571774832}.get(r['grp'],65.021774832)
        p=np.array(r['P'])+np.array(links['Carriage']['axis'])*dist
        pieces.append((r['m'] if r['id']!='payload' else payload,p*inch))
    # Unweighed residual chassis at wheelbase center, height sensitivity in inches.
    cx=2.55*inch
    residual=mass-sum(w for w,_ in pieces)
    assert residual>0
    pieces.append((residual,np.array([cx,0,base_z*inch])))
    com=sum(w*p for w,p in pieces)/mass
    iz=sum(w*np.linalg.norm((p-com)[:2])**2 for w,p in pieces)
    iz+=residual*((25.85*inch)**2+(23.25*inch)**2)/12
    rock=[float(sum(w*((p[i]-com[i])**2+(p[2]-com[2])**2) for w,p in pieces)
                 +residual*inch**2*(span**2+(2*base_z)**2)/12)
          for i,span in enumerate((25.85,23.25))]
    return dict(mass_kg=mass,rock_inertia_kgm2=rock,residual_kg=residual,cg_in=(com/inch).tolist(),yaw_kgm2=float(iz))
def directions(model):
    # Quasi-static tire unloading with translational acceleration at CG.
    # Resolve the required floor center of pressure relative to the wheelbase.
    x,y,z=model['cg_in']
    height=z-4.07
    assert height>0
    for deg in range(0,360,5):
        dx,dy=m.cos(m.radians(deg)),m.sin(m.radians(deg))
        bounds=[]
        for half,c,f in [(12.925,x-2.55,dx),(11.625,y,dy)]:
            if abs(f)>1e-9:bounds.append((half+m.copysign(1,f)*c)/(height*abs(f)))
        threshold=min(bounds)
        for a in (1,2,3,4,5,7.5,10,15,20):
            F=model['mass_kg']*a*g
            yield dict(direction_deg=deg,CG_g=a,F_N=F,x_N=F*dx,y_N=F*dy,
                copX_in=x-a*height*dx,copY_in=y-a*height*dy,unload_g=threshold,
                inside_support=a<threshold)
def rocking(model,deg,amp,duration):
    """Screen the onset of rocking across one wheel line. Free horizontal slip.
    The ground reaction constrains the edge vertically. Stop at the gravity crest.
    The prescribed horizontal force stays at bumper height during the pulse.
    """
    axis=0 if deg%180==0 else 1
    x,y,z=model['cg_in']
    d=((12.925 if axis==0 else 11.625)+(x-2.55 if axis==0 else y)*(1 if deg<180 else -1))*inch
    h=z*inch
    I=model['rock_inertia_kgm2'][axis]
    M=model['mass_kg']
    q=v=0.
    critical=m.atan2(d,h)
    barrier=M*g*(m.hypot(h,d)-h)
    steps=m.ceil(duration/.0001)
    dt=duration/steps
    def rate(t,q,v):
        D=d*m.cos(q)-h*m.sin(q)
        Z=h*m.cos(q)+d*m.sin(q)
        force=M*g*amp*max(0,m.sin(m.pi*t/duration))
        torque=force*(Z-4.07*inch)-M*g*D
        return v,(torque+M*D*Z*v*v)/(I+M*D**2)
    peak=0.
    for i in range(steps):
        t=i*dt
        u,a=rate(t,q,v)
        w,b=rate(t+dt/2,q+u*dt/2,v+a*dt/2)
        q+=w*dt
        v+=b*dt
        if q<0:q=v=0.
        peak=max(peak,q)
        if q>=critical:break
    D=d*m.cos(q)-h*m.sin(q)
    Z=h*m.cos(q)+d*m.sin(q)
    energy=.5*(I+M*D**2)*v**2+M*g*(Z-h)
    risk=q>=critical or (v>0 and energy>=barrier)
    if v>0 and not risk:
        peak=max(peak,critical-m.acos(min(1,(h+energy/M/g)/m.hypot(h,d))))
    return dict(CG_in=z,direction_deg=deg,g=amp,ms=duration*1000,edge_m=d,
                crest_deg=m.degrees(critical),barrier_J=barrier,energy_at_stop_J=energy,
                below_crest_max_deg=None if risk else m.degrees(peak),can_cross_crest=risk)
def table(f,rows):
    with f.open('w',encoding='utf8',newline='') as fp:
        writer=csv.DictWriter(fp,fieldnames=list(rows[0]),lineterminator='\n')
        writer.writeheader()
        for r in rows:writer.writerow({k:round(v,6) if isinstance(v,float) else v for k,v in r.items()})
def main(out):
    cad=Path('src/crystal/onyx-r9.bin')
    digest=hashlib.sha256(cad.read_bytes()).hexdigest()
    assert json.loads((out/'summary.json').read_bytes())['sha256']['bin']==digest
    masses=[nominal,nominal+ring,1.15*nominal+ring]
    models=[extended(cad,out,mass,ring,z) for mass in masses for z in (7.,10.,13.)]
    model=models[4]
    # Different total gross weights, including the restrained piece.
    results=[]
    for mass in masses:
        yaw=models[3*masses.index(mass)+1]['yaw_kgm2']
        for pin,offset in [(False,0),(False,.25),(True,0)]:
            for speed in (3.,4.8,4.978,6.2):
                for angle in (0,15,30,45,60,75,90):
                    for d in (2.,3.,4.):
                        for n in (1,2):
                            r=contact(speed,mass,angle,d,n,pin,offset,yaw)
                            results.append(dict(mass_kg=mass,restraint='fixed' if pin else 'free',
                                  offset_m=offset,speed_mps=speed,incidence_deg=angle,
                                  reference_crush_in=d,exponent=n,**r))
    dirs=list(directions(model))
    for q in models:
        q['first_unload_g']=min(row['unload_g'] for row in directions(q))
    tilts=[rocking(q,d,a,t/1000) for q in models[3:6] for d in (0,90,180,270)
           for a in (1,3,5,10,20) for t in (25,33,50,67,100,150)]
    table(out/'rocking.csv',tilts)
    print('Rocking', [(r['ms'],r['can_cross_crest']) for r in tilts
        if r['direction_deg']==180 and r['g']==5 and r['CG_in']==model['cg_in'][2]])
    table(out/'contacts.csv',results)
    table(out/'support.csv',dirs)
    assert len(results)==1512 and len(dirs)==648
    pk=max(results,key=lambda r:r['peak_N'])
    assert pk['restraint']=='fixed' and pk['incidence_deg']==0 and pk['exponent']==2
    assert all(r['peak_N']==0 for r in results if r['incidence_deg']==90)
    assert all(r['avg_time_N']<=r['peak_N']+1e-7 for r in results)
    summary=dict(cad_sha256=digest,contact_rows=len(results),support_rows=len(dirs),
                 striker_kg=striker,models=models,reference=model,
                 five_g_N=5*model['mass_kg']*g,
                 worst_free=max((r for r in results if r['restraint']=='free'),key=lambda r:r['peak_N']),
                 worst_pinned=pk)
    (out/'contact.json').write_text(json.dumps(summary,indent=2)+'\n',encoding='utf8')
    print(model)
    for v in (4.8,4.978,6.2):
        print(v,'m/s',round(.5*striker*v**2,1),'J')
        for pin in (False,True):
            print('fixed' if pin else 'free', [round(contact(v,model['mass_kg'],0,d,n,pin)['peak_N'])
                                              for n in (1,2) for d in (4,2)])
if __name__=='__main__':main(Path(sys.argv[1]))
