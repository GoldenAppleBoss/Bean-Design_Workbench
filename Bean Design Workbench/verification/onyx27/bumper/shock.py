"""Propagate selected contact histories to the mast. No CAD or inspector changes."""
import sys,json
from pathlib import Path
import numpy as np
from parked import solve
from contact import g
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'bumper-mast'))
import response

def simulate(w,values,step,dt):
    """Zero-order hold of each acceleration bin. Solve undamped modal response
    analytically inside the step. Afterwards continue with undamped free motion."""
    stride=round(dt/step)
    assert abs(dt-stride*step)<1.e-9
    t=np.arange(0.,.80001,dt)
    raw=np.zeros(len(t))
    raw[1:len(values)//stride+1]=values[stride-1::stride]
    y=np.zeros_like(w)
    v=y.copy() # qdot/w
    c,s=np.cos(w*step),np.sin(w*step)
    hist=np.zeros((len(w),len(t)))
    for k,acc in enumerate(values,1):
        y,v=acc+(y-acc)*c+v*s,v*c-(y-acc)*s
        if k%stride==0:hist[:,k//stride]=y
    last=len(values)//stride+1
    free=w[:,None]*(t[last:]-len(values)*step)
    hist[:,last:]=y[:,None]*np.cos(free)+v[:,None]*np.sin(free)
    return hist,raw

def evaluate(w,modes,forcing,unresolved,gravity,dt,case):
    values,axis,step=case
    motion,raw=simulate(w,np.array(values)/5,step,dt)
    q=np.zeros((len(gravity),len(raw),3))
    q[:,:,0]=gravity[:,None]+(modes*forcing[:,axis])@motion+unresolved[:,axis,None]*raw
    # A signed, fixed-axis input has no remaining azimuth degree of freedom.
    return q

def main(work):
    mass=json.loads((work/'contact.json').read_bytes())['reference']['mass_kg']
    rows=json.loads((work/'masses.json').read_bytes())
    pose=next(r for r in json.loads((work/'whole.json').read_bytes()) if r['k']=='gem' and r['t']>=3.58)
    ds=response.data(Path('src/crystal/onyx-r9.bin'),rows,pose,1.746784,5)
    dt=.0004
    step=.00002
    # Independent unit check against a resonant half-sine's exact response.
    test=np.pi/.050
    t=np.arange(0.,.050,step)
    y,_=simulate(np.array([test]),np.sin(test*(t+step*.5)),step,dt)
    assert abs(y[0,round(.050/dt)]-np.pi/2)<1.e-6
    scenarios={}
    for v in (4.8,6.2):
        for wall in (True,False):
            for n,d,h in ((1,4,.25),(2,2,1.)):
                history=[]
                r=solve(mass,v,0,d,n,h,wall,step,history)
                assert not r['bottomed']
                assert abs((r['contact_impulse_Ns']-r['wall_impulse_Ns'])/mass/g-step*sum(history))<1.e-5
                scenarios[f"{r['face']}-{v}-{d}in"]=(history,0 if wall else 1,step)
    result=response.solve(ds,.20,dt,[],(evaluate,scenarios))
    result['reference']='Contact time histories, open side or Cave supported. Elastic continuation after yield is invalid.'
    data={}
    for name,(hist,axis,step) in scenarios.items():
        vals=result['response'][name]
        beam=max(x['peak'] for k,x in vals.items() if k.endswith('_bending_psi'))
        guide=max(x['peak'] for k,x in vals.items() if k.endswith('_root_psi'))
        data[name]=dict(g_min=min(hist),g_max=max(hist),duration_ms=len(hist)*step*1000,
            rail_ksi=beam/1000,guide_ksi=guide/1000,over_70ksi=bool(max(beam,guide)>70000))
        print(name,'%.2f to %.2f g, %.1f rail, %.1f guide ksi'%(min(hist),max(hist),beam/1000,guide/1000))
    (work/'shock.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf8')
if __name__=='__main__':main(Path(sys.argv[1]))
