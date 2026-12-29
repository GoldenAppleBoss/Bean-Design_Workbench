from pathlib import Path
import build123d as b
import numpy as np,math,json,hashlib,csv
P=Path(__file__).resolve().parent;D=P.parents[2]
active={k['id']:k for k in json.loads((P.parent/'active.json').read_bytes())}
def ext(s):
 bb=s.bounding_box();return np.round([*bb.min,*bb.max],6)
out={};parts={}
def save(s,q,key,rho,how):
 q=q.solids()[0] if len(q.solids())==1 else q
 assert len(q.solids())==1 and q.is_valid,key
 z=P/(key+'-new.brep');b.export_brep(q,z)
 v=b.import_brep(z);assert v.is_valid and abs(q.volume-v.volume)<.0005
 assert max(abs(ext(v)-ext(s)))<.02,(key,ext(v),ext(s))
 initial=float(active[key]['info']['g'])
 r=out[key]=dict(name=active[key]['name'],link=active[key]['info']['link'],basis=how,
    rho=rho,g=rho*v.volume/1e3,old=initial,oldV=s.volume,v=v.volume,save=initial-rho*v.volume/1e3,
    bbox=ext(v).tolist(),sha256=hashlib.sha256(z.read_bytes()).hexdigest())
 v.label=key+' '+active[key]['name']+(' 7075' if rho==2.81 else ' relieved')
 parts[key]=v;print(key,round(r['save'],3),round(r['g'],3),flush=True)
def cutbox(l,h,R=1.8,axis=b.Axis.Z):
 t=b.Solid.make_box(*[b1-a1 for a1,b1 in zip(l,h)],b.Plane(origin=l))
 return t.fillet(R,t.edges().filter_by(axis))
def saddle(k):
 s=b.import_brep(D/f'hostMass/{k}.brep')
 sy=1 if k=='5116' else -1
 cutters=[]
 def add(a,c,d,e,f,g,R=1.8,axis=b.Axis.Z):
  y,Y=sorted((d*sy,e*sy));cutters.append(cutbox((a,y,f),(c,Y,g),R,axis))
 # Through-relieve the existing 3mm skins only between post stations with no load attachment.
 for x,X in [(-98,-71),(-53,-26),(-8,19),(37,64),(79,99)]:
  add(x,X,225.2,243.2,87,127,3.0)
 # Separate elevated screw lands with an end mill, clear of the six original threads.
 for x,X in [(-126,-114.3),(-99.7,-69.3),(-54.7,-24.3),(-9.7,20.7),(35.3,44)]:
  add(x,X,229,245,102.7,128,2.5,b.Axis.Y)
 # A row of bored pockets below the vertical attachment screws at Y264/315. No cuts in root towers or thread lengths.
 for side in [-1,1]:
  m,M=sorted([side*106,side*123]);add(m,M,274.5,304.5,103,122.0,3,b.Axis.X)
  # outer root web pockets near ends, 3 mm+ ligaments
  for d,e in [(266,271),(308,314)]:
   m,M=sorted([side*98,side*112]);add(m,M,d,e,87,102.8,2.0)
  # Two low mounting return pockets on the outboard side
  m,M=sorted([side*95,side*121]);add(m,M,318.2,332,90,98.3,2.8,b.Axis.Y)
 # Solid outer lands behind M5 mounting screws remain attached across Y239.
 for m,M in [(-122,-110),(-103,-66),(-58,-21),(-13,24),(32,69),(77,102),(110,122)]:
  add(m,M,223.7,244.5,88,100,3)
 q=s.cut(*cutters)
 save(s,q,k,2.70,'6061 relieved saddle, all root and frame attachment bores retained')
