"""R4 broadside transfer and capture. 2D free motion, finite tread widths, sensor feedback, SI units."""
from math import *
import json,sys,csv,hashlib
from pathlib import Path
P=Path(__file__).parent
G=json.loads((P.parents[1]/'R3/play/bioturret-contact.json').read_bytes())
A=.127;B=.07366;RW=.0127;R=.025/sin(pi/20);X=-.194+R/2;Z=.32544
# Reductions here come from motor angle / wheel angle. Otherwise speed load is normalized to a 25.4 mm tread.
def rows(u2=329.632852234837,l2=174.8205273967209,u1=325.44,l1=(Z-R)*1e3,upitch=.035,lpitch=.045):
 out=[]
 for j,zupper,zlower in [(2,u2,l2),(1,u1,l1)]:
  xu=X+sqrt(.045**2-(u1*.001-Z)**2)+(j-1)*sqrt(upitch**2-((u2-u1)*.001)**2)
  xl=X+sqrt(.045**2-(l1*.001-Z+R)**2)+(j-1)*sqrt(lpitch**2-((l2-l1)*.001)**2)
  out.extend([('U'+str(j),xu,zupper*.001,1),('L'+str(j),xl,zlower*.001,-1)])
 out.append(('U0',X,Z,1))
 for j in range(6):
  q=pi*j/10;out.append(('C'+str(j),X-R*sin(q),Z-R*cos(q),-1))
 return out
