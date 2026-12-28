// BioBean v6.7, mm. +X forward, +Y left, +Z up. Each guard travels
// with its Barn cassette. The two sides have different clearance ports.
// Retain the existing five inboard screws. Service as one removable unit.
;(()=>{
  globalThis.BeanBioPanels=[-1,1].map(side=>{
    const hardware=[]
    const seat=355,core=.22*25.4,bond=.25,skin=25.4/16,al=25.4/16
    const flange=seat+core+2*bond,inner=flange+al+core+2*bond
    const film='Bond film',pc='Polycarbonate',metal='Aluminum'
    function add(label,material,x,z,w,h,y,t){
      hardware.push({label,material,pad:true,c:[x,side*(y+t/2),z],size:[w,t,h]})
    }
    // Nine seating pads on the actual flat lands of the 6061 shield.
    // Each sandwich rib has a bare aluminum rear flange and PC core.
    // Interrupt the middle rib around the pitch motor or service tool.
    const ribs=[
      [-309,272,262,[[-131,22],[-70,32],[0,32],[70,32],[131,22]]],
      [-301,-93,390,[[-134,20]]],
      [43,259,390,[[71,20]]],
      [-255,211,452,[[-113,22],[5,22]]]
    ]
    for(const [left,right,z,seats] of ribs){
      const x=(left+right)/2,w=right-left,h=18
      for(const [u,width] of seats){
        add('Land bond',film,u,z,width,h,seat,bond)
        add('Land',pc,u,z,width,h,seat+bond,core)
        add('Flange bond',film,u,z,width,h,flange-bond,bond)
      }
      add('Rail backing',metal,x,z,w,h,flange,al)
      add('Core bond',film,x,z,w,h,flange+al,bond)
      add('Rail core',pc,x,z,w,h,flange+al+bond,core)
      add('Skin bond',film,x,z,w,h,inner-bond,bond)
    }
    // Each continuous end strap laps the backs of three ribs.
    for(const x of [-227,187]){
      add('Upright',metal,x,357,16,208,flange-bond-al,al)
      for(const z of [262,390,452])add('Upright bond',film,x,z,16,18,flange-bond,bond)
    }
    return {
      side,printPlan:'bio',link:side>0?'TruckL':'TruckR',mountId:side>0?'7615':'7248',
      from:side*inner+(side<0?-skin:0),to:side*inner+(side>0?skin:0),
      outline:[[-330,229],[-304,198],[268,198],[290,220],[290,365],[254,445],[209,488],[117,524],[-181,524],[-291,447],[-330,362]],
      holes:side>0?[[-24,372,49]]:[[-45,336,32]],
      art:[-303,211,574,83],art2:[-281,306,193,134],
      art3:[36,306,207,134],art4:[-180,449,297,62],hardware
    }
  })
})()
