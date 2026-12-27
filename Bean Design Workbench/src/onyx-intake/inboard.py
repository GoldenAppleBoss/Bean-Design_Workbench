"""Apply after motion.py to the previous 27citrus solver. No changes to the timing gate."""
from pathlib import Path
import sys,gzip,base64,re
def resting_pickup(s):
 # Sample the initial ring state once, before the first approach command.
 # A stationary ring on carpet needs less closing speed and no settling delay.
 assert s.count('C.approachSpeed=crossTrack')==1
 assert s.count('i.deploy>.949||C.xIn< -52')==1
 return s.replace('C.approachSpeed=crossTrack',"""C.restingStart=C.hitGround&&C.zIn<=1.1&&crossTrack<1
      C.approachSpeed=C.restingStart?1.9:crossTrack""").replace(
     'i.deploy>.949||C.xIn< -52','i.deploy>.949||C.xIn< -52||(C.restingStart&&i.deploy>.60)')

def follow_through(s):
 # Continue driving into the piece once it clears the kicker. Brake before
 # the center reaches the gripper. Only issue chassis and shaft setpoints.
 old="I.requestX=C.xIn< -27.5?-.5*ci(I.a):0,I.requestY=C.xIn< -27.5?-.5*vC(I.a):0"
 assert s.count(old)==1 and s.count("goal*85/115")==2
 s=s.replace('    if(C.approachSpeed==null){',"""    // Match the rolling entry, coast over the kicker, then follow through
    // at 1 m/s inside the rear roller. Release drive 12.65 in before grip.
    const forward=C.xIn< -27.5?-.5:C.xIn> -17&&C.xIn< -6?-1:0
    if(C.approachSpeed==null){""")
 s=s.replace(old,'I.requestX=forward*ci(I.a),I.requestY=forward*vC(I.a)')
 shaft=" const load=f.drag21"
 assert s.count(shaft)==1
 return s.replace('goal*85/115','transfer').replace(shaft,""" // Reduce transfer speed before jaw entry to limit impact and rebound.
 const transfer=reverse?-52*85/115:!run?0:r.xIn< -5?85:60
 const load=f.drag21""")

def adapt(s):
 s=s.replace('if(this.backUntil>this.time){I.requestX=',"""// Select a closing speed once, before the strafe reduces the observed error.
    // One foam radius of lateral error is the straight approach band.
    // Above the lateral speed limit allow extra time to align.
    if(C.approachSpeed==null){
      const crossTrack=Math.abs(C.yIn)
      C.approachSpeed=crossTrack<1?2.1:crossTrack*hI*12.01<1?1.9:1.45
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
 s=s.replace('run?155:0','run?115:0').replace('goal*(r.xIn>-9?85:85)/155','goal*85/115')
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
 s=s.replace('i.deploy>.949 && (this.time<.75','(i.deploy>.949||C.xIn< -52) && (this.time<.75').replace('B = C.xIn < -2 ? 1 : 0','B = C.xIn < -24 ? 1 : 0')
 assert 'Math.tan(13.9' in s and 'Math.tan(50.5' in s and 'B = C.xIn < -24' in s
 return resting_pickup(follow_through(adapt(s))).replace('3474 parts','3467 parts').replace('3841 parts','3467 parts')
if __name__=='__main__':
 f=Path(sys.argv[1])/'src/crystal/Onyx-27.html'
 page=f.read_text(encoding='utf8')
 tag='id="asset-play">';i=page.index(tag)+len(tag);j=page.index('<',i)
 s=patch(gzip.decompress(base64.b64decode(page[i:j])).decode())
 f.write_text(page[:i]+base64.b64encode(gzip.compress(s.encode(),mtime=0)).decode()+page[j:],encoding='utf8',newline='\n')
