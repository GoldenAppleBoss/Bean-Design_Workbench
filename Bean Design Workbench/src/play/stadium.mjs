import * as T from 'three'
import {chassis,colors,pi} from './models.mjs'
// An original, dark event floor with alliance-coloured seating bays and ribbon boards.
function ribbon(sim,side){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=84
 const c=canvas.getContext('2d')
 c.fillStyle='#0c1729';c.fillRect(0,0,2048,84)
 const color=['#ff4059','#419dff']
 for(let i=0;i<2;i++){
  const x=i*1024
  c.fillStyle=color[+(sim.bots[0].s*side*(i?1:-1)>0)]
  c.fillRect(x,78,1024,6)
  for(let j=0;j<12;j++){
   c.beginPath()
   let a=x+j*17+18
   c.moveTo(a,18);c.lineTo(a+9,18);c.lineTo(a-6,63);c.lineTo(a-15,63);c.fill()
  }
  c.fillStyle='#f4faff';c.font='italic 900 45px Arial';c.fillText('BEAN',x+242,57)
  c.fillStyle='#8394a5';c.font='700 29px Arial';c.fillText('1833',x+380,54)
  c.fillStyle='#c2cddd';c.font='700 32px Arial';c.fillText(sim.g.name.toUpperCase(),x+565,55)
  c.fillStyle='#ff8843';c.font='bold 25px Arial';c.fillText('PLAYGROUND',x+818,54)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const panel=new T.Mesh(new T.PlaneGeometry(21.4,.87),new T.MeshBasicMaterial({map}))
 panel.position.set(0,side*7.42,.68)
 panel.rotation.set(pi/2,0,side===1?0:pi,'ZYX')
 return panel
}
export function stadium(scene,m){
 scene.background=new T.Color(0x131e32)
 scene.fog=new T.FogExp2(0x112037,.0103)
 const x=m.g.x,y=m.g.y
 let stands=chassis(put=>{
  put(0,0,-.325,80,80,.15,0x111a26)
  for(let s of [-1,1]){
   let c=colors[+(m.bots[0].s!==s)]
   put(s*(x+.45),0,-.215,.52,2*y+.42,.054,c)
   put(s*(x+.98),0,-.226,.054,2*y+.42,.028,c)
   put(0,s*(y+.64),-.22,2*x+1.44,.026,.02,0x668198)
   put(0,s*7.52,.4,22,.16,1.38,0x101a28)
   for(let j=-9;j<=9;j++){
    put(j*1.12,s*(y+.3),-.224,.94,.093,.025,0x506b86)
    put(j*1.12,s*7.33,1.17,.975,.09,.056,0xa9c3e1)
   }
   for(let i=0;i<8;i++){
    const a=7.83+i*.81,z=1.12+i*.381
    put(0,a*s,z-.5,27,.8,.57,0x202f40)
    put(a*s*1.53,0,z-.5,.83,14,.55,0x202f40)
    for(let j=-23;j<=23;j++){
     if(j%8===0)continue
     let red=j*m.bots[0].s>0
     const tint=(i+j*5)%7===0?(red?0x783137:0x21487a):i%2?0x293951:0x223149
     put(j*.55,a*s,z,.454,.39,.38,tint)
     put(j*.55,(a+.163)*s,z+.238,.461,.083,.271,tint)
    }
   }
   for(let i=-3;i<=3;i++){
    put(i*4.4,14.72*s,4.3,.165,.175,10,0x364964)
    put(i*4.4,14.72*s,4.3,.035,.21,10,0x8eaecc)
   }
  }
 })
 scene.add(stands,ribbon(m,1),ribbon(m,-1))
 const strips=new T.MeshBasicMaterial({color:0xd1e8ff})
 for(let s of [-1,1]){
  const bar=new T.Mesh(new T.BoxGeometry(21.42,.025,.022),strips)
  bar.position.set(0,s*7.406,1.126);scene.add(bar)
 }
}
