"""R4F 2910 slapdown. Lengths mm, +X front, +Y left, +Z up."""
from components import *
from copy import deepcopy
pts={'N':(622.1564741867,161.3353691044),'A1':(582.,228.69695601520434),'C':(541.,297.3919339975867),'A2':(482.5,319.3919339975867),'E':(424.,341.3919339975867)}
# R & D are fixed receiver shafts, independent of these moving parts.
N=pts['N'];pins=[(601,274),(640,261)]
links=[('N','A1',-1,24,15,51),('A1','C',1,15,15,47),('C','A2',-1,15,15,40),('A2','E',1,15,15,40)]
removed={*range(2,11),*range(14,23),*range(25,33),*range(35,49),377,378,379,394,395,396,*range(410,417),444,445}
changed={};record={}
density={'6061':2.7,'7075':2.81,'Steel':7.85,'Elastomer':1.2,'CFRP':1.6,'Polycarbonate':1.20}
def single(s):
 if isinstance(s,b.Solid):return s
 assert len(s.solids())==1,len(s.solids())
 return s.solids()[0]
def add(label,o,mat,spin='',sku=None,basis='',k=None):
 if k is None:k=max(445,max(changed,default=0))+1
 assert k not in removed and k not in changed
 v=single(o)
 assert v.volume>0 and v.is_valid,(k,label)
 changed[k]=v
 item=record[k]=dict(label=label,material=mat,spin=spin,basis=basis,g=v.volume*density[mat]/1000)
 if sku:
  part='WCP-%04d'%sku
  item.update(sku=part,file=parts[part].name,sha256=hashlib.sha256(parts[part].read_bytes()).hexdigest())
 return k
def rail(poly,y,dy):
 return b.Solid.extrude(b.Face(b.Wire.make_polygon([(x,y,z)for x,z in poly])),(0,dy,0))
def cyl(pt,r,y,Y):
 x,z=pt;y,Y=sorted((y,Y))
 return b.Solid.make_cylinder(r,Y-y,b.Plane((x,y,z),z_dir=(0,1,0)))
def tube(pt,r,t,y,Y):
 y,Y=sorted((y,Y));return cyl(pt,r,y,Y).cut(cyl(pt,t,y-.05,Y+.05))
def span(a,r,c,k,y,Y):
 d=np.array(c)-a;l=np.linalg.norm(d);f=(r-k)/l
 w,h=[d/l*f+np.array([d[1],-d[0]])/l*s*np.sqrt(1-f*f)for s in [-1,1]]
 section=[np.array(a)+w*r,np.array(c)+w*k,np.array(c)+h*k,np.array(a)+h*r]
 return rail(section,y,Y-y).fuse(cyl(a,r,y,Y),cyl(c,k,y,Y)).clean()
def axial(q,pt,y,sign=1):
 return q.rotate(b.Axis.X,-90*sign).translate((pt[0],y,pt[1]))
def crop(mat,lo,hi):
 q=vendor(mat)
 slab=b.Solid.make_box(hi-lo,60,60,b.Plane((lo,-30,-30)))
 return single(q.intersect(slab)).rotate(b.Axis.Z,90)
# Each stack closes through two bearing inner faces. Face screws in tapped
# 0914 ends clamp the WCP pulley against the inner race through a shim.
outer=181.5875
inside=outer-7.14248
pcenter=189.05
phalf=7.14375
def rails(side):
 tag='L ' if side==1 else 'R '
 i=1 if side==1 else 13
 lo,hi=sorted([side*174,side*180])
 points=[(pts[k],16)for k in ('E','A2','C')]+[(pins[0],15),(pins[1],12)]
 links=[span(p,r,q,t,lo,hi) for (p,r),(q,t) in zip(points,points[1:])]
 links.append(span(pts['A1'],16,pts['C'],16,lo,hi))
 links.append(span(pts['A1'],16,pins[0],15,lo,hi))
 q=links[0].fuse(*links[1:]).clean()
 for p in ('E','A2','C','A1'):q=q.cut(cyl(pts[p],11.1125,lo-1,hi+1))
 for x,z in pins:
  q=q.cut(cyl((x,z),2.7,lo-1,hi+1),b.Solid.make_cone(5.05,2.7,2.35,b.Plane((x,side*174,z),z_dir=(0,side,0))))
 add(tag+'Drive bearing rail',q,'CFRP',basis='6 mm stock, four WCP flanged seats, two countersunk through bolts to the square brace.',k=i)
 k=376 if side==1 else 393
 src=original(k)
 slot=max(max(src.faces(),key=lambda f:f.area).inner_wires(),key=lambda w:w.length)
 z=bb(src)
 cut=b.Solid.extrude(b.Face(slot),(0,9,0)).translate((0,z[1]-1-bb(slot)[1],0))
 cheek=rail([(588,279),(593,193),(600,190.5),(654,183.4),(662,187),(668,242),(645,272),(602,288),(593,287)],z[1],6).cut(cut)
 for p in pins:cheek=cheek.cut(cyl(p,2.7,z[1]-1,z[4]+1))
 add(tag+'Brace socket bracket',cheek,'CFRP',basis='6 mm keyed socket. Bond all four walls over full 6 mm width with 0.05 mm toughened structural adhesive on the square 2910 brace.',k=k)
 for j,((x,z),(X,Z)) in enumerate(zip([(626,302.4),(665.6,255.8)],pins)):
  for n in range(4):
   f=(428 if side==1 else 436)+4*j+n
   add(a[name(f)]['name'],original(f).translate((X-x,0,Z-z)),m[name(f)]['Material'] if 'Material' in m[name(f)] else a[name(f)]['info']['mat'],basis='Original through joint repositioned on square socket.',k=f)
