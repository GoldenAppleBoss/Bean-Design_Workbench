"""Nominal loads on the extended left corner, per 100 lbf at the front axle.
From the Workbench root, python deployed.py [current.bin [b074d61.bin]].
Alternative boundary conditions (local arm, cheek bolts, locked shaft) are
separate free-body diagrams. These are demands, not collision predictions.
"""
import gzip, hashlib, json, math, subprocess, sys
from pathlib import Path
import numpy as np
from shapely.geometry import LineString,Polygon
from shapely.ops import polygonize

# No gravity or chassis acceleration. Resolve external loads in the stowed
# part frame. In the deployed robot frame +X is rearward, -Y is inward.
ANGLE=-2.445
LOAD=100.
C,S=math.cos(ANGLE),math.sin(ANGLE)
FORCES={'front':np.array([C,0.,S])*LOAD, 'side':np.array([0.,-1.,0.])*LOAD}

def points(d,row):
    a,b=d['mesh'][row[3]]
    p=np.array(a).reshape(-1,3)*.001
    for i,t in enumerate(row[6]):
        u,v=(i+1)%3,(i+2)%3
        p[:,[u,v]]=p[:,[u,v]]@np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]])
    return p+row[5],np.array(b).reshape(-1,3)

def cut(tri,h):
    inside=tri[:,:,2]<h
    i,j=np.where(inside!=np.roll(inside,1,axis=1))
    p=tri[i,j]
    v=tri[i,j-1]-p
    xy=(p+v*((h-p[:,2])/v[:,2])[:,None])[:,:2]
    segs=xy.reshape(-1,2,2).round(7)
    # Closed polygons in the XY plane, including open-backed ribs. Fill
    # alternating outlines to retain holes. Compute centroidal moments by
    # polygon integration, so a milled pocket gets no backing material.
    loops=list(polygonize([LineString(s) for s in segs if np.linalg.norm(s[0]-s[1])>1e-7]))
    assert loops,h
    edges=[p.exterior for p in loops]
    rings=[Polygon(r) for r in edges]
    centers=np.array([p.centroid.coords[0] for p in rings])
    weight=np.array([p.area*(-1)**sum(q.contains(p) for q in rings if q is not p) for p in rings])
    area=weight.sum()
    center=np.average(centers,axis=0,weights=weight)
    G=np.zeros((2,2))
    bounds=[]
    for edge,A in zip(edges,weight):
        a=np.array(edge.coords)-center
        bounds.append(a[:-1])
        x,y=a[:-1].T
        X,Y=a[1:].T
        cross=x*Y-y*X
        sign=math.copysign(1,A*cross.sum())
        xx=np.dot(cross,x*x+x*X+X*X)/12.
        yy=np.dot(cross,y*y+y*Y+Y*Y)/12.
        xy=np.dot(cross,2*x*y+X*y+x*Y+2*X*Y)/24.
        G+=sign*np.array([[xx,xy],[xy,yy]])
    assert area>0 and np.linalg.det(G)>0
    return area,np.r_[center,h],G,np.vstack(bounds)

def section(tri,h,point):
    area,center,G,boundary=cut(tri,h)
    result=dict(areaIn2=area)
    for name,F in FORCES.items():
        M=np.cross(point-center,F)
        # Assume plane sections and a single continuous load path.
        grad=np.linalg.solve(G,[-M[1],M[0]])
        stress=F[2]/area + boundary@grad
        result[name]=dict(normalKsi=max(abs(stress))*.001,unresolvedTorsionLbIn=M[2])
    return result

def screw(p):
    # Shank ends modeled with no thread detail. Existing screws enter
    # from y+, tapped screws from y-. Find the smaller of the two end rims.
    lo,hi=p[:,1].min(),p[:,1].max()
    ends=(p[np.abs(p[:,1]-y)<.0003][:,[0,2]] for y in (lo,hi))
    rim=min(ends,key=lambda q:np.ptp(q,axis=0).max())
    ctr=.5*(rim.min(0)+rim.max(0))
    dia=2*np.max(np.linalg.norm(rim-ctr,axis=1))
    D=min((.25,.190),key=lambda d:abs(d-dia))
    assert abs(D-dia)<.003,(D,dia)
    # Retain the prior .196 in root screen for 1/4-28. Approximate
    # 10-32 external minor diameter as .190 - 1.30/32 in.
    root={.25:.196,.190:.149}[D]
    return ctr[0],ctr[1],D,root

