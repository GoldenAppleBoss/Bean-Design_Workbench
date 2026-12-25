import assert from 'node:assert/strict'
import {Match,lineup,games,library} from './engine.mjs'
import {inputs} from './input.mjs'
let count=0
for(const key in games){
 for(let j=0;j<5;j++){
  let slots=lineup(key),available=Object.values(library).filter(m=>m.game===key)
  if(j>0)slots=slots.map((b,i)=>({id:available[(6*j+i)%available.length].id,level:(j+i)%4}))
  let m=new Match(key,slots,1833+j)
  assert.equal(m.bots.length,6)
  if(key==='rebuilt')assert.equal(m.pieces.length,408)
  while(!m.done){
   m.step()
   if(m.ticks%60===0){
    for(let b of m.bots){
     assert(Number.isFinite(b.a+b.vx+b.vy+b.x+b.y))
     assert(Math.abs(b.x)<=m.g.x&&Math.abs(b.y)<=m.g.y)
     assert(b.load>=0&&b.load<=b.m.cap)
    }
    if(key==='heist'){
     for(const team of [0,1])for(const kind of ['bubble','panel']){
      let count=m.stockpile[team][kind]+m.pieces.filter(p=>p.team===team&&p.type===kind).length+
       m.bots.reduce((n,b)=>n+(b.type===kind&&team===b.team?b.load:0),0)+
       m.flights.filter(f=>f.b.team===team&&f.type===kind&&(f.type!=='panel'||f.captured)).length
      assert.equal(count,kind==='panel'?12:30,kind+' inventory must be conserved')
     }
    }
    for(let b of m.bots)if(['bubble','fuel','algae'].includes(b.type))assert.equal(b.load,b.cargo.length)
    assert(m.t<m.g.time+3)
    assert(m.goals.every(g=>!g.own||Math.abs(g.own)<=4))
   }
  }
  count++
  assert(m.total(0)>0&&m.total(1)>0)
  assert.equal(m.points[0]+m.points[1],m.bots.reduce((n,b)=>n+b.earned,0))
  if(!j){
   let repeat=new Match(key)
   while(!repeat.done)repeat.step()
   assert.deepEqual(repeat.points,m.points)
   assert.deepEqual(repeat.events,m.events)
   repeat.dispose();console.log(key,m.total(0),m.total(1),'autos',m.auto,'end',m.bots.map(b=>b.end))
  }
  m.dispose()
 }
 const pad=(...buttons)=>inputs(key,new Set(),{buttons:Array.from({length:17},(_,i)=>({value:buttons.includes(i)?1:0})),axes:[.85,-1,-.9,0]})
 assert(pad(6).intake&&!pad(6).score)
 assert(pad(7).score&&!pad(7).intake)
 assert(pad(key==='reef'?10:3).climb)
 assert(pad(8).pause&&pad(9).reset&&pad(12).full)
 assert(pad().turn>0&&pad().x>0&&pad().y>0)
 if(key==='reef'){assert.equal(pad(3).set,4);assert.equal(pad(5).pole,1)}
 else assert(pad(4).eject&&pad(5).special&&pad(1).hood)
 for(let i=0;i<6;i++){
  const m=new Match(key),b=m.bots[i]
  m.ticks=m.g.auto*60
  let u={score:true}
  if(key==='rebuilt'){b.x=b.s*5.3;b.y=1.66;b.body.setTranslation({x:b.x,y:b.y,z:.134},true)}
  for(let j=0;j<360;j++)m.step(i,u)
  assert(b.tries>0,key+' slot '+i+' could not score')
  m.step(-1);assert(!b.live);m.dispose()
 }
}
console.log('Passed',count,'AI runs,',Object.keys(games).length,'deterministic repeats,',6*Object.keys(games).length,'live takeovers and simulated controller presets.')
