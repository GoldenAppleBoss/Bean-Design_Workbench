"""Tool-free rear battery bay. Model coordinates in mm. Included by lower.py."""
BX,BZ=-115.,84.973
shoe_x=-214.
shoe_y=103.
open_deg=132.
lift_mm=7.
# Mount stations in the flat panel. Taps are shown at thread major diameter.
bay_bolts=[(x,s*y) for s in (-1,1) for x,y in
           [(-16,47),(-16,61),(-183,92),(-98,92),(-46,92),(-231,104),(-200,105)]]

doubler_bolts=[(x,s*82) for s in (-1,1) for x in (121,298)]
def pan_access(floor):
 return cut_holes(floor,[cq.Solid.makeCylinder(2.55,6,(x,y,pan_bottom-1)) for x,y in bay_bolts+doubler_bolts])

# The dressed faces retain clearance to the measured WCP-1492 shell.
# Move the metal 1.2 mm away and fit nominal 1.59 mm PSA-backed cushions.
pad_t=1.59
pad_relief=1.20
def battery_install():
 def cube(x,X,y,Y,z,Z):
  return cq.Solid.makeBox(X-x,Y-y,Z-z,(x,y,z))
 def post(x,y,z,r,h):
  return cq.Solid.makeCylinder(r,h,(x,y,z))
 def component(name,part,mat=AL,color=gray,notes=''):
  k=structural_shape(('bay',len(items)),part.clean())
  rec=add(name,k,(0,0,0),color,mat)
  return reg(rec,'','Custom',notes) if notes else rec
 def mount(part,xs):
  return cut_holes(part,[post(x,y,deck_z-.1,2.413,12) for x,y in xs])
 def ids(start):return [i[0] for i in items[start:]]
 def cycle(path):
  # Move to an empty work area. The return is a fresh pack following the same guides.
  return path+[[round(12-t,5),*v] for t,*v in path[::-1]]
 service={'view':[-1,-.6,.26],
  'mechanisms':[[0,0,0,0],[1.2,0,1,0],[10.8,0,1,0],[12,0,0,0]],
  'steps':[['Raise launcher',1.2,'Empty both pockets. Keep hands out of the launcher path.'],
    ['Support launcher',1.,'Isolate power. Support the launcher independently, seat the service pin and disconnect the pack.'],
    ['Open keepers',1.3,'Lift each keeper to clear its index pin, turn it out and seat it in the open position.'],
    ['Clear the front lips',.55,'Pull the webbing straight back 35 mm. Keep the leads clear.'],
    ['Lift over the bumper',1.55,'Raise the handle first, support the case and lift it out the rear.'],
    ['Exchange packs',.8,'Use a prepared replacement with insulated terminals and the same pull sling.'],
    ['Lower the fresh pack',1.55,'Lead with the front edge and settle onto both runners.'],
    ['Seat under both lips',.55,'Slide into the front stops. Keep the cable out of the guides.'],
    ['Secure both keepers',1.3,'Lift, turn and release. Check both index pins and tug the handle before reconnecting.'],
    ['Remove support',1.,'Support the launcher. Remove the service pin before enabling pitch.'],
    ['Return to stow',1.2,'Confirm all tools and hands are clear.']],
  'groups':[]}
 groups=service['groups']
 start=len(items)
 purch('Battery • MK ES17-12 rear exchange','1492',(BX,-10.541,BZ),black,kg=5.847)
 # Removable webbing stays with the pack. Continuous longitudinal band and sewn grab loop.
 outer=cham(BX,BZ,184.102,78.946,3)
 inner=rect(BX-90.551,47,BX+90.551,122.946)
 plane('Battery sling',outer.difference(inner),32,(0,0,0),blue,'Fabric','y')
 loop=cham(-231.5255,91,48.949,46,11).difference(cham(-231.5255,91,44.949,42,9))
 plane('Battery pull loop',loop,32,(0,0,0),blue,'Fabric','y')
 path=[(3.5,BX,BZ,0),(4.05,-150,BZ,0),(4.65,-255,153,23),(5.,-350,203,23),
       (5.32,-475,203,0),(5.6,-600,203,0)]
 groups.append(dict(name='Exchange pack',battery=True,ids=ids(start),axis='y',pivot=[BX,0,BZ],
               frames=cycle([[t,x-BX,0,z-BZ,angle] for t,x,z,angle in path])))
 for side,s in [('left',1),('right',-1)]:
  def block(x,X,y,Y,z,Z):
   return cube(x,X,min(s*y,s*Y),max(s*y,s*Y),z,Z)
  def windowed(part,slots,y=25,d=108):
   for x,z,w,h in slots:
    part=part.cut(cq.Solid.makeCylinder(h/2,d,(x-w/2+h/2,s*y,z),(0,s,0)).fuse(
        cq.Solid.makeCylinder(h/2,d,(x+w/2-h/2,s*y,z),(0,s,0)),block(x-w/2+h/2,x+w/2-h/2,y,y+d,z-h/2,z+h/2)))
   return part
  # Bonded POM rails leave a central webbing channel.
  box('Battery wear strip',(-138,s*49,(deck_z+47)/2),(222,26,47-deck_z),dark,POM,fil=4)
  # The fixed jaw, top lip and rear keeper have the same stand-off.
  front_face=-23.449+pad_relief
  rear_face=-206.551-pad_relief
  lip_z=124+pad_relief
  # Positive front capture. Neither the strap nor the spring carries upward impact.
  front=block(front_face,-8.449,39,69,deck_z,lip_z+4).fuse(block(-42,-20,39,69,lip_z,lip_z+4))
  port=block(-26,-7,45,63,66,111)
  port=port.fillet(6,[e for e in port.Edges() if abs(e.Length()-19)<.001])
  component('Battery front hook',mount(front.cut(port),[(-16,s*q) for q in (47,61)]))
  guide=block(-192,-31,85,99,deck_z,62)
  guide=windowed(guide,[(-141,53.3,60,10),(-72,53.3,32,10)])
  component('Battery side guide',mount(guide,[(x,92*s) for x in (-183,-98,-46)]),POM,black)
  # Captive 8 mm shoulder, two detent bores. The keeper must lift before turning.
  x=shoe_x;y=s*shoe_y
  holes=[(x+13.5*math.sin(math.radians(t)),y-s*13.5*math.cos(math.radians(t))) for t in (0,-open_deg)]
  base=block(-238,-193,85,121,deck_z,70)
  base=mount(base,[(-231,104*s),(-200,105*s)])
  base=cut_holes(base,[post(q,r,63,3.2,9) for q,r in holes]+[post(x,y,56,3.,16)])
  component('Keeper index block',base,AL)
  shaft=post(x,y,58,3.,12).fuse(post(x,y,70,4.,32),post(x,y,102,9,4))
  shaft=shaft.cut(cq.Workplane('XY',origin=(x,y,103)).polygon(6,5.77).extrude(5).val())
  component('Keeper shoulder screw',shaft,ST,dark,'Custom M6 threaded end, 8 mm shoulder. Tap block, seat shoulder and retain thread.')
  # Quartered profile leaves access between the hinge and hand pad.
  k=len(items)
  # The positive Y end of the case has a step at 62.36. Keep pad edges
  # inside the flat shell on both sides. Pivots and locating lugs stay put.
  beam=post(x,y,70,10,11).fuse(block(-221,rear_face,46,103,70,81),
       block(-221,rear_face,43,61,75,lip_z+4),block(-218,-184,43,61,lip_z,lip_z+4),
       post(x,s*89.5,64.5,3.,6.5))
  beam=beam.cut(post(x,y,69,4.125,15))
  component('Battery swing keeper '+side,beam,AL,gold)
  groups.append(dict(name='Keeper '+side,ids=ids(k),axis='z',pivot=[x,y,70],
     frames=cycle([[2.2,0,0,0,0],[2.45,0,0,lift_mm,0],[3.25,0,0,lift_mm,-s*open_deg],[3.5,0,0,0,-s*open_deg]])))
  k=len(items)
  helix=cq.Wire.makeHelix(19.8/7,19.8,6)
  spring=cq.Workplane('XZ').center(6,0).circle(.6).sweep(helix,isFrenet=True).val()
  component('Keeper return spring '+side,spring.translate((x,y,81.6)),ST,orange,
             '1.2 mm wire, 12 mm mean diameter, 7 turns. 21 mm installed, 14 mm at full lift. Verify rate and end seats.')
  groups.append(dict(name='Spring '+side,ids=ids(k),pivot=[x,y,102],
    frames=[[0,0,0,0,0]],scaleZ=cycle([[2.2,1],[2.45,14/21],[3.25,14/21],[3.5,1]])))
 for x,y in bay_bolts:
  screw((x,y,pan_bottom-(skin if abs(y)==92 else 0)),'z',-1,12.7,n='Battery bay mount',through=False)
 # Lift electrical datums to the actual bottom contact of the imported skin.
 purch('PDH • REV-11-1850 enclosure, board and display','PDH',(0,-212,deck_z+.26991),dark,r=(90,0,90),kg=.58)
 purch('roboRIO • NI 2.0','am-3000a',(0,210,deck_z+10.16792),black,kg=.39)
 purch('Radio • VH-109 V2','2212',(213.9,-60,deck_z+.0007),blue,kg=.20)
 purch('Main breaker • Eaton Bussmann 120 A','am-0282',(-287,-124,deck_z+4.826),gray,r=(90,0,0),kg=.25)
 purch('CAN bridge • CTRE CANivore','CANivore',(230.92312,68,deck_z-4.39797),black,r=(0,0,-90),kg=.055)
 purch('Chassis IMU','Pigeon',(17,0,deck_z+5.98573),black,kg=.033)
 # Two separate 1.25 x 0.75 x 1/16 angle stringers, open side out.
 # Their end washers bear under the angle. No return is formed in the sheet.
 for s in (-1,1):
  toe,edge=66.675,98.425
  section=[(toe,pan_bottom-19.05),(toe+skin,pan_bottom-19.05),
           (toe+skin,pan_bottom-skin),(edge,pan_bottom-skin),(edge,pan_bottom),(toe,pan_bottom)]
  wire=cq.Wire.makePolygon([cq.Vector(-352,s*y,z) for y,z in section],close=True)
  angle=cq.Solid.extrudeLinear(wire,[],(704,0,0))
  stations=[(v,s*76.2) for v in (-342.9,342.9)]
  stations.extend((x,y) for x,y in bay_bolts+doubler_bolts if toe<s*y<edge)
  angle=cut_holes(angle,[post(x,y,pan_bottom-skin-1,2.55,5) for x,y in stations])
  component('Battery support angle',angle,AL,gray,'Separate 6061 angle, 31.75 × 19.05 × 1.5875 mm, 704 mm cut. Seven Ø5.10 bores. Allow for extrusion fillets.')
 for x,y in doubler_bolts:
  screw((x,y,pan_bottom-skin),'z',-1,12.7,n='Stringer clamp',through=False)
  purch('Stringer washer','0197',(x,y,deck_z+.4),steel,ydir('z',1))
  purch('Stringer lock nut','0326',(x,y,deck_z+.8+2.3749),steel,ydir('z',1),kg=.00136)
 # Custom die cuts from 3M SJ5916. Append after chassis hardware so all
 # previous occurrence IDs, including both keeper pivots, remain stable.
 for side,s in [('left',1),('right',-1)]:
  def pad(label,x,X,y,Y,z,Z,axis):
   part=block(x,X,y,Y,z,Z)
   part=part.fillet(1.5,[e for e in part.Edges() if abs(e.Length()-pad_t)<.001])
   cut=(Y-y,(Z-z if axis=='x' else X-x))
   notes='3M SJ5916 black PU foam. %g × %g × 1.59 mm, R1.5 corners. Bond to aluminum only. See battery-pads.md.'%cut
   rec=component('Battery pad '+label,part,'PU foam',black,notes)
   rec[9]=part.Volume()*.64e-6
  pad('front lower',front_face-pad_t,front_face,41,61,50,64,'x')
  pad('front upper',front_face-pad_t,front_face,41,61,112,122,'x')
  pad('front lip',-41,-25,41,61,lip_z-pad_t,lip_z,'z')
  k=len(items)
  pad('rear upright',rear_face,rear_face+pad_t,44,60,78,120,'x')
  pad('rear lip',-205,-185,44,60,lip_z-pad_t,lip_z,'z')
  keeper=next(g for g in groups if g['name']=='Keeper '+side)
  keeper['ids'].extend(ids(k))
 origin=[-45,0,336]
 groups.append(dict(name='Pitch service pin',ids=[],pin=dict(axis='y',center=origin,segments=[
    [-234.3375,-159,4.7625],[-246.5875,-234.3375,6],[-254.5875,-246.5875,8],[-265.5875,-254.5875,14]]),
    axis='y',pivot=origin,show=[1.2,10.8],frames=cycle([[1.2,0,-380,0,0],[1.6,0,-94,0,0],[2.,0,-8.75,0,0],[2.2,0,0,0,1800]])))
 Path('service.json').write_text(json.dumps(service,indent=1)+'\n')
