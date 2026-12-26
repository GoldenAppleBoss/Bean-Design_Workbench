"""Regenerate the F3 roller and fold installations from supplier STEP.
Use a scratch directory and provide the pre-drivefit model as base-dfit.gz.
See drivefit.md for the supplier files and optional once-only conversion step.
"""
from pathlib import Path
import sys

def convert_inputs():
    import motors_convert as mc
    import hardware_step as hw
    import numpy as np, json
    from frame import read,bounds,it,TopAbs_SOLID,point,U,gp_Ax2,gp_Dir,BRepPrimAPI_MakeBox,BRepPrimAPI_MakeCylinder,BRepAlgoAPI_Common
    from hardware_step import BRepAlgoAPI_Fuse,ShapeUpgrade_UnifySameDomain
    from swerve import tess
    def add(k,v,t):
        out[k]=[(v*1000).round(4).ravel().tolist(),t.ravel().tolist()]
    hw.inputs['0255']=hw.inputs['0257']=hw.inputs['0253']
    out={k:hw.convert(k) for k in ('0255','0257')}
    for k in ['1118','2253','2254','1403','1404','1405']:
     s=read('WCP-'+k+'.step')
     for i,a in enumerate(it(s,TopAbs_SOLID)):
      v,t=tess(a,k)
      v=np.stack((v[:,0],v[:,2],-v[:,1]),axis=1)
      if k=='1118':v=np.stack((-v[:,1],v[:,0],v[:,2]),axis=1)
      if k.startswith('22'):v=np.stack((v[:,0],v[:,2],-v[:,1]),axis=1)
      add(k+('abc'[i] if k.startswith('22') else ''),v,t)
    d=np.load('motors_X60.npz')
    v,t=mc.clean(d['arr_0'],d['arr_1'])
    p,f=mc.clip(v,t,.22013,True);p,f=mc.patch(p,f)
    p=np.stack((p[:,0],p[:,2],-p[:,1]),axis=1)
    add('shaft',p,f)
    Path('dsource.json').write_text(json.dumps(out))
    a=list(it(read('PlanetaryX.step'),TopAbs_SOLID))
    for k in [1,9,8,0,2,3,4,1474,1475]:
     s=a[k] if k<10 else next(it(read('WCP-'+str(k)+'.step'),TopAbs_SOLID))
     # Source XYZ maps to (X,Z,-Y) in F3.
     v,t=tess(s,str(k))
     v=np.stack((v[:,0],-v[:,1],-v[:,2]),axis=1)
     g=[(v*1000).round(5).ravel().tolist(),t.ravel().tolist()]
     Path('p'+str(k)+'.json').write_text(json.dumps(g,separators=(',',':')))
    s=read('WCP-0269.step')
    top=bounds(s)[5]-2
    print(bounds(s),top)
    s=BRepAlgoAPI_Common(s,BRepPrimAPI_MakeBox(point(-1,-1,-1),point(1,1,.22)).Shape()).Shape()
    s=BRepAlgoAPI_Fuse(next(it(s,TopAbs_SOLID)),BRepPrimAPI_MakeCylinder(gp_Ax2(point(0,0,.21),gp_Dir(0,0,1)),.095*U,(top+2-.21)*U).Shape()).Shape()
    un=ShapeUpgrade_UnifySameDomain(s,True,True,False);un.Build();s=un.Shape()
    v,t=tess(s,'0269')
    v=np.stack((v[:,0],-v[:,1]-top,-v[:,2]),axis=1)
    print(v.min(0),v.max(0),len(t))
    Path('p269.json').write_text(json.dumps([(v*1000).round(4).ravel().tolist(),t.ravel().tolist()]))

if __name__=='__main__' and '--vendor' in sys.argv:convert_inputs()

import json,gzip,numpy as np,manifold3d as md
from pathlib import Path
M=json.load(gzip.open('base-dfit.gz'))
old={p['id']:p for p in M['parts']}
def vertices(mesh): return np.array(mesh[0]).reshape(-1,3)/1000
def geom(geo): return md.Manifold(md.Mesh64(vertices(geo),np.array(geo[1],np.uint64).reshape(-1,3)))
def original(key): return geom(M['mesh'][old[key]['mesh']])
def stock(k): return geom(steps[k])
steps=json.load(open('hardware_step.json'))
steps.update(json.load(open('dsource.json')))
def box(x,y,z):return md.Manifold.cube((x,y,z),True)
def bore(d,w):return md.Manifold.cylinder(w,d/2,d/2,64,True).rotate((90,0,0))
def at(q,x=0,y=0,z=0):return q.translate((x,y,z))
def output(q):
 assert q.volume()>0 and len(q.decompose())==1 and str(q.status())=='No error',(q.status(),q.volume())
 s=q.to_mesh64()
 return [(np.array(s.vert_properties)*1000).round(5).ravel().tolist(),s.tri_verts.ravel().tolist()]
