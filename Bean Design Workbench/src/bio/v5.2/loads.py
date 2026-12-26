"""Recompute BioBean mechanism load screens. Python 3.10+, stdlib only.

Place beside audit.py, drives.py, route.json and metrics.json. Run after audit.py.
  python loads.py > mechanism-loads.json
  python loads.py --mass-extra 6 --bus 9.5 --share .65 --stage .88
  python loads.py --metrics ../cad/metrics.json
All currents, durations, mass allowances, efficiencies and friction values
below are design assumptions, not measurements or instructions for a robot.
"""
import argparse, ast, hashlib, json, math
from pathlib import Path
from math import sin, cos, pi, radians, acos
SOURCES={
 'X44':'https://docs.wcproducts.com/welcome/electronics/kraken-x44/kraken-x44-motor/overview-and-features/motor-performance',
 'X60':'https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-motor/overview-and-features/motor-performance',
 'gearbox':'https://docs.wcproducts.com/welcome/gearboxes/planetaryx/general-info/load-ratings',
 'current':'https://v6.docs.ctr-electronics.com/en/stable/docs/hardware-reference/talonfx/improving-performance-with-current-limits.html',
}
# WCP trapezoidal commutation at nominal 12 V. No FOC boost assumed.
MOTOR={'X44':(4.11,279,7758,3.),'X60':(7.09,366,6000,2.)}
G=9.81
ARM=.218
SWEEP=acos(1-.258/.218)
FINAL=68/28
IR={'X44':.000025,'X60':.000060} # sensitivity allowance for rotor plus first-stage inertia, kg m²
LIMITS={'Fold':65.,'Pitch brake':65.,'Four bar drive':80.,'Barn traction':45.}
def derivative(a,time):
 def at(i):
  l=max(0,i-1);r=min(i+1,len(a)-1)
  return (a[r]-a[l])/(time[r]-time[l])
 return [at(i) for i in range(len(a))]
def ratios(path):
 configs={'Fold':(5,5),'Pitch brake':(5,5),'Four bar drive':(4,4,5),'Barn traction':(5,5)}
 if path.exists():
  nodes=ast.parse(path.read_text(encoding='utf-8')).body
  recipe=next(n for n in nodes if isinstance(n,ast.Assign) and getattr(n.targets[0],'id',None)=='px_ratio')
  configs={name:ast.literal_eval(recipe.value)[name] for name in configs}
 return configs
def projection(a,ratio,name,motor,t,load,velocity,acceleration):
 # Rotational speed at the output and resisting torque there. Values are
 # magnitudes. Treat braking as positive energy demand, no regen credit.
 stages=ratio[name];n=math.prod(stages);eta=a.stage**len(stages)
 if name=='Four bar drive':n*=FINAL;eta*=.95
 if name=='Barn traction':eta*=.95**2*.95 # tandem, transfer, tread
 stall,amps,rpm,i0=MOTOR[motor];r=12/amps
 kt=stall/(amps-i0);ke=(12-r*i0)/(rpm*pi/30)
 torque=load/(eta*n)+IR[motor]*n*abs(acceleration)
 speed=n*abs(velocity)
 stator=i0+torque/kt;v=stator*r+speed*ke
 supply=v*stator/(a.bus*.95)
 # Independent motor, bus-voltage and per-channel supply limits.
 supply_max=(math.sqrt((speed*ke)**2+4*r*a.supply*a.bus*.95)-speed*ke)/(2*r)
 stator_max=max(0,min(LIMITS[name],(a.bus-speed*ke)/r,supply_max))
 headroom=(max(0,(stator_max-i0)*kt-IR[motor]*n*abs(acceleration))*n*eta)-load
 return dict(t_s=t,output_Nm=load,output_rad_s=abs(velocity),output_rad_s2=abs(acceleration),
             cartridge_output_Nm=load/(FINAL*.95) if name=='Four bar drive' else load,
             motor_Nm=torque,motor_rpm=speed*30/pi,stator_A=stator,supply_A=supply,
             terminal_V=v,torque_margin_Nm=headroom,copper_W=stator**2*r)
def summary(rows):
 peak=max(rows,key=lambda v:v['stator_A'])
 result={k:max(r[k] for r in rows) for k in peak if k not in ('t_s','torque_margin_Nm')}
 result['minimum_torque_margin_Nm']=min(r['torque_margin_Nm'] for r in rows)
 result['peak_stator_at_s']=peak['t_s']
 result['within_assumed_limits']=result['minimum_torque_margin_Nm']>=0
 return result
