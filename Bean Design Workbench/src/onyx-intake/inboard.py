"""Apply after motion.py to the previous 27citrus solver. No changes to the timing gate."""
from pathlib import Path
import sys,gzip,base64,re
def score_clearance(s):
 def sub(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 # Smaller travel than a pickup. Reduce velocity-loop gain to avoid hunting across the chain backlash.
 sub('const demand=(goal-(chained?.72*rpmOut+.28*m.v:m.v))*J*85+load',"""const gain=id==='tray'&&carriageMode(f)?24:85
   const demand=(goal-(chained?.72*rpmOut+.28*m.v:m.v))*J*gain+load""")
 sub('error=target-prev,rate=Math.sign','error=target-prev,rate=scoring?7*error:Math.sign')
 # Slow the last part of L2 descent to keep the arm chain off the transfer wheels.
 sub('i.f = this.servo(i,"f",0,1.15,A)','i.f = this.servo(i,"f",0,B&&i.f<.18?.85:1.15,A)')
 sub('function drive21(f,dt){','''// The rear drum crosses the carriage path near home. Keep the rollers off
// and use the same motor, gearing, load and sweep checks as pickup.
function carriageMode(f){return ['high','low','slot','gem'].includes(f.mode)}
function drive21(f,dt){''')
 sub(" if(f.mode==='intake'){\n  p.gap=Math.min(p.gap,6.53)", """ const scoring=carriageMode(f)
 if(f.mode==='intake'||scoring){
  if(!scoring)p.gap=Math.min(p.gap,6.53)
  if(scoring&&f.done)f.parkIntake=true""")
 sub('const target=p.deploy>b.deploy?','const target=scoring?(f.parkIntake?0:.12):p.deploy>b.deploy?')
 sub(" if(['high','low','gem','slot'].includes(f.mode)){"," if(scoring){")
 sub(' for(const axis of Object.values(f.drives21))axis.safe=axis.x',''' // Keep simulating after release until the pivot has actually returned.
 if(scoring&&f.done&&(Math.abs(f.pose.tray)>.004||Math.abs(f.drives21.tray.v)>.12)){
  f.done=false
  f.phase='Stowing intake'
 }
 for(const axis of Object.values(f.drives21))axis.safe=axis.x''')
 sub('this.pickupSeconds=this.handoffSeconds=this.groundAt=this.touchAt=null;this.heldFlip=false;', 'this.parkIntake=false;this.pickupSeconds=this.handoffSeconds=this.groundAt=this.touchAt=null;this.heldFlip=false;')
 sub('  controlTick(A) {\n    if(this.grab.active)',"""  controlTick(A) {
    if(this.mode==='gem'&&!this.fieldEnabled22&&this.stage==='approach'&&(this.pose.tray??0)<.075){
      this.phase='Clearing the carriage path'
      return
    }
    if(this.grab.active)""")
 return s

def follow_through(s):
 # Continue driving into the piece once it clears the kicker. Brake before
 # the center reaches the gripper. Only issue chassis and shaft setpoints.
 old="I.requestX=C.xIn< -27.5?-.5*ci(I.a):0,I.requestY=C.xIn< -27.5?-.5*vC(I.a):0"
 assert s.count(old)==1 and s.count("goal*85/115")==2
 s=s.replace('    if(C.approachSpeed==null){',"""    // Coast over the kicker, then follow through
    // at 1 m/s inside the rear roller. Release drive 12.65 in before grip.
    const forward=C.xIn> -17&&C.xIn< -6?-1:0
    if(C.approachSpeed==null){""")
 s=s.replace(old,'I.requestX=forward*ci(I.a),I.requestY=forward*vC(I.a)')
 shaft=" const load=f.drag21"
 assert s.count(shaft)==1
 return s.replace('goal*85/115','transfer').replace(shaft,""" // Reduce transfer speed before jaw entry to limit impact and rebound.
 const transfer=reverse?-52*85/115:!run?0:r.xIn< -5?105:50
 const load=f.drag21""")

def adapt(s):
 s=s.replace('if(this.backUntil>this.time){I.requestX=',"""// Select a closing speed once, before the strafe reduces the observed error.
    // One foam radius of lateral error is the straight approach band.
    // Reserve alignment time for off-axis pickups.
    if(C.approachSpeed==null){
      const crossTrack=Math.abs(C.yIn)
      const resting=C.hitGround&&C.zIn<=1.1&&crossTrack<1
      C.approachSpeed=resting?1.9:crossTrack<1?2.1:1.8
    }
    if(this.backUntil>this.time){I.requestX=""").replace('a > 1.2 ? 3.7 : 1.45','a > 1.2 ? 3.7 : C.approachSpeed')
 assert s.count('C.approachSpeed')==3
 return s

def patch(s):
 s=s.replace('this.world.timestep = yM, this.world.numSolverIterations = 5','this.world.timestep = this.mode==="intake"?1/360:yM, this.world.numSolverIterations = this.mode==="intake"?12:5')
 line=next(l for l in s.splitlines() if 'for (let B = 0; B < Se; B++) this.fraction=' in l)
 s=s.replace(line,'      const substeps=this.mode==="intake"?6:Se, stepTime=1/(60*substeps)\n'+line.replace('Se;', 'substeps;').replace('/Se,','/substeps,').replace('yM','stepTime'))
 s=re.sub(r'(?<=\*)2\.29(?!\d)|2\.29(?=\*(?:f.pose.deploy|blend))','2.43',s)
 s=s.replace('projectContacts(){','''projectContacts(){
 // Do not project the ring out of the top rollers independently of the floor and kicker.
 // Solve all pickup contacts together in Rapier.
 if(this.mode==="intake")return''')
 # Ramp the shaft down after the initial bite. Keep the existing motor model.
 s=s.replace('run?155:0','run?(r.xIn< -24?130:115):0').replace('goal*(r.xIn>-9?85:85)/155','goal*85/115')
 s=s.replace('offset>6.5?13:offset>6?12.2:', 'offset>6?12.2:')
 s=s.replace("load.intake||0,4,.0034,40,dt)","load.intake||0,32/12,.0034,40,dt,'60')")
 s=s.replace('3.7 : 3.25','3.7 : 1.45').replace('C.xIn< -18?-2.7','C.xIn< -27.5?-.5')
 a=s.index('  const rate=1.631',s.index('function drive21'))
 b=s.index(" if(f.mode==='gem')",a)
 s=s[:a]+"""  // One geared pivot. Use the original drive's estimated inertia, current cap and velocity limit.
  const travel=2.43,prev=b.tray??b.deploy*travel
  const target=p.deploy>b.deploy?travel:p.deploy<b.deploy?0:p.deploy*travel, error=target-prev,rate=Math.sign(error)*Math.min(10,Math.sqrt(56*Math.abs(error)),18*Math.abs(error))
  p.tray=track('tray','tray',prev+rate*dt,16,.132,-.39*Math.sin(prev),32,12,'44',prev)
  p.deploy=pC(p.tray/travel,0,1)
  f.actuator.deploy=p.deploy
 }
"""+s[b:]
 a=s.index(' if(ramp&&this.speed!==0){')
 b=s.index(' if(deck&&this.speed',a)
 s=s[:a]+""" // Shaft torque follows contact shear. No extra lift or forward drive at the rollers.
 let intakeTorque=0,indexTorque=0
 for(const col of [...this.internal.carry,...this.internal.rows.flatMap(r=>r.cols)]){
  const upper=this.internal.rows.findIndex(r=>r.cols.includes(col))
  const index=upper<0&&col.halfHeight()<.2
  const ratio=upper===0||upper===2?1:32/18
  this.world.contactPairsWith(col,other=>{
   if(other.parent()?.handle!==this.ringBody.handle)return
   this.world.contactPair(col,other,m=>{
    for(let i=0;i<m.numContacts();i++){
     const torque=Math.hypot(m.contactTangentImpulseX(i),m.contactTangentImpulseY(i))*col.radius()/A
     if(index)indexTorque+=torque
     else intakeTorque+=ratio*torque
    }
   })
  })
 }
 this.drag21.intake=intakeTorque*Math.sign(this.speed)
 this.drag21.index=indexTorque*Math.sign(this.beltSpeed)
"""+s[b:]
 s=s.replace('if((ramp||deck||row>=0)&&n>-32&&n<1){','if(deck&&n>-32&&n<1){')
 # Huskie Robotics 3061 incline tests, 2024-01-16. Coulomb approximation.
 # Restrict this pair to the four PC rollers. The green handoff retains its own friction.
 marker='if(!c)c=links[j].boxes.at(-1).desc;'
 s=s.replace(marker,marker+"""
   if(/^DR-(KICK|MID|UPPER|SKIN)-/.test(id)){
    c.setFriction(Math.tan(50.5*Math.PI/180))
    c.setFrictionCombineRule(Pg.CoefficientCombineRule.Max)
   }""")
 ground='this.groundCol=bo(this.world, 0, 0, -0.06, 12, 12, 0.12, rB(0), true, 0.11, 0.62),'
 s=s.replace(ground,ground+""" this.mode==='intake'&&(this.groundCol.setFriction(Math.tan(13.9*Math.PI/180)),this.groundCol.setFrictionCombineRule(Pg.CoefficientCombineRule.Min)),""")
 # Drive on the long approach during deployment. Start folding when
 # the ring has reached the lower roller pair, before losing traction.
 s=s.replace('i.deploy>.949 && (this.time<.75','(i.deploy>.55||C.xIn< -52) && (this.time<.75').replace('B = C.xIn < -2 ? 1 : 0','B = C.xIn < -25 ? 1 : 0')
 assert 'Math.tan(13.9' in s and 'Math.tan(50.5' in s and 'B = C.xIn < -25' in s
 assert 'i.deploy>.55||C.xIn< -52' in s and 'r.xIn< -24?130:115' in s and 'offset>6?12.2:' in s
 return score_clearance(follow_through(adapt(s))).replace('3474 parts','3467 parts').replace('3841 parts','3467 parts')
if __name__=='__main__':
 f=Path(sys.argv[1])/'src/crystal/Onyx-27.html'
 page=f.read_text(encoding='utf8')
 tag='id="asset-play">';i=page.index(tag)+len(tag);j=page.index('<',i)
 s=patch(gzip.decompress(base64.b64decode(page[i:j])).decode())
 f.write_text(page[:i]+base64.b64encode(gzip.compress(s.encode(),mtime=0)).decode()+page[j:],encoding='utf8',newline='\n')