def block(k):
 s=b.import_brep(P/f'{k}.brep');sy=1 if k=='3007' else -1
 cutters=[]
 def add(x,X,y,Y,z,Z,r=1.5,axis=b.Axis.Z):
  y,Y=sorted((sy*y,sy*Y));cutters.append(cutbox((x,y,z),(X,Y,Z),r,axis))
 # Two lands at bottom screws y104/105, retained M6 shoulder + detent pockets at top.
 for d,e in [(83,97.5),(111.5,123)]:
  add(-240,-191,d,e,42,59.5,2,b.Axis.X)
 for x,X in [(-240,-221),(-207,-191)]:
  add(x,X,82,123,59.5,72,2,b.Axis.Y) if x==-207 else None
 add(-240,-230,82,123,59.5,72,2,b.Axis.Y)
 add(-225,-206,82,123,42,52.8,2,b.Axis.Y)
 add(-240,-220,83,97,42,72,2.5)
 add(-208,-191,83,97,42,72,2.5)
 q=s.cut(*cutters)
 save(s,q,k,2.70,'6061 battery block milled outside mounting holes, locating pockets and lock pivot')
def sector(k):
 s=b.import_brep(P/f'{k}.brep');sy=1 if k=='7257' else -1
 # Keep the gear quadrant, dowel and 13mm hex untouched. Equally spaced axial lightening holes on the plain arc.
 cuts=[b.Solid.make_cylinder(4.70,24,b.Plane(origin=(-12,sy*(-267+15.8*math.cos(math.radians(a))),240+15.8*math.sin(math.radians(a))),z_dir=(1,0,0)))for a in [135,180,225,270,315]]
 q=s.cut(*cuts)
 assert abs(s.volume-q.volume-5*math.pi*4.70**2*18.6)<.002
 save(s,q,k,7.8,'steel lift lock, five 9.40 diameter holes outside tooth quadrant at r15.8')
def guide(k):
 s=b.import_brep(P/f'{k}.brep')
 save(s,s,k,2.81,'7075-T6 hardcoat slot guide. Keep dog, tooth contact and slide pins steel. Mask bores and hold finished slot size.')
def hook(k):
 s=b.import_brep(P/f'{k}.brep');sy=1 if k=='3005' else -1
 y,Y=sorted((sy*43.5,sy*64.5))
 cut=cutbox((-23,y,61.5),(-7,Y,119.5),4.5,b.Axis.X)
 # Overlap existing inner window substantially in the two radii.
 q=(s-cut)
 save(s,q,k,2.70,'6061 battery hook. Retain contact lip and 4.5mm side ribs, radiused enlarged window.')
def swing(k):
 s=b.import_brep(P/f'{k}.brep');sy=1 if k=='3009' else -1
 y,Y=sorted((sy*47,sy*57))
 q=s-cutbox((-222,y,83),(-207,Y,121),3.5,b.Axis.X)
 save(s,q,k,2.70,'6061 swing keeper, milled window with 4 mm side ribs')
def rail(k):
 s=b.import_brep(P/f'{k}.brep');sy=1 if k=='3053' else -1
 cutters=[]
 # Uninterrupted bend and bottom flange. Keep 4.5+ mm margin to mounting holes, 4.55 mm to strip edge.
 for x in [-316,-287,-258,-229,-155,-126,-72,-19,10,39,68,97,146,175,204,233,262,321]:
  cutters.append(b.Solid.make_cylinder(10.45,3,b.Plane(origin=(x,sy*83.35,40.5))))
  cutters.append(b.Solid.make_cylinder(5.1,4,b.Plane(origin=(x,sy*67.5-2,32.55),z_dir=(0,1,0))))
 q=s.cut(*cutters)
 save(s,q,k,2.70,'6061 support angle. Staggered drills with continuous bend and lands.')
if __name__=='__main__':
 for k in ['5062','5116']:saddle(k)
 for k in ['3007','3014']:block(k)
 for k in ['7257','7624']:sector(k)
 for k in ['3005','3012']:hook(k)
 for k in ['3009','3016']:swing(k)
 for k in ['3052','3053']:rail(k)
 for k in ['7273','7283','7640','7650']:guide(k)
 print('saved',sum(t['save']for t in out.values()),flush=True)
 (P/'cuts.json').write_text(json.dumps(out,indent=1))
