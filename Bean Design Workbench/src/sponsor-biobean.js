// BioBean v6.7, mm. +X forward, +Y left, +Z up. Follow each Barn truck.
// Five flat lands on the removable 6061 face. Bond 0.22 in polycarbonate
// backing rails to the face and to the 1/16 in black sheet. Control both
// bond lines to 0.25 mm. The five existing cassette screws remain inboard.
// Remove the cassette as a unit. Leave the service pin slot above Z=312.
;(()=>{
  globalThis.BeanBioPanels=[-1,1].map(side=>{
    const seat=355,core=.22*25.4,bond=.25,skin=25.4/16,inner=seat+core+2*bond
    const hardware=[]
    for(const [x,z,w,h] of [[-129,280,20,46],[-70,270,32,24],[0,270,32,24],[70,270,32,24],[129,280,20,46]]){
      let y=seat
      for(const t of [bond,core,bond]){
        hardware.push({c:[x,side*(y+t/2),z],size:[w,t,h],pad:true,material:t===bond?'Bond film':'Polycarbonate'})
        y+=t
      }
    }
    return {
      side,link:side>0?'TruckL':'TruckR',mountId:side>0?'7615':'7248',
      from:side*inner+(side<0?-skin:0),to:side*inner+(side>0?skin:0),
      outline:[[-164,198],[164,198],[174,208],[174,302],[164,312],[-164,312],[-174,302],[-174,208]],
      art:[-162,206,324,98],hardware
    }
  })
})()
