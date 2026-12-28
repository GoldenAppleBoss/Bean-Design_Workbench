// Summit H. Register coordinates in mm, X toward intake, Y left, Z up.
// Two removable 1/8" black polycarbonate covers. Weld each 1/2" square
// tube to the exposed outside face of the stationary s158 / s183 beam
// with opposed vertical seams, not across the 1.016 mm top/bottom lands.
// Each post terminates in a welded strap carrying two tapped bosses.
;(()=>{
  const guards=match=>[-1,1].map(side=>{
    // A through-port keeps the side-facing X44 transfer motor and its
    // connector accessible rather than placing a sheet through its cap.
    const hardware=[],holes=[match?[-154.94,244.856,46]:[-148.336,244.856,41]],skin=3.175,seat=match?308:311
    const block=(x,y,z,...size)=>hardware.push({c:[x,side*y,z],size})
    // Beam station, strap center and width, boss column, bottom/top screws.
    // A wider forward strap tucks the upper H fastener behind the folding
    // bridge. The rear strap stops short of the left camera body.
    const posts=match?[[-220,-220,18,-220,210,446],[88,88,18,88,191,345]]:
      [[-241,-241,18,-241,194,568],[-86,-92,26,-96,194,568]]
    for(const [root,x,width,boss,low,high] of posts){
      const start=224.282,end=seat-15.76,mid=(start+end)/2,run=end-start,z0=205.232
      const edge=match?9.525:12.7
      // 0.050" wall. Keep the bore open, including at the beam joint.
      for(const d of [-1,1]){
        const off=d*(edge-1.27)/2
        block(root+off,mid,z0,1.27,run,edge)
        block(root,mid,z0+off,edge-2.54,run,1.27)
      }
      const foot=Math.min(low-10,z0-edge/2-.3)
      block(x,end+2.38,(foot+high+10)/2,width,4.76,high+10-foot)
      for(const z of [low,high]){
        const round=(lo,hi,r,bore=0)=>hardware.push({c:[boss,side*(lo+hi)/2,z],axis:1,r,len:hi-lo,bore})
        // #10-32 x 1/2" button screw with a wide washer. Nominal thread
        // cylinders. Oversize the PC holes for differential expansion.
        holes.push([boss,z,3.25])
        round(end+4.76,seat,7,2.413)
        const head=seat+skin+1.2
        round(seat+skin,head,7,2.6)
        round(head-12.7,head,2.413)
        round(head,head+2.6,4.6)
      }
    }
    const edge=[seat*side,(seat+skin)*side]
    const layout=match?{art:[-101,202,245,132],art2:[-236,340,201,94],art3:[-236,296,129,38]}:
      {art:[-309,291,221,265],art2:[-100,203,119,81],art3:[-309,206,114,81],art4:[-81,291,100,42]}
    const outline=match?
      [[-244,201],[-224,181],[135,181],[155,201],[155,335],[136,354],[-30,354],[-30,440],[-47,458],[-224,458],[-244,438]]:
      [[-317,196],[-299,178],[9,178],[27,196],[27,338],[-11,361],[-11,411],[-83,490],[-83,572],[-95,584],[-297,584],[-317,564]]
    return {side,outline,printPlan:match?'legacy':'summit',
      ...layout,from:Math.min(...edge),to:Math.max(...edge),hardware,holes}
  })
  globalThis.BeanLowlinePanels=guards(false)
  // The lightweight match chassis retains an older outboard launcher and
  // a more forward intake pivot. Its stepped cover fits between those drives.
  globalThis.BeanLowlineMatchPanels=guards(true)
})()