def nose():
 # Retain the complete original left drive and the dual fixed axle bearings.
 # The replacement right end has stepped bearing bores and a 26 mm journal.
 q=original(241).cut(cyl(N,25,-191,-177.5))
 add('N shortened carbon tube',q,'CFRP','N',basis='Shortened for coaxial WCP drive. Bond right end over 7.625 mm overlap.',k=241)
 body=tube(N,23.5875,20.4125,-175.75,162.2).cut(tube(N,24,22,8.5,23.5))
 add('N nose sleeve',body,'Elastomer','N',basis='3.175 mm silicone with a seat for the retained offset ring.',k=238)

 q=cyl(N,18.825,-209.5,-169.875)
 q=q.cut(tube(N,20,13,-210,-pcenter+phalf),cyl(N,9,-210,-169),cyl(N,14.3,-177.5,-169))
 add('N turned drive journal',q,'6061','N',basis='Bore the WCP 24T core to 26 mm. Bond on the turned journal behind the right inboard bearing.',k=420)
 cap=cyl(N,18.825,-228.6125,-pcenter-phalf).cut(cyl(N,13,-229,-190),cyl(N,14.3,-227.02,-210),cyl(N,15.6,-229,-227.02))
 add('N outer bearing carrier',cap,'6061','N',basis='Slip on after 24T. Bond the 26 mm bore to the journal. Retain the 2910 outer race.')
def pulley(axis,side,z):
 pt=pts[axis]
 sku={15:1420,24:564}[z]
 end='L' if side==1 else 'R'
 for k,q in enumerate(vendor(sku).solids()):
  o=axial(q,pt,side*pcenter,side)
  note='Installed vendor solid on rounded hex.'
  if z==24 and k==1:
   o=o.cut(cyl(pt,13,-210,-170))
   note='WCP core bored to 26 mm on nose journal, retains both WCP flanges.'
  add(f'{axis} {end} {z}T '+['inner flange','timing pulley','outer flange'][k],o,'6061',axis,sku,note)
def synchronous(i,j,sign,t,u,n):
 # Inner edge on pulley top lands. Tooth voids omitted. Neutral line at HTD pitch.
 a,c=pts[i],pts[j]
 r,k=t*5/(2*math.pi),u*5/(2*math.pi)
 d=math.dist(a,c);alpha=math.asin((r-k)/d)
 path=2*d*math.cos(alpha)+(math.pi+2*alpha)*r+(math.pi-2*alpha)*k
 assert abs(path-n*5)<.001,(i,j,path)
 mid=sign*pcenter
 q=span(a,r+1.25,c,k+1.25,mid-4.5,mid+4.5).cut(span(a,r-.55,c,k-.55,mid-6,mid+6)).clean()
 add(f'{i} to {j} HTD-5M {n}T x 9',q,'Elastomer',basis=f'Reinforced rear backing envelope only, teeth omitted. {path:.3f} mm pitch path on {t}T/{u}T. Verify availability and installed tension.')
 pulley(i,sign,t);pulley(j,sign,u)
