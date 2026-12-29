"""Conservative motion bound for new keeper material, not the original machine.

For the rotating intake, bound projected triangle / rectangle separation on
16 XZ test axes, plus lateral separation. A positive result is a lower bound.
For long straight belt spans use the radial support of each triangle to avoid
a false crossing of a beam corner midway between two projection axes.
Subtract the worst nearest-sample travel radius * half-step for all intervening
fold angles. Spinning rollers use a cylinder containing each axial projection.
"""
import sys, gzip, base64, json, math
from pathlib import Path
import numpy as np

def sweep(data,name,x,X,z,Z,bands):
    origin=np.array(data['J'])
    center=np.array([(x+X)/2,(z+Z)/2])
    half=np.array([(X-x)/2,(Z-z)/2])
    angles=np.linspace(0,math.radians(124.8),501)
    normals=np.arange(16)*math.pi/16
    axes=np.stack([np.cos(normals),np.sin(normals)]).T
    rad=np.abs(axes)@half
    bounds=[]
    for p in data['parts']:
        if p['group']=='fixed':
            continue
        v=np.frombuffer(base64.b64decode(p['v']),'<f4').reshape(-1,3).astype(float)*1000
        lateral=min(max(v[:,1].min()-hi,lo-v[:,1].max()) for lo,hi in bands)
        if lateral>0:
            # Fold and axial guide motion preserve Y.
            bounds.append((float(lateral),p['label'],0))
            continue
        assert p['group']=='input',p['label']
        idx=int(p['label'].split('· ')[1]) if p['label'].startswith('2910 · ') else 0
        shaft=2 if idx in (168,171,174,178) else 1 if idx in (187,192,194,198) else 0 if idx in (222,226,238,239) else 5 if p['label'].startswith('H ') else None
        vx=v[:,[0,2]]
        if shaft is not None:
            loc=np.asarray(data['poses'][0][shaft])
            radius=np.linalg.norm(vx-loc,axis=1).max()
            rel=(loc-origin)[None,:]
        else:
            rel=vx-origin
        movement=np.linalg.norm(rel,axis=1).max()*angles[1]/2
        triangles=np.frombuffer(base64.b64decode(p['t']),'<u4').reshape(-1,3)
        if shaft is None:
            # Choose three normals per triangle. Minimum support along any
            # one unit direction lower-bounds every point's pivot radius,
            # even when the pivot projects into the triangle's interior.
            triangle=rel[triangles]
            edges=np.roll(triangle,1,axis=1)-triangle
            t=-np.sum(triangle*edges,axis=2)/np.maximum(np.sum(edges*edges,axis=2),1e-12)
            normal=triangle+edges*np.clip(t,0,1)[:,:,None]
            normal/=np.maximum(np.linalg.norm(normal,axis=2,keepdims=True),1e-12)
            radial=(triangle@normal.transpose(0,2,1)).min(1).max(1).min()
            clear=radial-np.linalg.norm(abs(center-origin)+half)
            if clear>0:
                bounds.append((float(clear),p['label'],None))
                continue
        co,si=np.cos(angles),np.sin(angles)
        x=origin[0]-center[0]+np.outer(co,rel[:,0])-np.outer(si,rel[:,1])
        z=origin[1]-center[1]+np.outer(si,rel[:,0])+np.outer(co,rel[:,1])
        if shaft is not None:
            dx,dz=np.maximum(0,abs(x[:,0])-half[0]),np.maximum(0,abs(z[:,0])-half[1])
            gap=np.maximum(lateral,np.hypot(dx,dz)-radius-movement)
        else:
            gap=np.maximum.reduce([x.min(1)-half[0],-x.max(1)-half[0],z.min(1)-half[1],-z.max(1)-half[1]])-movement
            for k in np.where(gap<14)[0]:
                proj=x[k,:,None]*axes[:,0]+z[k,:,None]*axes[:,1]
                # Test triangles individually when the projected hull overlaps.
                common=max((proj.min(0)-rad).max(),(-proj.max(0)-rad).max())
                if common<14:
                    faces=proj[triangles]
                    common=np.maximum(faces.min(1)-rad,-faces.max(1)-rad).max(1).min()
                gap[k]=max(lateral,common-movement)
        k=int(np.argmin(gap))
        bounds.append((float(gap[k]),p['label'],math.degrees(angles[k])))
    print(json.dumps({'region':name,'number':len(bounds),'limiting':sorted(bounds)[:5]}),flush=True)
    return min(bounds)[0]
if __name__=='__main__':
    pack=sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parents[3]/'dist/play/2910/lowline.bin'
    data=json.loads(gzip.decompress(Path(pack).read_bytes()))
    limits=[
        sweep(data,'spacer',136.65,149.35,447.8,463.677,[(-200.025,-171.5)]),
        sweep(data,'bridge',136.65,172.9,455,463.677,[(-182.25,-167.5)]),
        sweep(data,'beam',160.2,172.9,450.977,463.677,[(-169,200.025)]),
        sweep(data,'standoff',136.65,149.35,409,447.802,[(-198.755,-186.055)]),
        sweep(data,'rail bore infill',163.97,169.13,413.258,416.052,[(-194.985,-189.825)]),
        # Existing rear sheet stops at X -17. Test only the extension through X +26.
        sweep(data,'rear',-17,26,447.802,450.977,[(-200.025,-178),(-146,146),(178,200.025)]),
    ]
    assert min(limits)>0