def simulate(m=.17,b=B,stiff=2500,mu=.6,speed=1,index=.03374/.0127*15/36,spin=0,vz0=0,y=0,z=.2628,v0=None,
             h=1/2400,cap=.85,ratio=1,stall=False,lock=None,drop=(),trace=None,loss=.008,split=True,geom=(),layers=.5,axleI=16e-6,coast=False,cut=inf,unpowered=False,
             recvX=.104,recvZ=.400,recvR=.0381,recvCap=.85,recvOff=inf,recvI=.000055,recvK=.65,recvMu=None,
             gain=36.,ki=20.,kd=.3,sensePeriod=.005,delay=.005,quant=.0005,offset=0.,ref=.406,receiver=1.,rampDown=False,horizon=1.35,disturb=0.):
 # Same strip and damping law as R3. Nominal foam, coefficient and drivetrain inertia are unvalidated assumptions.
 bcols=[]
 def strip(xl,zl,xr,zr,r,y0,y1,s,scale,fric,label,bank):
  d=max(0,y0-y,y-y1)
  if d>=A:return
  a=xr-xl;c=zr-zl
  bcols.append((label,xl,zl,a,c,1/(a*a+c*c) if a or c else 0,r,b*sqrt(1-(d/A)**2),s,scale,fric,bank))
 for i in range(2):
  for j,lane in enumerate([-.092,0,.092] if i else [-.023,.019]):
   strip(*G['index'][i],.28988 if i else .284,.14663 if i else .34555,G['indexR'][i],lane-.0075,lane+.0075,
         -1 if i else 1,.58 if i else .5,.3 if i else .6,('IL'if i else 'IU')+str(j),-(i+1))
 for id,a,c,s in rows(*geom):
  if id in drop:continue
  for w in [-3.5,-2.5,-1.5,-.5,.5,1.5,2.5]:
   strip(a,c,a,c,RW,w*.0254,(w+1)*.0254,s,layers,mu,id,(2 if s<0 and split else 1))
 # Fixed receiver pair. The Y axle at greater X uses positive spin as seen from +Y. The rear wheel counterrotates.
 for sign,bank,id in [(1,3,'east'),(-1,4,'west')]:
  xi=X-R/2+recvX*sign
  strip(xi,recvZ,xi,recvZ,recvR,-.0127,.0127,sign,recvK,mu if recvMu is None else recvMu,id,bank)
 # R3 index receives the piece at x=100 mm. No prescribed path, target force, outfeed or external control of the football.
 x=.100;vx=-index if v0 is None else -v0;vz=vz0;t=0;roll=spin;bounds=[0.]*5;peaks=[0.]*5;first={};last={};maxloss=0;lossCount=0
 I=.4*m*b*b;damp=2*sqrt(m*stiff)
 w=[index,0.0 if stall or unpowered else speed,0.0 if stall or unpowered else speed]
 counts=[2,3 if split else 11,8]
 # 16e-6 kg m2 allowance per output axle includes seven tires, shaft, keepers, pulleys and circulating belt. Motor rotor reflected to wheels.
 effective=[1.5]+[(5.5e-5*ratio**2+n*axleI)/RW**2 for n in counts[1:]]
 # Reflect index kinetic energy to upper (IU) and lower (IL) motor sides of 15:36 drives.
 factor=.03374/RW*15/36
 assert abs(index-factor*speed)<.0001
 for j in [1,2]:effective[j]+=.75*factor**2
 driveforce=[0.]*5
 w+=[receiver,receiver]
 counts+=[1,1];effective+=[recvI/recvR**2]*2
 ts=0.;hist=[];prior=None;vobs=0.;errorI=0.;desired=receiver;targetSamples=0;zobs=None
 low=1.;high=0.;rate=0.;holdWorstX=0.;lastFail=None;noTap=0.;maxTap=0.;pinchR=0.;recvN=0.;nBoth=0;holdBoth=0;bothFirst=None
 accelerationLimit=0.;headJ=0.;holdJ=0.;holdNm=0.

 maxeff=maxnet=maxg=maxindex=lossJ=plusJ=slipJ=maxN=0
 gaps={};loadsN={};minbelt=1.e6;minpulley=1.e6;mincollar=1.e6
 geometry=rows(*geom)
 paths=[]
 def section(d):return b*sqrt(max(0,1-((d-abs(y))/A)**2))
 rg=section(.1065)+.0143
 rgP=section(.10385)+.014
 rgC=section(.0889)+.0127
 for bank in [(0,2,4),(1,3,5,6,7,8,9,10)]:
  for k,j in zip(bank,bank[1:]):
   _,sx,sz,_=geometry[k];_,ex,ez,_=geometry[j]
   paths.append((sx,sz,ex-sx,ez-sz,1/((ex-sx)**2+(ez-sz)**2)))
 nm=0;idle=0;event={}; no=0;maxno=0;stopped=0;result='stalled'
 while t<horizon:
  if t>=ts-1e-10:
   ts+=sensePeriod
   # Range observation from below. It must see the Seed after it crosses the mouth and through retention.
   hist.append((t+delay,round((z+offset)/quant)*quant if x<-.139 and z>.305 else None))
  while hist and hist[0][0]<=t+1e-10:
   _,zobs=hist.pop(0)
   if zobs is not None:
    err=ref-zobs
    if prior is not None:vobs+=(zobs-prior-sensePeriod*vobs)/(.012+sensePeriod)
    prior=zobs
    if abs(err)<.009 and ki:errorI=max(-.04,min(.04,errorI+ki*err*sensePeriod))
    desired=max(-receiver,min(receiver,gain*err+errorI-kd*vobs))
   else:desired=receiver
  if t>.70 and t<.75:H_extra=disturb*m
  else:H_extra=0.

  for _,sx,sz,_ in geometry:
   dist=hypot(x-sx,z-sz)
   minpulley=min(minpulley,dist-rgP)
   mincollar=min(mincollar,dist-rgC)
  for sx,sz,ax,az,L in paths:
   dx=x-sx;dz=z-sz
   u=min(1,max(0,(dx*ax+dz*az)*L))
   minbelt=min(minbelt,hypot(dx-u*ax,dz-u*az)-rg)
  mult={};F=0;H=-m*9.81+H_extra;T=0;loads=[0.]*5;mask=[]
  for name,x0,z0,a,c,L,r,Bb,s,scale,fric,bank in bcols:
   dx=x-x0;dz=z-z0
   if L:
    u=min(1,max(0,(dx*a+dz*c)*L));dx-=u*a;dz-=u*c
   if abs(dx)>Bb+r or abs(dz)>Bb+r:continue
   dist=hypot(dx,dz);g=Bb+r-dist
   if g<=0: continue
   if gaps.get(name,0)<g:gaps[name]=g

   nx=dx/dist;nz=dz/dist;arm=Bb-g*.5
   normal=(stiff*g-damp*(vx*nx+vz*nz))*scale
   if normal<=0:continue
   if bank>=3:
    pinchR=max(pinchR,g);recvN=max(recvN,normal)
   slip=w[abs(bank)]*(factor if bank<0 else 1)*s-(vx*nz-vz*nx-roll*arm)
   ft=fric*normal*max(-1,min(1,slip/.12))
   F+=normal*nx+ft*nz;H+=normal*nz-ft*nx;T-=arm*ft
   loads[abs(bank)]+=ft*s*(factor if bank<0 else 1);mult[name]=mult.get(name,0)+normal
   slipJ+=slip*ft*h
   maxg=max(maxg,g);maxN=max(maxN,normal)
   if name not in mask:mask.append(name)
   if name not in first:first[name]=t
   last[name]=t
  for uid,v in mult.items():loadsN[uid]=max(loadsN.get(uid,0),v)
  w[0]=w[1]*factor
  for j in range(1,5):
   a=.03374 if j==0 else RW if j<3 else recvR
   req=index if j==0 else speed if j<3 else desired
   if rampDown and j<3 and zobs is not None and zobs>.370:req=0.
   if j==lock or (stall and j!=0):
    w[j]=0;continue
   # Speed control with 8 ms error decay, finite axle bank torque, 10.5 V supply bound.
   free=7758*(2*pi/60)*a/ratio
   nloss=(.008 if j==0 else loss)*counts[j]/a
   drag=nloss*max(-1,min(1,w[j]/.03))
   forcecap=(2 if j==0 else min(cap if j<3 else recvCap,4.11*ratio*.85*max(0,10.5/12-w[j]/free)))/a
   if j>=3:forcecap=min(forcecap,.549*.90/2*min(1,max(0,1-copysign(1,req-w[j])*w[j]/(24.35*recvR*2)))/recvR)
   force=min(forcecap,max(-forcecap,(req-w[j])*effective[j]/(.0032 if j>=3 else .008)))
   if j and (unpowered or t>=cut or (j>=3 and t>=recvOff)):force=0
   w[j]+=h*(force-loads[j]-drag)/effective[j]
   driveforce[j]=force
   if j>=3:
    headJ+=h*max(0,force*w[j])
    if t>.75:
     holdJ+=h*max(0,force*w[j]);holdNm=max(holdNm,abs(force*a))
   bounds[j]=max(bounds[j],abs(force*a));peaks[j]=max(peaks[j],abs(loads[j]*a))
   if j>0:
    maxeff=max(maxeff,abs(force*a));maxnet=max(maxnet,abs(loads[j]*a))
    lossJ+=h*drag*w[j];plusJ+=h*max(0,force*w[j])
   else:maxindex=max(maxindex,abs(force*a))
  vx+=h*F/m;vz+=h*H/m;roll+=h*T/I
  x+=vx*h;z+=vz*h
  t+=h;nm+=1;stopped=stopped+h if hypot(vx,vz)<.025 else 0
  lossCount=0 if any(k[0] in 'ULC' for k in mask) or 'U2' not in first or 'C5' in first else lossCount+h
  maxloss=max(maxloss,lossCount)
  no=0 if mask else no+h;maxno=max(maxno,no)
  both='east'in mask and 'west'in mask
  if both and bothFirst is None:bothFirst=t
  if z>=.343 and 'plane' not in event:event['plane']=[t,x,z,vx,vz,roll]
  if 'plane' in event and not mask:noTap+=h;maxTap=max(maxTap,noTap)
  else:noTap=0.
  if 'plane' in event and (not .400<=z<=.412 or abs(vz)>.025 or not both):lastFail=t
  if t>=.75:
   nBoth+=1
   if both:holdBoth+=1
   low=min(low,z);high=max(high,z);rate=max(rate,abs(vz));holdWorstX=max(holdWorstX,abs(x-X+R/2))
  if trace is not None and nm%4==0:
   trace.append([t,x,z,vx,vz,roll,F,H,T,w[0],w[1],driveforce[1]*RW,loads[1]*RW,w[2],driveforce[2]*RW,loads[2]*RW,w[3],w[4],driveforce[3]*recvR,driveforce[4]*recvR,loads[3]*recvR,loads[4]*recvR,zobs,desired,'+'.join(mask)])
  if abs(x-X)<.001 and 'elbow' not in event:event['elbow']=[t,x,z,vx,vz,roll]
  if z>=.32744 and 'meter' not in event:event['meter']=[t,x,z,vx,vz,roll]
  if not .100<z<.560 or x>.20 or x<-.320:break
 result='held' if low>=.400 and high<=.412 and t>=horizon and rate<.025 and holdBoth==nBoth and holdWorstX<.004 else 'unheld'
 gmax=max((gap for name,gap in gaps.items()if not name.startswith('I')),default=0.)
 def miss(dim):
  return 1000*(b-b*sqrt(max(0,1-((dim-abs(y))/A)**2))-gmax)
 return dict(recv=dict(gapMs=maxTap*1e3,firstBoth=bothFirst,stableAfter=lastFail,holdMin=low,holdMax=high,holdMaxRate=rate,holdWorstX=holdWorstX,holdGripFraction=holdBoth/max(nBoth,1),springMm=1000*pinchR,loadN=recvN,outputNm=max(bounds[3:]),treadNm=max(peaks[3:]),holdNm=holdNm,shaftJ=headJ,holdJ=holdJ),beltGapMm=1000*minbelt,pulleyGapMm=1000*minpulley,keeperGapMm=1000*mincollar,peakLocations=gaps,peakLoads=loadsN,entryN=max((v for name,v in loadsN.items()if not name.startswith('I')),default=0.),shaftGap=miss(.0889)+5.83,collarGap=miss(.0889),peakWheel=1000*gmax,state=result,t=t,x=x,z=z,vx=vx,vz=vz,spin=roll,peakDriveNm=maxeff,peakTreadNm=maxnet,peakIndexNm=maxindex,peakStripN=maxN,peakPinchMm=1000*maxg,driveJ=plusJ,bearingJ=lossJ,slipJ=slipJ,noContactS=maxno,midDropS=maxloss,driveByBankNm=bounds,treadByBankNm=peaks,first=first,last=last,events=event)
