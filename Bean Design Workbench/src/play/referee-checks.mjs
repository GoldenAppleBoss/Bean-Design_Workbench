import assert from 'node:assert/strict'
import {Match} from './engine.mjs'
import {officiate,penalty,review,tariffs} from './referee.mjs'
for(const key of ['heist','reef','rebuilt']){
 const m=new Match(key),b=m.bots[0],v=m.bots[3]
 for(const q of m.pieces)m.physics.remove(q)
 m.pieces=[]
 for(const w of m.bots)if(w!==b&&w!==v)w.body.setEnabled(false)
 m.bots=[b,v]
 m.ticks=2400;m.t=37
 for(const w of m.bots){
  const y=key==='rebuilt'?1.8:0
  const x=m.g.x-v.hx-.003-(w===b?b.hx+v.hx+.005:0)
  Object.assign(w,{x,y,a:0,vx:0,vy:0,omega:0,requestX:w===b?3:0})
  w.body.setTranslation({x,y,z:.134},true)
  w.body.setRotation({x:0,y:0,z:0,w:1},true)
 }
 for(let i=0;i<380;i++){
  m.ticks++;m.t+=1/60;m.physics.tick(false)
  if(i===26)assert(b.pinClock>0,key+' solver pin '+JSON.stringify([b.barriers,v.barriers,b.x,v.x]))
  if(b.pinClock===3)assert.equal(m.penalties.length,0)
  if(b.pinClock===181/60)assert.equal(m.penalties.length,1)
 }
 const [minor,major]=tariffs[key]
 assert.equal(m.foulPoints[1],key==='heist'?major:minor+major,key+' pin '+JSON.stringify(m.penalties))
 assert.equal(m.total(1),m.foulPoints[1])
 assert(b.pushLimited)
 const total=m.total(1)
 review(m,1);assert.equal(m.total(1),total-(key==='heist'?major:minor))
 review(m,1);assert.equal(m.total(1),total)
 b.x-=3
 for(let i=0;i<183;i++)officiate(m,[])
 assert.equal(m.ref.pins.size,0)
 const before=m.penalties.length
 for(let i=0;i<10;i++)m.physics.tick(true)
 assert.equal(m.penalties.length,before)
 const f=penalty(m,v,'Manual','Manual check',false,null,0,true)
 assert.equal(m.total(0),minor);review(m,f.id);assert.equal(m.total(0),0)
 console.log(key,'pin and release, review, disabled and manual calls')
 m.dispose()
}
for(const key of ['heist','reef','rebuilt']){
 const m=new Match(key),b=m.bots[0],v=m.bots[3],hh=key==='heist',rf=key==='reef'
 const [minor,major]=tariffs[key]
 m.ticks=1800;m.t=m.g.time-18
 Object.assign(v,{x:v.s*(hh?4.14:rf?5.42:7.23),y:0,barriers:[]})
 if(key==='rebuilt')v.hang={up:.11,clamped:true}
 Object.assign(b,{x:v.x+.89,y:0,barriers:[]})
 const pair=[{b,v,nx:-1,ny:0}]
 for(let i=0;i<15;i++)officiate(m,pair)
 assert.equal(m.penalties.length,1,key+' '+JSON.stringify(m.penalties))
 const floor=hh?50:rf?0:30
 assert.equal(m.foulPoints[1],hh?minor:major)
 assert.equal(m.protectedPoints[1],floor)
 if(floor){
  v.end=10;m.points[1]=10;officiate(m,pair)
  assert.equal(m.total(1),floor+m.foulPoints[1])
 }
 review(m,1);assert.equal(m.total(1),m.points[1]);assert.equal(m.protectedPoints[1],0)
 console.log(key,m.penalties[0].rule,'single protection call and no duplicate climb points')
 m.dispose()
}
for(const key of ['heist','reef','rebuilt']){
 const m=new Match(key),b=m.bots[0],v=m.bots[3],n=key==='rebuilt'?2:1
 Object.assign(b,{x:-b.s*2.2,y:0,barriers:[]})
 Object.assign(v,{x:-b.s*1.3,y:0,barriers:[]})
 for(let i=0;i<10;i++)officiate(m,[{b,v,nx:b.s,ny:0}])
 assert.equal(m.penalties.length,n,key+' auto crossing calls')
 assert.equal(m.total(1),tariffs[key][1]*n)
 m.auto[1]=m.total(1);m.ticks=1901
 review(m,1);assert.equal(m.auto[1],m.total(1))
 m.dispose()
}