parts=[];remove=[];meshes=[];cache={};solids={};base={}
def weld(g):
 # Welding after inch conversion removes zero-length edges at tangent cuts.
 v,t=g
 v,inv=np.unique(np.array(v).reshape(-1,3),axis=0,return_inverse=True)
 t=inv[np.array(t)].reshape(-1,3)
 t=t[np.all(t!=np.roll(t,1,axis=1),axis=1)]
 return [v.ravel().tolist(),t.ravel().tolist()]
def put(id,name,q,pos,sku,spin='',material='Aluminum',source='Supplier CAD',motion='',color='#bfcbd4',rot=False):
 global group
 # Define stacks locally in +Y and mirror mechanical handedness across the frame.
 if side=='r':q=q.rotate((0,0,180)) if rot else q.mirror((0,1,0))
 pos=[float(pos[0]),float(pos[1]*sign),float(pos[2])]
 g=output(q)
 if id=='fold.px8':g=weld(g)
 key=(tuple(g[0]),tuple(g[1]))
 if key not in cache:cache[key]=len(meshes);meshes.append(g)
 b=np.array(q.bounding_box())
 p=dict(id=id,label=name,group=group,mesh=cache[key],pos=pos,angle=[0,0,0],size=(b[3:]-b[:3]).round(7).tolist(),
   material=material,color=color,source='Drive fit · WCP-'+sku if sku else 'FRCDesignLib · Kraken X60',sourcing=source)
 if id in old:base[id]=old[id]['pos']
 if spin:p['spin']=spin
 if motion:p['motion']=motion
 parts.append(p)
 if id in ('fold.px1','fold.px2','fold.pxLast'):
  p['angle'][1]=2*np.pi/15-.46747606853616214
 solids[id]=geom(g).rotate(np.degrees(p['angle'])).translate(pos)
def mount(key,x,z,face,seat,plate,angles,bolt):
 m=side+key
 spin=old[m+'.spline']['spin']
 pickup=key=='_x60'
 mov='arm' if pickup else ''
 pos=[x,face,z]
 body=original(m)
 rotor=stock('shaft').rotate((0,-3.375 if pickup else -15.375,0))-at(bore(.197,.625),y=1.375)
 put(m+'.spline','Kraken X60 · full 8 mm SplineXS',rotor,pos,None,spin,'Steel',motion=mov)
 remove.append(m+'.adapter')
 # Register on the .750-in boss with three steel screws on the 2-in circle.
 pilot=stock('1317')^bore(2.43,.25)
 pilot-=bore(.755,1)
 h=plate-face-.25
 holes=bore(1.0 if pickup else .677,2)
 for j,a in enumerate(angles):
  u,w=np.round([np.cos(np.radians(a)),np.sin(np.radians(a))],10)
  hole=at(bore(.201,2),u,0,w)
  body-=at(bore(.197,.558),u*sign,0,w)
  pilot-=hole
  holes+=hole
  if key=='_backer_motor':holes+=at(bore(.382,.40),u,.17875,w)
  boltname=m+'.mount'+str(j)
  put(boltname,'Kraken face · #10-32 button head',stock(bolt),(x+u,seat,z+w),bolt,material='Steel',color='#3d495a')
  k='0202' if h>.25 else '0308'
  put(boltname+'.post','Pilot standoff · {:.4f} in'.format(h),stock(k)^box(1,h,1),(x+u,plate-h/2,z+w),k,source='Machined stock')
 put(m,old[m]['label'],body,pos,None,material='Motor assembly',color='#323b46',rot=True)
 put(m+'.pilot','Kraken pilot plate · 6061-T6',pilot,(x,face+.125,z),'1317',source='Machined stock',color='#415467')
 y=face+.22013
 for j,k in enumerate(['1405','1403'] if pickup else ['1405']*3):
  h=.25 if k=='1405' else .0625
  put(m+'.shim'+str(j),'SplineXS spacer · '+str(h)+' in',stock(k),(x,y+h/2,z),k,spin,motion=mov)
  y+=h
 if pickup:
  assert abs(y-12.675)<1e-6
  put(side+'.root.stub','SplineXS to 1/2 in rounded hex · 1 in',stock('1118'),(x,y+.5,z),'1118',spin,motion=mov)
  return
 floor=key=='_floor_motor'
 p=side+('_bank_input' if floor else '.primerInput')
 k='2253' if floor else '2254'
 n='15T' if floor else '20T'
 assert abs(y+.28125-abs(old[p]['pos'][1]))<1e-6
 for i,suffix in enumerate(['.inside','','.outside']):
  q=stock(k+'abc'[i])
  title=n+' · SplineXS 9 mm HTD 5M' if i==1 else n+' guide flange · '+suffix[1:]
  mat='Aluminum' if i==1 else 'Steel'
  put(p+suffix,title,q,(x,y+.28125,z),k,spin,mat,color='#e6a83c' if i==1 else '#bfcbd4')
 y+=.5625
 put(p+'.washer','SplineXS thrust washer · .625 in OD',stock('0523')-bore(.203,1),(x,y+.015625,z),'0523',spin,'Steel','Machined hardware')
 y+=.03125
 put(p+'.screw','#10-32 shaft retainer · 3/8 in',stock('0034'),(x,y,z),'0034',spin,'Steel')
 return holes