def hinged(a,m,ratio,name):
 # Cubic smoothstep. Bound both travel directions with max gravity moment
 # acting against acceleration throughout. Include one Seed at the tip.
 fold=name=='Fold';motor='X44' if fold else 'X60'
 kg,inertia,grav=m['Lift' if fold else 'Pitch']
 radius=.375 if fold else .28;stroke=radians(160 if fold else 33)
 gravity=grav+a.seed*G*radius;J=inertia+a.seed*radius**2
 hold=projection(a,ratio,name,motor,0,gravity,0,0)
 def evaluate(duration):
  rows=[]
  for i in range(101):
   u=i/100
   alpha=stroke*abs(6-12*u)/duration**2;omega=6*stroke*u*(1-u)/duration
   rows.append(projection(a,ratio,name,motor,u*duration,gravity+J*alpha,omega,alpha))
  return summary(rows)
 dt=a.fold_s if fold else a.pitch_s
 low,high=.05,8.
 for _ in range(20):
  mid=(low+high)/2
  if evaluate(mid)['within_assumed_limits']:high=mid
  else:low=mid
 return dict(motor=motor,duration_s=dt,minimum_screened_s=high if evaluate(high)['within_assumed_limits'] else None,
   pivot_mass_kg=kg,seed_radius_m=radius,loaded_inertia_kg_m2=J,gravity_Nm=gravity,
   loaded_hold_stator_A=hold['stator_A'],motion=evaluate(dt))
