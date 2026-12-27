      const region=!!at&&x*x+y*y+z*z<range*range
      if(box.cell){
        if(box.on!==region){
          if(region)box.slot=f.world.createCollider(box.desc,body)
          else{f.world.removeCollider(box.slot,true);box.slot=null}
          box.on=region
        }
        continue
      }
      let near=region
      if(near&&box.detail&&!f.gemBody&&!box.on){
        f.peak21.surfaceChecks=(f.peak21.surfaceChecks||0)+1
        const shape=box.detail,axis=cad.links.Carriage.axis
        shape.tree??=railTree(Gg,cad,shape.k,shape.m)
        const spin=piece.angvel()
        const step=f.world.timestep
        // Include relative lift travel over this step in addition to the ring's sweep.
        const slide=key==='Carriage'||key==='Mast2'||key==='Mast1'||parent?.key==='Mast2'
        const lift=slide?Math.abs((f.pose.sx??cad.home.sx)-(f.prevPose?.sx??cad.home.sx))*Math.hypot(1,.65):0
        const dist=lift+step*(Math.hypot(velocity.x,velocity.y,velocity.z)/hI+4.5*Math.hypot(spin.x,spin.y,spin.z))
        near=false
        for(let i=0;i<piece.numColliders();i++){
          const c=piece.collider(i),p=new Gg.Vector3().copy(c.translation()).applyMatrix4(inv).multiplyScalar(1/hI)
          const pp=[p.x*axis[0]+p.z*axis[2],p.y,p.z*axis[0]-p.x*axis[2]]
          if(nearRail(shape.tree,pp,c.radius()/hI+dist+.24)){near=true;break}
        }
        if(near)f.peak21.detailLoads=(f.peak21.detailLoads||0)+1
      }
