"""Apply after motion.py to the previous 27citrus solver. No changes to the timing gate."""

from pathlib import Path
import sys, gzip, base64, re


def score_clearance(s):
    def sub(a, b):
        nonlocal s
        assert s.count(a) == 1, a
        s = s.replace(a, b)

    # Slow the last part of L2 descent to keep the arm chain off the transfer wheels.
    sub(
        'i.f = this.servo(i,"f",0,1.15,A)',
        'i.f = this.servo(i,"f",0,B&&i.f<.18?.85:1.15,A)',
    )
    # The upper hook sweeps past the front roller on a loaded traversal.
    # Use the same 16:1 X44 and explicit tray angle as pickup, with gentler
    # velocity control for a partial turn while the chassis is suspended.
    sub(
        "const demand=(goal-(chained?.72*rpmOut+.28*m.v:m.v))*J*85+load",
        """const gain=id==='tray'&&f.mode==='summit'?32:85
   const demand=(goal-(chained?.72*rpmOut+.28*m.v:m.v))*J*gain+load""",
    )
    sub("deploy:k.deploy||0,lift:", "tray:k.tray||0,deploy:k.deploy||0,lift:")
    sub(
        """   const desired=f.latch>0&&!(f.latch===3&&k.segment==='Stow'&&H.a>-.58)?.31:0
   const start=k.deploy||0
   const motor=axis21(f,'pedestal',clamp((desired-start)*1.631*30,-2.6,2.6),-1.75*sin(.309+1.631*start)-elastic27(-.309-1.631*start).torque,25,.132,40,dt,'60')
   k.deploy=clamp(motor.x/1.631,0,.31)""",
        """   const desired=f.latch>0&&!(f.latch===3&&k.segment==='Stow'&&H.a>-.84)?.92:0
   const start=k.tray||0,error=desired-start
   const rate=Math.sign(error)*Math.min(10,Math.sqrt(56*Math.abs(error)),10*Math.abs(error))
   const motor=axis21(f,'tray',rate,-.39*Math.sin(start),16,.132,32,dt,'44',start)
   k.tray=motor.x
   k.deploy=clamp(k.tray/2.43,0,1)""",
    )
    sub(
        "&&k.deploy<.005)finish()",
        "&&abs(k.tray)<.004&&abs(f.drives21.tray.v)<.12)finish()",
    )
    # Use the installed web and flange for self contact. For distant game-piece
    # queries, use the common web section and sheet blank to keep the order in
    # which Rapier processes unrelated contacts stable. Load the full solids
    # before any potential contact with a detail, including at startup.
    sub(
        "   const {v,tri,ext,center}=data,q=We(...rot)",
        """   let {v,tri,ext,center}=data
   let finish
   if(id==='V21-RETURN'){
     finish={ext,center}
     const lo=Math.fround(-.062*hI),hi=Math.fround(.063*hI)
     ext=[(hi-lo)/2,Math.fround(.771*hI),Math.fround(.825*hI)]
     center=[(hi+lo)/2,0,0]
     finish.baseX=center[0]
   }
   if(id==='V21-BRIDGE1'){
     // Partition at the root of the integral weld land in local X.
     const [base,faces]=cad.webSection
     finish={mesh:Pg.ColliderDesc.trimesh(v,tri).shape,ext,center}
     v=Float32Array.from(base,x=>x*.0000254)
     tri=Uint32Array.from(faces)
     const left=Math.fround(-9.512*hI),right=center[0]+ext[0]
     ext=[(right-left)/2,ext[1],ext[2]]
     center=[(right+left)/2,center[1],center[2]]
   }
   const q=We(...rot)""",
    )
    sub(
        "links[j].boxes.push({id,name,j,desc,c,on:false,",
        "links[j].boxes.push({id,name,j,desc,c,finish,on:false,",
    )
    sub(
        "      const near=!!at&&x*x+y*y+z*z<range*range",
        """      let refine=false
      if(at&&box.finish){
        const {ext,center:mid,mesh}=box.finish
        // Broad-phase sphere first, then the actual compound ring.
        const guard=6*hI+(horizon-.19)
        const sep=(x0,y0,z0,x1,y1,z1)=>{
          const delta=(a,b,t)=>Math.max(a,Math.min(t,b))-t
          const dx=delta(x0*hI,x1*hI,local.x),dy=delta(y0*hI,y1*hI,local.y),dz=delta(z0*hI,z1*hI,local.z)
          const dist=Math.hypot(dx,dy,dz)
          if(dist>guard||!dist||f.gemBody)return dist-guard
          // The simulated ring is 36 spheres. Take the closest over all
          // centers in the carriage frame, allowing both spin and translation.
          const w=piece.angvel(),step=f.world.timestep
          const motion=step*(Math.hypot(velocity.x,velocity.y,velocity.z)+4.5*hI*Math.hypot(w.x,w.y,w.z))
          let best=Infinity
          for(let i=0;i<piece.numColliders();i++){
            const c=piece.collider(i),p=new Gg.Vector3().copy(c.translation()).applyMatrix4(inv)
            const gap=Math.hypot(delta(x0*hI,x1*hI,p.x),delta(y0*hI,y1*hI,p.y),delta(z0*hI,z1*hI,p.z))
            best=Math.min(best,gap-c.radius())
          }
          return best-motion-.5*hI
        }
        const reserve=mesh?sep(-9.712,7.1975,14.96,-9.512,7.3225,16.54)
          :sep(-9.711,5.655,14.864,-9.460,7.198,16.316)
        const cap=mesh?Infinity:Math.hypot(x,y,Math.max(z,box.pt.z+mid[2]+ext[2]-local.z))-guard
        if(!mesh)f.peak21.capGap=Math.min(f.peak21.capGap??Infinity,cap/hI)
        f.peak21.jointGap=Math.min(f.peak21.jointGap??Infinity,reserve/hI)
        if(f.gemBody||Math.min(reserve,cap)<=0){
          const {desc}=box
          if(mesh){
            desc.shape=mesh
            if(box.on)box.c.setShape(mesh)
            box.pt.x=mid[0];box.ex=ext[0]
          }else{
            box.pt.x+=mid[0]-box.finish.baseX
            box.pt.y+=mid[1];box.pt.z+=mid[2]
            box.ex=ext[0];desc.shape.halfExtents.x=ext[0]
            box.ey=ext[1];box.ez=ext[2]
            desc.shape.halfExtents.y=ext[1];desc.shape.halfExtents.z=ext[2]
            desc.setTranslation(box.pt.x,box.pt.y,box.pt.z)
            if(box.on){
              box.c.setHalfExtents(desc.shape.halfExtents)
              box.c.setTranslationWrtParent(box.pt)
            }
          }
          box.finish=null
          refine=true
        }
      }
      const near=!!at&&(refine||x*x+y*y+z*z<range*range)""",
    )
    # Rectangular bins overstate the diagonal plate corners and round motor.
    # Only discard a box collision if both actual solids have disjoint support.
    sub(
        "   if(reeveMap23[id]){",
        """   if(link.key==='Tray'||link.key==='Carriage')p.vertices=d.mesh[k][0]
   if(reeveMap23[id]){""",
    )
    sub(
        " function visit(a,b,out){",
        """ // One additional separating axis, perpendicular to the carriage rails.
 // Supports include translation and rotation at this sweep sample. Keep
 // 0.010 in reserve for tessellation and coordinate quantization.
 function acrossRails(p){
   const axis=d.links.Carriage.axis,e=p.mat.elements,xyz=p.vertices
   const dot=i=>axis[0]*e[i+2]-axis[2]*e[i]
   const u=dot(0),v=dot(4),w=dot(8),offset=dot(12)
   let lo=Infinity,hi=-Infinity
   for(let i=0;i<xyz.length;i+=3){
     const h=xyz[i]*u+xyz[i+1]*v+xyz[i+2]*w
     lo=min(lo,h);hi=max(hi,h)
   }
   return [lo*.001+offset,hi*.001+offset]
 }
 function visit(a,b,out){""",
    )
    sub(
        "   let penetration=depth(a,b)",
        """   let penetration=depth(a,b)
   if(penetration>.002&&a.vertices&&b.vertices){
     const [lo,hi]=acrossRails(a),[otherLo,otherHi]=acrossRails(b)
     if(hi+.010<otherLo||otherHi+.010<lo)return
   }""",
    )
    return s