def joint(parts,attack,grips):
    # If the whole axle reaction comes through the composite cheek,
    # estimate fastener demand without friction. Treat the two laminates
    # as rigid, common grip, shear and axial stiffness proportional to
    # nominal root area. This ignores hole clearance and prying.
    x,z,D,root=np.array(list(parts.values())).T
    A=np.pi/4*root**2
    cx,cz=np.average(x,weights=A),np.average(z,weights=A)
    x,z=x-cx,z-cz
    r=attack-np.array([cx,attack[1],cz])
    F=FORCES['front']
    M=np.cross(r,F)
    J=A@(x*x+z*z)
    tangential=np.hypot(F[0]/A.sum()+M[1]*z/J,F[2]/A.sum()-M[1]*x/J)
    F=FORCES['side']
    M=np.cross(r,F)
    # Collinear fasteners cannot react two independent tilt moments using
    # bolt forces alone. Report the missing couple, do not hide it with a
    # clamp-force assumption. Positive tension and compression are both
    # idealized as axial spring reactions, not a joint separation test.
    B=np.stack([-z,x])
    # The three rear holes are collinear to machining accuracy.
    # Ignore sub-micron tessellation noise when testing matrix rank.
    flex=np.linalg.pinv((B*A)@B.T,rcond=1.e-7)@M[[0,2]]
    axial=F[1]/A.sum()+B.T@flex
    residual=np.linalg.norm(M[[0,2]]-B@(A*axial))
    shear=A*tangential
    overlap=np.array([grips[key] for key in parts])
    assert min(overlap)>0
    return dict(ids=list(parts),diametersIn=D.tolist(),frontShearLbf=shear.tolist(),
        nominalOverlapIn=overlap.tolist(),
        frontPeakRootShearKsi=tangential.max()/1000,
        frontPeakCheekBearingKsi=np.max(shear/(.23622*D))/1000,
        frontPeakArmProjectedPressureKsi=np.max(shear/(overlap*D))/1000,
        sideSignedReactionLbf=(A*axial).tolist(),
        sideUnbalancedTiltLbIn=residual,
        sidePeakRootAxialKsi=max(abs(axial))/1000 if residual<1e-5 else None)

def screen(blob):
    d=json.loads(gzip.decompress(blob))
    rows={r[0]:r for r in d['items']}
    center=np.asarray(d['links']['Tray']['center'])
    p,t=points(d,rows['DR-LINKL-0'])
    r=np.asarray(d['links']['Roll0']['center'],dtype=float)
    r[1]=(p[:,1].min()+p[:,1].max())*.5
    forcePoint=r.copy()
    screws={k:points(d,rows[k])[0] for k in sorted(rows) if k.startswith('P30-SHCS-L')}
    bolt={k:screw(v) for k,v in screws.items()}
    lo,hi=p[:,1].min(),p[:,1].max()
    grip={k:min(hi,v[:,1].max())-max(lo,v[:,1].min()) for k,v in screws.items()}
    small={k:b for k,b in bolt.items() if b[2]==.19}
    # The closer fitting #10s could take shear before the 1/4-inch screws
    # bear. This second stiffness model excludes all large screws.
    early=joint(small,r,grip) if len(small)>1 else None
    assert len(bolt)>=2
    # Between the pivot and first clamped pad. Omit the hex bearing region
    # and the span where cheek load starts feeding into the arm.
    cuts={f'{h:.2f}':section(p[t],h,forcePoint) for h in np.linspace(11.30,14.30,61)}
    peak={}
    for name,F in FORCES.items():
        key=max(cuts,key=lambda h:cuts[h][name]['normalKsi'])
        peak[name]=dict(cutZIn=float(key),**cuts[key][name])
    # Treat front load as fully restrained through the driven spindle,
    # no credit for rotation, wheel contact or a separate hard stop.
    torque=abs(np.cross(r-center,FORCES['front'])[1])
    shaft=torque*.1875/(math.pi*(.375**4-.190**4)/32)
    return dict(sha256=hashlib.sha256(blob).hexdigest(),armId='DR-LINKL-0',
        trayAngleRad=ANGLE,attackStowedIn=r.tolist(),loadLbf=LOAD,
        peak=peak,atStopSection=cuts['12.90'],cheekBoltGroup=joint(bolt,r,grip),
        ifOnlySmallScrewsEngage=early,
        ifBlockedFrontTorqueLbIn=torque,inscribedSpindleTorsionKsi=shaft/1000,
        sideMomentAboutHingeLbIn=np.linalg.norm(np.cross(r-center,FORCES['side'])))

if __name__=='__main__':
    old=Path(sys.argv[2]).read_bytes() if len(sys.argv)>2 else subprocess.check_output(
        ['git','show','b074d61:./src/crystal/onyx-r9.bin'])
    new=Path(sys.argv[1] if len(sys.argv)>1 else 'src/crystal/onyx-r9.bin').read_bytes()
    a,b=screen(old),screen(new)
    assert a['attackStowedIn'][::2]==b['attackStowedIn'][::2]
    print(json.dumps(dict(b074d61=a,revision=b),indent=2))
