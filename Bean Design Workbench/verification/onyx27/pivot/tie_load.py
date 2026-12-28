"""Vertical-only equilibrium screen of the four clamp points of one pivot.
Pass support.json from the assembled release. Lbf, inches, degrees.
No credit for friction or a torsionally rigid rail. Vertical loads are
split by equal axial compliance. Direct shear, yaw reactions, and bolt
preload are separate checks. This estimates demand, not capacity.
"""
import json,sys,numpy as np
data=json.load(open(sys.argv[1]))['drive']
w=data['movingLb']
x,z=data['cgInRelativeToHinge']
x-=12.36;z+=10.94
p=np.array([[-12.0,13.75],[-11.5,13.75],[-12.5,7.25],[-12.5,7.75]])
center=p.mean(0)
r=p-center
# Force, moment about x, moment about y.
A=np.vstack([np.ones(len(p)),r[:,1],-r[:,0]])
theta=np.radians(np.arange(360))
h=z-3.75
# The arm delivers the full weight on the selected side. Consider either
# fixed arm load plane. Horizontal support reactions act at end-rail top.
out=[]
for g in (0,1,3,5):
 Fy=w*g*np.sin(theta)
 Fx=w*g*np.cos(theta)
 b=np.stack([np.full_like(theta,w),(13.36122-center[1])*w+h*Fy,-(x-center[0])*w-h*Fx])
 loads=np.linalg.pinv(A)@b
 assert np.max(np.abs(A@loads-b))<1e-5
 mx=np.abs(loads)
 out.append(dict(g=g,legacyScrewPeakLbf=float(mx[:2].max()),railScrewPeakLbf=float(mx[2:].max()),
       railPairPeakNetLbf=float(np.max(abs(loads[2]+loads[3]))),
       lateralOnlyLbf=loads[:,90].tolist(),foreAftOnlyLbf=loads[:,0].tolist()))
print(json.dumps(out,indent=2))