def follow_through(s):
    # Continue driving into the piece once it clears the kicker. Brake before
    # the center reaches the gripper. Only issue chassis and shaft setpoints.
    old = "I.requestX=C.xIn< -27.5?-.5*ci(I.a):0,I.requestY=C.xIn< -27.5?-.5*vC(I.a):0"
    assert s.count(old) == 1 and s.count("goal*85/115") == 2
    s = s.replace(
        "    if(C.approachSpeed==null){",
        """    // Coast over the kicker, then follow through
    // at 1 m/s inside the rear roller. Release drive 12.65 in before grip.
    const forward=C.xIn> -17&&C.xIn< -6?-1:0
    if(C.approachSpeed==null){""",
    )
    s = s.replace(old, "I.requestX=forward*ci(I.a),I.requestY=forward*vC(I.a)")
    shaft = " const load=f.drag21"
    assert s.count(shaft) == 1
    return s.replace("goal*85/115", "transfer").replace(
        shaft,
        """ // Reduce transfer speed before jaw entry to limit impact and rebound.
 const transfer=reverse?-52*85/115:!run?0:r.xIn< -5?105:50
 const load=f.drag21""",
    )


def adapt(s):
    s = s.replace(
        "if(this.backUntil>this.time){I.requestX=",
        """// Select a closing speed once, before the strafe reduces the observed error.
    // One foam radius of lateral error is the straight approach band.
    // Reserve alignment time for off-axis pickups.
    if(C.approachSpeed==null){
      const crossTrack=Math.abs(C.yIn)
      const resting=C.hitGround&&C.zIn<=1.1&&crossTrack<1
      C.approachSpeed=resting?1.9:crossTrack<1?2.1:1.8
    }
    if(this.backUntil>this.time){I.requestX=""",
    ).replace("a > 1.2 ? 3.7 : 1.45", "a > 1.2 ? 3.7 : C.approachSpeed")
    assert s.count("C.approachSpeed") == 3
    return s