def evaluate(a):
 path=a.metrics;file=path.with_name('route.json')
 m=json.loads(path.read_bytes());ratio=ratios(path.with_name('drives.py'))
 rows=json.loads(file.read_bytes())['run']['path']
 time=[r[0] for r in rows];angle=[r[4]*SWEEP for r in rows]
 phi=[radians(r[3]) for r in rows];D=lambda q:derivative(q,time)
 x=[r[1]*.001 for r in rows];z=[r[2]*.001 for r in rows]
 dx,dz,w,dangle=D(x),D(z),D(phi),D(angle)
 az,alpha=D(dz),D(dangle)
 mass=m['stowed']['kg']+a.mass_extra
 drop=(m['stowed']['cg'][2]-m['barn']['cg'][2])/1000
 truck=m['stowed']['kg']*drop/.258
 # Interpolate moving truck contribution to the CG from the CAD's stowed
 # and deployed positions. Input route gives chassis origin in millimeters.
 cgx,_,cgz=[n/1000 for n in m['stowed']['cg']]
 cg=[cgz-drop*(1-cos(theta))/(1-cos(SWEEP)) for theta in angle]
 axcg=D(D([x[i]+cgx*cos(p)+cg[i]*sin(p) for i,p in enumerate(phi)]))
 azcg=D(D([z[i]-cgx*sin(p)+cg[i]*cos(p) for i,p in enumerate(phi)]))
 # Use 80 mm drop to the road plane when projecting the body's pitch rate.
 vt=[-dx[i]*cos(p)+dz[i]*sin(p)+.080*w[i] for i,p in enumerate(phi)]
 at=D(vt);lifts=[];drives=[];traction=[];total=[];deploy=[]
 for i,row in enumerate(rows):
  t=row[0];p=phi[i];q=angle[i]
  # Prior to ground contact each motor swings one bogie. After contact
  # charge the lift pair the entire robot weight incl. bogies. Include
  # wheel scrub as the deployed parallel links pass through horizontal.
  normal=G*cos(p)+axcg[i]*sin(p)+azcg[i]*cos(p)
  contact=ARM*(1-cos(q))>=.178-.0001
  if not contact:
   tau=a.share*truck*ARM*(G*abs(sin(q))+ARM*abs(alpha[i]))
  else:
   normal_lift=max(normal,G+az[i] if row[5]=='Lower' else normal)
   tau=a.share*mass*normal_lift*ARM*(abs(sin(q))+a.scrub*abs(cos(q)))
  # A 1 mm wire, 6 mm mean diameter, six-turn spring at 1 mm
  # preload rides each ramp. Charge peak rise force and 0.12 drag.
  spring_rate=79000/(8*6**3*6)
  if row[5]=='Lower':
   tau+=spring_rate*(1+3.8)*(.0038/(SWEEP/6)+.12*.028)
  l=projection(a,ratio,'Four bar drive','X44',t,tau,dangle[i],alpha[i])
  lifts.append(l)
  if not contact:deploy.append(l)
  # 30 tooth, 5 mm pitch at the driven crawler axis.
  if row[5] in ['Lower','Brake','Hold']:
   demand=G*sin(p)
  else:
   demand=G*sin(p)-axcg[i]*cos(p)+azcg[i]*sin(p)+a.rr*normal
  mu=abs(demand)/normal
  traction.append(dict(time_s=t,phase=row[5],required_mu=mu,force_N=mass*abs(demand)))
  pitch=.150/(2*pi)
  cam_load=spring_rate*(1+2.2)*(.0022/(2*pi/24)+.12*.0187) if row[5] not in ('Lower','Brake','Hold') else 0.
  d=projection(a,ratio,'Barn traction','X44',t,a.share*mass*abs(demand)*pitch+cam_load,vt[i]/pitch,at[i]/pitch)
  drives.append(d);total.append(2*(l['supply_A']+d['supply_A']))
 peak=max(traction,key=lambda v:v['required_mu'])
 loads=summary(lifts)
 return {
  'sources':SOURCES,'input_sha256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (path,file)},
  'assumptions':{k:v for k,v in vars(a).items() if k!='metrics'},
  'motor_inputs_stall_Nm_A_free_rpm_A':MOTOR,'stator_caps_A':LIMITS,
  'rotor_allowance_kg_m2':IR,'gear_stages_output_to_motor':ratio,
  'running_mass_plus_allowance_kg':mass,
  'fold':hinged(a,m,ratio,'Fold'),'pitch':hinged(a,m,ratio,'Pitch brake'),
  'barn':{'full_ratio':FINAL*math.prod(ratio['Four bar drive']),
   'route_s':time[-1]-time[0],'travel_deg':math.degrees(SWEEP),
   'estimated_moving_kg':truck,'per_lift_motor':loads,'precontact_peak_stator_A':summary(deploy)['stator_A'],
   'per_traction_motor':summary(drives),'slope_deg':math.degrees(max(phi)),
   'peak_required_mu':peak,'static_required_mu':math.tan(max(phi)),
   'surface_margin':a.mu-peak['required_mu'],
   'peak_crawler_supply_A_two_heavier_sides_bound':max(total),
   'unlatched_lift_stator_A_per_heavy_side':lifts[-1]['stator_A'],
   'unlatched_traction_stator_A_per_heavy_side':drives[-1]['stator_A'],
   'unlatched_heavy_side_copper_W':lifts[-1]['copper_W']+drives[-1]['copper_W'],
   'latched_hold':{'commanded_stator_A':0,'conditional_on':'Both lift pins at stop, four dogs seated and tread grip verified',
                   'lift_reaction_Nm_heavy_side':lifts[-1]['output_Nm'],
                   'traction_reaction_Nm_heavy_side':drives[-1]['output_Nm']},
   'final_mesh_tangential_N':loads['output_Nm']/(.5*.00127*68),
   'max_gearbox_ratio':max(math.prod(k) for k in ratio.values())},
  'limitations':[
   'Screening envelopes only. Per-motor peaks may occur at different times. Stage, spur (95%), per belt/tread (95%) and inverter (95%) efficiencies are estimates.',
   'Constant bus voltage and per-channel limits. Includes no other robot loads, breaker curve, regeneration, wire drop, controller thermal model or impact loading.',
   'Equivalent support plane follows chassis pitch during the crest transfer. Actual contact forces and slip at the floor-to-ramp break require testing.',
   'Motor peaks include the powered handoff. Latched current assumes the passive locks are seated. Verify actual dog engagement, stopping shock and surface grip before crediting a disabled hold.',
   'PlanetaryX guidance applies inside the gearbox. The final spur pair is external. No inference of impact, fatigue, tooth, shaft or bearing safety from static tests.'
  ]}
def rounded(o):
 if isinstance(o,dict):return {k:rounded(v) for k,v in o.items()}
 if isinstance(o,float):return round(o,5)
 return o
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--metrics',type=Path,default=Path(__file__).with_name('metrics.json'))
 for k,x in dict(stage=.92,bus=10.5,share=.60,supply=35.,scrub=.30,rr=.04,mu=.95,seed=.25,mass_extra=3.,fold_s=.95,pitch_s=.7).items():
  p.add_argument('--'+k.replace('_','-'),type=float,default=x)
 a=p.parse_args()
 if not (.5<=a.share<=1 and 0<a.stage<=1 and min(a.bus,a.supply,a.pitch_s,a.fold_s)>0 and min(a.seed,a.mass_extra,a.rr,a.mu,a.scrub)>=0):p.error('Check positive inputs and heavy-side fraction')
 print(json.dumps(rounded(evaluate(a)),indent=2,allow_nan=False))