def fit():
 global side,sign,group
 for side,sign in [('l',1),('r',-1)]:
  remove.extend(side+k for k in ('_reducer','_floor_gearbox','_feed_gearbox','_primer_stub','_floor_stub','_bank_sleeve','_stanchion.outer'))
  group='Collector'
  mount('_x60',12,9,12.14237,12.785,12.66,[150,210,300],'1463')
  group='Primer'
  holes=mount('_backer_motor',-4.65,4.48,11.52862,12.3025,12.23,[30,120,150],'0255')
  group='Floor'
  k=side+'_feed_support';pos=[-3.37,12.32375,9.11]
  q=original(k)-at(holes,-1.28,0,-4.63)
  put(k,'Feed plate · 6061-T6 · SplineXS clearance',q,pos,'1316',source='Machined stock',color='#303b4c')
  x,_,z=old[side+'_bank_input']['pos']
  holes=mount('_floor_motor',x,z,11.84862,12.48,12.23,[90,210,330],'1463')
  # Continuous plate from the motor to the frame foot, replacing both floating blocks.
  plate=at(bore(2.45,.25),x,0,z)+at(box(3.73,.25,1.90),5.175,0,4.70)
  plate=(stock('1317')^plate)-at(holes,x,0,z)
  sill=stock('1317')^box(3.73,.25,2.360)
  for j,u in enumerate((3.84,5.95)):
   plate-=at(bore(.201,2),u,0,4.06)
   sill-=at(bore(.198,.64),u-5.175,0,.88)
   put(side+'_stanchion.screw'+str(j),'Sill tie · #10-32 × 1/2 in',stock('0253').rotate((180,0,0)),(u,12.23,4.06),'0253',material='Steel',color='#3d495a')
  put(side+'_stanchion','Floor motor bracket · 1/4 in 6061-T6',at(plate,-5.175,0,-5.38),[5.175,12.355,5.38],'1317',source='Machined stock')
  # Use four existing 0.196-in holes in the wall of the WCP frame rail.
  for j,(u,w) in enumerate([(4,2.25),(4,3.25),(6,2.25),(6,3.25)]):
   key=side+'_sill.rail'+str(j)
   sill-=at(bore(.198,.64),u-5.175,0,w-3.18)
   put(key,'Frame to floor foot · #10-32 × 1-1/2 in',stock('0257'),(u,14,w),'0257',material='Steel',color='#3d495a')
   put(key+'.post','Frame standoff · .270 in',stock('0202')^box(1,.270,1),(u,12.865,w),'0202',source='Machined stock')
  put(side+'_sill','Floor foot · tapped #10-32',sill,[5.175,12.605,3.18],'1317',source='Machined stock',color='#303b4c')
def export():
 Path('drivefit.json').write_text(json.dumps(dict(parts=parts,mesh=meshes,remove=remove,base=base),separators=(',',':')))