def patch(s):
    s = s.replace(
        "this.world.timestep = yM, this.world.numSolverIterations = 5",
        'this.world.timestep = this.mode==="intake"?1/360:yM, this.world.numSolverIterations = this.mode==="intake"?12:5',
    )
    line = next(
        l for l in s.splitlines() if "for (let B = 0; B < Se; B++) this.fraction=" in l
    )
    s = s.replace(
        line,
        '      const substeps=this.mode==="intake"?6:Se, stepTime=1/(60*substeps)\n'
        + line.replace("Se;", "substeps;")
        .replace("/Se,", "/substeps,")
        .replace("yM", "stepTime"),
    )
    s = re.sub(r"(?<=\*)2\.29(?!\d)|2\.29(?=\*(?:f.pose.deploy|blend))", "2.43", s)
    s = s.replace(
        "projectContacts(){",
        """projectContacts(){
 // Do not project the ring out of the top rollers independently of the floor and kicker.
 // Solve all pickup contacts together in Rapier.
 if(this.mode==="intake")return""",
    )
    # Ramp the shaft down after the initial bite. Keep the existing motor model.
    s = s.replace("run?155:0", "run?(r.xIn< -24?130:115):0").replace(
        "goal*(r.xIn>-9?85:85)/155", "goal*85/115"
    )
    s = s.replace("offset>6.5?13:offset>6?12.2:", "offset>6?12.2:")
    s = s.replace(
        "load.intake||0,4,.0034,40,dt)", "load.intake||0,32/12,.0034,40,dt,'60')"
    )
    s = s.replace("3.7 : 3.25", "3.7 : 1.45").replace(
        "C.xIn< -18?-2.7", "C.xIn< -27.5?-.5"
    )
    a = s.index("  const rate=1.631", s.index("function drive21"))
    b = s.index(" if(f.mode==='gem')", a)
    s = (
        s[:a]
        + """  // One geared pivot. Use the original drive's estimated inertia, current cap and velocity limit.
  const travel=2.43,prev=b.tray??b.deploy*travel
  const target=p.deploy>b.deploy?travel:p.deploy<b.deploy?0:p.deploy*travel, error=target-prev,rate=Math.sign(error)*Math.min(10,Math.sqrt(56*Math.abs(error)),18*Math.abs(error))
  p.tray=track('tray','tray',prev+rate*dt,16,.132,-.39*Math.sin(prev),32,12,'44',prev)
  p.deploy=pC(p.tray/travel,0,1)
  f.actuator.deploy=p.deploy
 }
"""
        + s[b:]
    )
    a = s.index(" if(ramp&&this.speed!==0){")
    b = s.index(" if(deck&&this.speed", a)
    s = (
        s[:a]
        + """ // Shaft torque follows contact shear. No extra lift or forward drive at the rollers.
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
"""
        + s[b:]
    )
    s = s.replace("if((ramp||deck||row>=0)&&n>-32&&n<1){", "if(deck&&n>-32&&n<1){")
    # Huskie Robotics 3061 incline tests, 2024-01-16. Coulomb approximation.
    # Restrict this pair to the four PC rollers. The green handoff retains its own friction.
    marker = "if(!c)c=links[j].boxes.at(-1).desc;"
    s = s.replace(
        marker,
        marker
        + """
   if(/^DR-(KICK|MID|UPPER|SKIN)-/.test(id)){
    c.setFriction(Math.tan(50.5*Math.PI/180))
    c.setFrictionCombineRule(Pg.CoefficientCombineRule.Max)
   }""",
    )
    ground = "this.groundCol=bo(this.world, 0, 0, -0.06, 12, 12, 0.12, rB(0), true, 0.11, 0.62),"
    s = s.replace(
        ground,
        ground
        + """ this.mode==='intake'&&(this.groundCol.setFriction(Math.tan(13.9*Math.PI/180)),this.groundCol.setFrictionCombineRule(Pg.CoefficientCombineRule.Min)),""",
    )
    # Drive on the long approach during deployment. Start folding when
    # the ring has reached the lower roller pair, before losing traction.
    s = s.replace(
        "i.deploy>.949 && (this.time<.75",
        "(i.deploy>.55||C.xIn< -52) && (this.time<.75",
    ).replace("B = C.xIn < -2 ? 1 : 0", "B = C.xIn < -25 ? 1 : 0")
    assert "Math.tan(13.9" in s and "Math.tan(50.5" in s and "B = C.xIn < -25" in s
    assert (
        "i.deploy>.55||C.xIn< -52" in s
        and "r.xIn< -24?130:115" in s
        and "offset>6?12.2:" in s
    )
    return (
        score_clearance(follow_through(adapt(s)))
        .replace("3474 parts", "3467 parts")
        .replace("3841 parts", "3467 parts")
    )


if __name__ == "__main__":
    f = Path(sys.argv[1]) / "src/crystal/Onyx-27.html"
    page = f.read_text(encoding="utf8")
    tag = 'id="asset-play">'
    i = page.index(tag) + len(tag)
    j = page.index("<", i)
    s = patch(gzip.decompress(base64.b64decode(page[i:j])).decode())
    f.write_text(
        page[:i]
        + base64.b64encode(gzip.compress(s.encode(), mtime=0)).decode()
        + page[j:],
        encoding="utf8",
        newline="\n",
    )
