"""Verify the integrated pivot feet against the installed home model.
python check_sole.py <sole directory> <tower directory> <onyx-r9.bin>
Requires CadQuery, python-fcl and numpy. Dimensions in inches.
"""
from pathlib import Path
import json,sys,gzip
import numpy as np
import fcl
from sole import U, X0,X1,Y0,Y1,Z0,Z1,SEAT,cq

def check_solid(out,key):
    q,=cq.importers.importStep(str(out/(key+'.step'))).solids().vals()
    assert q.isValid() and q.Volume()>0,key
    return q

def contact(lower,upper,z):
    assert lower.intersect(upper).Volume()/U**3<1e-8
    assert lower.distance(upper)/U<1e-6
    def faces(part):
        return [f for f in part.Faces() if f.geomType()=='PLANE' and
                abs(f.Center().z/U-z)<1e-6 and abs(f.normalAt().z)>.99999]
    return sum(a.intersect(b).Area()/U**2 for a in faces(lower) for b in faces(upper))

def points(row,meshes):
    v,t=meshes[row[3]]
    v=np.array(v).reshape(-1,3)*.001
    for i,a in enumerate(row[6]):
        j,k=(i+1)%3,(i+2)%3
        v[:,[j,k]]=v[:,[j,k]]@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])
    return v+row[5],np.array(t).reshape(-1,3)

def collision(v,t):
    m=fcl.BVHModel()
    m.beginModel(len(v),len(t))
    m.addSubModel(v,t)
    m.endModel()
    return fcl.CollisionObject(m)

def query(a,b):return fcl.distance(a,b,fcl.DistanceRequest(),fcl.DistanceResult())

def assess(out,tower,g):
    data={}
    for side,sign,pad,spacer,module,screws in [
            ('L',1,'H0048','H0047','H0020',('H0063','H0064')),
            ('R',-1,'H0046','H0045','H0010',('H0061','H0062'))]:
        shoe='DR-FOOT'+side+'-0'
        solid=check_solid(out,shoe)
        assert pad not in g and shoe in g
        info=data[side]={}
        patches={}
        for k in ['DR-MOUNT'+side+'-0']+['P31-'+name+'-'+side for name in ['OUT','FRONT','REAR']]:
            patches[k]=contact(solid,check_solid(tower,k),Z1)
        info['weldFacesIn2']=patches
        assert abs(sum(patches.values())-1.579375)<1e-6,patches
        v,t=solid.tessellate(.03,.1)
        v=np.array([pt.toTuple() for pt in v])/U
        obj=collision(v,np.array(t))
        assert np.allclose(g[shoe][0].min(0),v.min(0),rtol=0,atol=.00001)
        assert np.allclose(g[shoe][0].max(0),v.max(0),rtol=0,atol=.00001)
        # 1/8 legs at the inboard wall on its inside and the outboard wall
        # on its outside. Use full rectangular envelopes for the two fillets.
        welds=[fcl.CollisionObject(fcl.Box(1.70,.125,.125),fcl.Transform(
            np.array([-11.835,sign*(y+.0625),Z1+.0625]))) for y in (10.615,12.875)]
        near={}
        weld={}
        tool={}
        for k,(w,h,r) in g.items():
            if k in (shoe,pad,'DR-MOUNT'+side+'-0') or k.startswith('P31-'):continue
            lo,hi=w.min(0),w.max(0)
            if hi[0]<X0-.5 or lo[0]>X1+.5 or (w[:,1]*sign).max()<Y0-.5 or (w[:,1]*sign).min()>Y1+.5:continue
            if hi[2]<Z0-.25:continue
            m=collision(w,h)
            if lo[2]<Z1+.5:
                weld[k]=min(query(m,s) for s in welds)
                separation=query(obj,m)
                if k in screws:
                    assert abs(separation)<1e-5,(k,separation)
                elif k=='P32-TIE-'+side:
                    assert separation<1e-5
                elif k==spacer:
                    assert abs(separation)<.00051,(k,separation)
                else:
                    near[k]=separation
            # Access with side panels off. The .095 radius tool envelope
            # clears a 5 in long 5/32 hex key across its corners.
            if r[8]!='A04' and k not in screws and (w[:,1]*sign).max()>13.25:
                for x in (-12.,-11.5):
                    toolSolid=fcl.CollisionObject(fcl.Cylinder(.095,5.),
                        fcl.Transform(np.array([x,sign*13.75,SEAT+.19+2.5])))
                    tool[k]=min(tool.get(k,99.),query(toolSolid,m))
        assert min(weld.values())>.04,(min(weld,key=weld.get),min(weld.values()))
        info['filletToExistingHardwareIn']=min(weld.values())
        assert min(near.values())>.0399,near
        info['nearestOtherIn']=min(near.values())
        info['nearestOther']=min(near,key=near.get)
        info['spacer']=spacer
        info['module']=module
        info['moduleTopToSoleIn']=Z0-g[module][0][:,2].max()
        assert info['moduleTopToSoleIn']>.055
        if side=='L':
            gap=min(v for k,v in near.items() if k.startswith('T0075-'))
            assert gap>.3,gap
            info['nearestChainIn']=gap
        info['toolToAdjacentIn']=min(tool.values())
        assert min(tool.values())>.04,min(tool,key=tool.get)
        # Viewer has .001 nominal vertex resolution on vendor housing.
        def extent(k):
            v=g[k][0]
            return float(v[:,2].min()),float(v[:,2].max())
        assert abs(Z0-extent(spacer)[1])<.00051
        info['screwStackIn']={}
        for k,x in zip(screws,[-12.,-11.5]):
            def bore(key):
                v=g[key][0]
                rad=np.linalg.norm(v[:,:2]-np.array([x,13.75*sign]),axis=1)
                return float(min(rad))
            assert .102<bore(spacer)<.105
            assert .078<bore(module)<.081
            w=g[k][0]
            assert np.allclose((w.max(0)[:2]+w.min(0)[:2])/2,[x,sign*13.75],atol=1e-5)
            assert abs(w[w[:,2]>6.3,2].min()-SEAT)<1e-6
            engagement=extent(spacer)[0]-extent(k)[0]
            assert .15<engagement<.16
            headRadius=max(np.linalg.norm(w[:,:2]-np.array([x,13.75*sign]),axis=1))
            clearance=.175-headRadius
            assert clearance>.0186 and Z1-w[:,2].max()>.05999
            info['screwStackIn'][k]=dict(pilotRadius=bore(module),nominalThreadOverlap=engagement,
                                        headRadialClearance=clearance)
    return data

if __name__=='__main__':
    out,tower,cad=map(Path,sys.argv[1:4])
    d=json.load(gzip.open(cad))
    g={r[0]:(*points(r,d['mesh']),r) for r in d['items']}
    print(json.dumps(assess(out,tower,g),indent=2))