def roller(axis):
 pt=pts[axis]
 first=axis=='A1'
 sku=1272 if first else 1271
 rot=19.0373 if first else 15.8623
 core=crop(sku,-150,150).translate((pt[0],0,pt[1]))
 add(axis+' drive roller',core,'6061',axis,sku,'300 mm cut length of WCP aluminum round stock, deburr before bonding hubs.')
 add(axis+' PU cover',tube(pt,rot+.5,rot,-150,150),'Elastomer',axis,basis='Bonded 0.5 mm textured PU. Friction assumption requires coupon testing.')
 for side in (-1,1):
  pulley=any(side==sign and axis in (i,j) for i,j,sign,*_ in links)
  sideLabel=axis+(' L ' if side>0 else ' R ')
  def put(n,q,mat,sku=None,basis='',fixed=False):add(sideLabel+n,q,mat,''if fixed else axis,sku,basis)
  put('roller hub',axial(vendor(1238),pt,side*(150-4.7625),side),'6061',1238,'WCP 1/2 hex hub. Secure with retaining compound, key on rounded hex.')
  if first:put('hub bushing',tube(pt,17.4498,14.2875,side*140.475,side*150),'6061',basis='Bonded reducer sleeve between 1-3/8 inch tube bore and 1-1/8 inch WCP register.')
  put('flange bearing',axial(vendor(2057),pt,side*outer,side),'Steel',2057,'Flange registers on outer face of bearing carrier.',fixed=True)
  put('inner sleeve',tube(pt,8.25,6.9,side*153.175,side*inside),'6061',basis='Cut spacer, seat on bearing inner ring.')
  end=pcenter+phalf if pulley else outer
  if pulley:put('outer shim',tube(pt,8.25,6.9,side*outer,side*(pcenter-phalf)),'6061',basis='Face shim against inner ring, maintain belt plane.')
  stub=crop(914,140.475,end-.12).rotate(b.Axis.X,180 if side<0 else 0).translate((pt[0],0,pt[1]))
  # Round corners clear the bearing, six flats lock both drive members to the same clock.
  stub=stub.cut(cyl(pt,2.415,side*(end-12.0),side*(end+1)))
  put('tapped hex stub',stub,'6061',914,'Tap outer end #10-32. Nominal thread relief cut for solid checks. Bond inner stub into the hub.')
  put('retainer washer',vendor(523).translate((pt[0],side*(end+.396875),pt[1])),'Steel',523,'#10 washer on drive face or inner ring.')
  put('end screw',axial(vendor(266).translate((0,0,-31.192995)),pt,side*(end+.79375),-side),'Steel',266,'#10-32 shoulder clamp. Use removable threadlocker.')
def relief():
 # Rim of the original crossbrace adapter needs clearance at the -Y N-to-A1 drive.
 shim=original(426)
 # Trim only the crescent by the return strand and keep the circular spigot.
 keepout=span(N,24*5/(2*math.pi)+3.0,pts['A1'],15*5/(2*math.pi)+3.0,-196,-189)
 q=shim.cut(keepout)
 add('Right brace end with belt relief',q,'6061',basis='1.75 mm nominal strand relief on adapter beside N-A1.',k=426)
def guides():
 # Solvent-bond 1/8 polycarbonate to both installed transparent liners.
 # The x175..243 shoulder seats flat against the outside of the old 1/16 in sheet.
 for side in (-1,1):
  low,high=sorted([145.2125*side,148.3875*side])
  blank=rail([(180,211),(387,211),(387,289),(180,289)],low,high-low)
  a,b=sorted([144*side,146.7875*side])
  relief=rail([(179,210),(243,210),(243,290),(179,290)],a,b-a)
  panel=blank.cut(relief)
  n=add(('L' if side>0 else 'R')+' fixed index liner',panel,'Polycarbonate',basis='Bond 63 mm transparent lap onto 5096 or 5036. No structural connection to folding intake.')
  record[n]['stationary']=True
def make():
 for side in [1,-1]:rails(side)
 nose()
 relief()
 for axis in ['A1','C','A2','E']:roller(axis)
 for args in links:synchronous(*args)
 guides()
 print('changes',len(changed),'omissions',len(removed),'net',len(changed)-len(removed)-sum(i<=445 for i in changed),flush=True)
def validate():
 parts={i:np.r_[a[name(i)]['lo'],a[name(i)]['hi']] for i in range(1,446)if i not in removed}
 parts.update({i:bb(q) for i,q in changed.items()})
 bad=[];seen=set();n=0
 for i,s in changed.items():
  l=parts[i]
  for j,k in parts.items():
   if j==i or j in changed and j<i:continue
   if np.min(np.minimum(l[3:],k[3:])-np.maximum(l[:3],k[:3])) < -.005:continue
   t=changed[j]if j in changed else original(j)
   desc=tuple(sorted((i,j)))
   n+=1
   v=sum(o.volume for o in s.intersect(t)or []if hasattr(o,'volume'))
   if v>.001:
    bad.append((i,j,v))
    print('clash',i,record[i]['label'],j,record[j]['label'] if j in record else a[name(j)]['name'],v,flush=True)
 for i,j in [(512,425),(512,426),(512,427),(512,224),(519,222),(519,376)]:
  if i in changed and 'HTD' in record[i]['label']:
   print('gap',i,j,round(changed[i].distance_to(changed.get(j)or original(j)),3),flush=True)
 print('Checks',n,'bad',bad,flush=True)
 return bad
def export():
 shapes=[]
 for i,o in sorted(changed.items()):
  s=deepcopy(o).rotate(b.Axis.Z,-90)
  s.label=name(i)+' '+record[i]['label']+' - '+record[i]['material']
  shapes.append(s)
 b.export_step(b.Compound(children=shapes,label='R4F synchronous roller pickup'),P/'patch.step')
 (P/'parts.json').write_text(json.dumps(record,indent=2))
if __name__=='__main__':
 make()
 export()
 assert not validate()