def part(k):return geom(json.loads(Path('p'+str(k)+'.json').read_text()))
def planetary():
 X,Z=8.97,7.37-np.sqrt((37.5/25.4)**2-(8.97-8.770965)**2)
 def here(y):return X,y,Z
 def reduce(k):return part(k).simplify(.0015)
 def tap(d,w,x,y,z):return at(bore(d,w),x,y,z)
 global side,sign,group
 side='l';sign=1;group='Pivot'
 remove.append('fold_motor.adapter')
 # Clock the motor 30 degrees so both factory ports are available.
 body=original('fold_motor').rotate((0,30,0))
 rotor=stock('shaft').rotate((0,-21.25,0))
 a=reduce(8)-tap(.75683,.412,0,-3.375,0)
 b=reduce(0)-tap(1.463,.328,0,.213,0)-tap(1.463,.351,0,-.163,0)
 # The WCP cartridge STEP is a single solid. Split out the exposed rotating
 # spline at each end without changing the factory tooth geometry.
 first=part(1474)
 last=part(1475)
 n=first^tap(.900,.38,0,-.56,0)
 first=(first-tap(.910,.384,0,-.56,0)).simplify(.0015)
 o=last^tap(.910,.260,0,.29,0)
 last=(last-tap(.920,.260,0,.29,0)).simplify(.0015)
 put('fold.pxFirst','PlanetaryX · input spline',n.rotate((0,10.80,0)),here(2.375),'1474','foldMotor',material='Steel')
 put('fold.pxLast','PlanetaryX · output spline',o.rotate((0,7.20,0)),here(3.125),'1475','fold',material='Steel')
 # Snap extraneous tessellation overhang at the planar end lands.
 land=at(box(4,.10,4)-bore(1.415,.20),y=-.425)
 first-=land
 last-=land
 b-=land
 ring=part(2)-bore(.944,3)
 bearings=[part(k)-bore(.988,2) for k in (3,4)]
 for s in (-1,1):
  # Clear threads in the motor face and two factory tapped mounting rows.
  body-=tap(.197,.56,s,0,0)
  a-=tap(.34725,.070,s,-3.21504,0)
  a-=at(bore(.197,.46).rotate((90,0,0)),s*.5,-2.875,-1)
  b-=at(bore(.197,.46).rotate((90,0,0)),s*.5,-.125,-1)
  b-=tap(.197,.46,s,.375,0)
  put('fold.motor'+str(s),'Motor to PlanetaryX · #10-32',stock('0034'),(X+s,1.375,Z),'0034',material='Steel')
  for t in (-1,1):
   u,w=s*1.09375,t*.84375
   b-=tap(.197,.56,u,-.375,w)
   a-=tap(.31813,.08,u,-2.914,w)
   put('fold.stage'+str(s)+'_'+str(t),'PlanetaryX stage tie · #10-32 × 2 in',part(269),(X+u,1.75,Z+w),'0269',material='Steel')
 put('fold_motor','Kraken X60 · 20:1 PlanetaryX',body,here(1.25),None,material='Motor assembly',color='#323b46')
 put('fold_motor.spline','Kraken X60 · planetary input',rotor,here(1.25),None,'foldMotor','Steel')
 # Preserve the coupler profile at the shaft lead-in. A half-thou radial
 # display allowance prevents interference between independently faceted fits.
 coupler=json.loads(Path('p9.json').read_text())
 v=vertices(coupler)
 r=np.hypot(v[:,0],v[:,2])
 mask=(r<.18)&(r>.12)
 v[mask,0]*=1+.0005/r[mask]
 v[mask,2]*=1+.0005/r[mask]
 coupler=geom([(v*1000).ravel().tolist(),coupler[1]])
 for k,y,n,q,spin in [
   (0,3.875,'Output housing',b,''),
   (1,3.875,'Hex socket',part(1),'fold'),
   (2,3.875,'Retaining ring',ring,'fold'),
   (3,3.875,'Outer bearing',bearings[0],''),
   (4,3.875,'Inner bearing',bearings[1],''),
   (8,4.625,'Motor housing',a.simplify(.000001),''),
   (9,4.625,'SplineXS coupler',coupler,'foldMotor'),
   (1474,2.375,'4:1 stage',first,''),
   (1475,3.125,'5:1 stage',last,'')]:
  put('fold.px'+str(k),'PlanetaryX · '+n,q,here(y),str(k) if k>10 else '1476',spin,material='Aluminum' if k in [8,0,1474,1475] else 'Steel',color='#344251' if k in [8,0,1474,1475] else '#bfcbd4')

if __name__=='__main__':
 fit()
 planetary()
 export()
