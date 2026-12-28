// Summit H. Register coordinates in mm, X toward intake, Y left, Z up.
// Two removable 1/8" black polycarbonate covers. Weld each 1/2" square
// tube to the exposed outside face of the stationary s158 / s183 beam
// with opposed vertical seams, not across the 1.016 mm top/bottom lands.
// Each post terminates in a welded strap carrying two tapped bosses.
;(()=>{
  const guards=match=>[-1,1].map(side=>{
    // A through-port keeps the side-facing X44 transfer motor and its
    // connector accessible rather than placing a sheet through its cap.
    const hardware=[],holes=match?[]:[[-148.336,244.856,41]],skin=3.175,seat=match?307:302
    const block=(x,y,z,...size)=>hardware.push({c:[x,side*y,z],size})
    for(const x of match?[-76,91]:[-282,-76]){
      const start=224.282,end=seat-17.35,mid=(start+end)/2,run=end-start,z0=205.232
      // 0.050" wall. Keep the bore open, including at the beam joint.
      for(const d of [-5.715,5.715]){
        block(x+d,mid,z0,1.27,run,12.7)
        block(x,mid,z0+d,10.16,run,1.27)
      }
      block(x,end+3.175,257,18,6.35,146)
      for(const z of [194,320]){
        const round=(lo,hi,r,bore=0)=>hardware.push({c:[x,side*(lo+hi)/2,z],axis:1,r,len:hi-lo,bore})
        // #10-32 x 1/2" button screw with a wide washer. Nominal thread
        // cylinders. Oversize the PC holes for differential expansion.
        holes.push([x,z,3.25])
        round(end+6.35,seat,7,2.413)
        const head=seat+skin+1.2
        round(seat+skin,head,7,2.6)
        round(head-12.7,head,2.413)
        round(head,head+2.6,4.6)
      }
    }
    const edge=[seat*side,(seat+skin)*side],a=match?-116:-319,b=match?116:45
    const layout=match?{art:[-107,205,214,104]}:{art:[-309,205,115,104],art2:[-102,205,137,104]}
    return {side,outline:[[a,191],[a+13,178],[b-13,178],[b,191],[b,323],[b-13,336],[a+13,336],[a,323]],
      ...layout,from:Math.min(...edge),to:Math.max(...edge),hardware,holes}
  })
  globalThis.BeanLowlinePanels=guards(false)
  // The lightweight match chassis retains an older outboard launcher and
  // a more forward intake pivot. Its short cover fits between those drives.
  globalThis.BeanLowlineMatchPanels=guards(true)
})()
