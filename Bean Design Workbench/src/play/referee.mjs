// The field clock runs at 60 Hz. A foul belongs to the offending alliance,
// and its credit belongs to the other alliance, never to the scoring robot.
const {cos,sin,abs,hypot,max,min,PI}=Math
export const tariffs={crystal:[5,15],beforecore:[5,11],heist:[25,50],reef:[2,6],rebuilt:[5,15]}
export const label=(m,major)=>m.key==='heist'?major?'Technical foul':'Foul':major?'Major':'Minor'
export function officials(m){
 m.penalties=[];m.foulPoints=[0,0];m.protectedPoints=[0,0]
 m.ref={pairs:new Map(),pins:new Map(),blocked:new Set(),count:0}
}
export function tally(m){
 m.foulPoints=[0,0];m.protectedPoints=[0,0]
 for(const b of m.bots){b.infractions=0;b.protectedEnd=0}
 for(const f of m.penalties){
  if(f.void)continue
  m.foulPoints[f.credit]+=f.points
  const b=m.bots.find(w=>w.i===f.i)
  if(b)b.infractions++
  if(f.endFloor){
   const recipient=m.bots.find(w=>w.i===f.victim)
   if(recipient)recipient.protectedEnd=max(recipient.protectedEnd,f.endFloor)
  }
 }
 for(const b of m.bots)m.protectedPoints[b.team]+=max(0,b.protectedEnd-b.end)
}
export function penalty(m,b,rule,reason,major=false,victim=null,endFloor=0,manual=false){
 const f={id:m.penalties.length+1,i:b.i,team:b.team,credit:1-b.team,rule,reason,major,points:tariffs[m.key][+major],time:m.t,
  auto:m.ticks<=m.g.auto*60&&!m.done,victim:victim?.i,endFloor,manual,void:false}
 m.penalties.push(f);tally(m)
 m.log(b,rule+' · '+reason+' · '+(f.credit?'Blue':'Red')+' +'+f.points)
 return f
}
export function review(m,id){
 const f=m.penalties.find(q=>q.id===id)
 if(!f)return
 f.void=!f.void;tally(m)
 if(f.auto&&m.ticks>=(m.g.auto+3)*60)m.auto[f.credit]+=f.points*(f.void?-1:1)
 m.log(m.bots.find(w=>w.i===f.i),f.rule+(f.void?' overturned':' reinstated'))
}
const reach=(b,a)=>abs(cos(b.a-a))*b.hx+abs(sin(b.a-a))*b.hy
// Separating axes for the bumper rectangle against protected tape polygons.
const project=(b,x,y,a)=>x*cos(a)+y*sin(a)
function rect(b,x,y,hx,hy){
 x=b.x-x;y=b.y-y
 return [0,PI/2,b.a,b.a+PI/2].every(a=>abs(project(b,x,y,a))<=hx*abs(cos(a))+hy*abs(sin(a))+reach(b,a))
}
function reefZone(b){
 const x=b.x-b.s*4.28,y=b.y
 if(hypot(x,y)>2.12)return false
 for(const a of [0,PI/3,2*PI/3,b.a,b.a+PI/2]){
  const apothem=1.187,vertex=apothem/cos(PI/6)
  const h=max(...[PI/6,PI/2,5*PI/6].map(r=>abs(cos(a-r))*vertex))
  if(abs(project(b,x,y,a))>h+reach(b,a))return false
 }
 return true
}
export function protectedZone(m,b){
 if(m.key==='heist'){
  if(m.left<=20&&rect(b,b.s*4.14,0,.47,m.g.y))return 'Tower'
  if(rect(b,b.s*5.95,-3.408,2.28,.707))return 'Collector'
  // Home protects the diagonal beyond the *opposite* truss in WCP's map.
  const a=b.s>0?PI-.91:.91
  if(b.x*-b.s>5.05&&b.y>1.56&&b.x*cos(a)+b.y*sin(a)+reach(b,a)>=6.09)return 'Home'
 }else if(m.key==='reef'){
  if(m.left<=20&&b.hang?.clamped)return 'Cage'
  if(rect(b,0,-b.s*2.165,.584,1.86))return 'Barge'
  if(reefZone(b))return 'Reef'
 }else if(m.left<=30&&(b.hang?.clamped||[-1,1].some(k=>rect(b,7.23*b.s,.289*b.s+k*.617,.058,.056))))return 'Tower'
}
function recordZone(m,offender,victim,s){
 const z=protectedZone(m,victim)
 if(!z){s.zone=null;return}
 if(z===s.zone)return
 s.zone=z
 const hh=m.key==='heist',reef=m.key==='reef'
 const rule=hh?'G14':reef?z==='Cage'?'G428':'G427':'G420'
 const award=z==='Tower'?(hh?50:victim.hang?.up>.006?30:0):0
 penalty(m,offender,rule,z+' protection',!hh,victim,award)
}
function pin(m,b,v){
 const key=b.i*6+v.i,r=m.ref
 // A pinned robot cannot continue the count it was imposing on a third.
 if(m.key!=='heist')for(const [id,p] of r.pins)if(p.b===v)r.pins.delete(id)
 let p=r.pins.get(key)
 if(!p){
  p={b,v,bx:b.x,by:b.y,vx:v.x,vy:v.y,ticks:0,next:181,away:0,absent:0}
  r.pins.set(key,p)
 }
 p.held=true
}
function countPins(m){
 const hh=m.key==='heist'
 const pinned=new Set()
 if(m.key!=='heist')for(const p of m.ref.pins.values())if(p.held)pinned.add(p.v.i)
 for(const [id,p] of m.ref.pins){
  const {b,v}=p
  if(pinned.has(b.i)){m.ref.pins.delete(id);continue}
  const held=p.held
  p.held=false
  p.absent=held?0:p.absent+1
  const a=Math.atan2(v.y-b.y,v.x-b.x)
  const clear=hypot(v.x-b.x,v.y-b.y)-reach(b,a)-reach(v,a)>=1.8288||
   hypot(b.x-p.bx,b.y-p.by)>=1.8288||hypot(v.x-p.vx,v.y-p.vy)>=1.8288
  if(hh?p.absent>3:clear&&++p.away>180){m.ref.pins.delete(id);continue}
  if(!clear)p.away=0
  // Keep the count through a brief break but never accrue time for
  // freely moving robots after contact has ceased.
  if(!held||!hh&&clear)continue
  b.pinClock=++p.ticks/60
  if(p.ticks===p.next){
   penalty(m,b,hh?'G11':m.key==='reef'?'G425':'G418',p.next===181?'Pin over 3 s':'Continued pin',hh||p.next>181,v)
   p.next=hh?Infinity:p.next+180
  }
 }
}
function recordPair(m,b,v,nx,ny,s){
 const auto=m.ticks<=m.g.auto*60
 if(auto&&!s.cross){
  const illegal=m.key==='heist'?b.x*b.s<0:b.x*b.s+reach(b,0)<(m.key==='reef'?-.584:0)
  if(illegal){penalty(m,b,m.key==='heist'?'G04':'G403','Auto contact across line',true,v);s.cross=true}
 }
 recordZone(m,b,v,s)
 const command=b.requestX*nx+b.requestY*ny,away=v.requestX*nx+v.requestY*ny
 const backed=v.barriers.some(n=>n.x*nx+n.y*ny>.51)
 const speed=hypot(v.vx,v.vy)
 const restrained=backed&&speed<.51||m.key!=='heist'&&speed<.22&&command>.62&&away>-.28
 if(restrained&&command>.16&&command+away>.12)pin(m,b,v)
}
// Contact samples are taken from the solver, including low force resting
// contacts that are below the impact-event threshold.
export function officiate(m,contacts){
 const r=m.ref
 for(const b of m.bots){
  b.pinClock=0
  const crossed=m.key==='rebuilt'&&m.ticks<=m.g.auto*60&&b.s*b.x+reach(b,0)<0
  if(crossed&&!r.blocked.has(b.i)){penalty(m,b,'G403','Auto center crossing',true);r.blocked.add(b.i)}
  if(!crossed)r.blocked.delete(b.i)
 }
 for(const s of r.pairs.values())s.gap++
 for(const {b,v,nx,ny} of contacts){
  if(b.team===v.team)continue
  const id=b.i*6+v.i
  if(!r.pairs.has(id))r.pairs.set(id,{forward:{},reverse:{}})
  const s=r.pairs.get(id)
  s.gap=0
  recordPair(m,b,v,nx,ny,s.forward);recordPair(m,v,b,-nx,-ny,s.reverse)
 }
 for(const [id,p] of r.pairs)if(p.gap>3)r.pairs.delete(id)
 countPins(m)
 if(m.protectedPoints[0]||m.protectedPoints[1])tally(m)
}
export function sampleContacts(physics,disabled,part,substeps){
 const {world,vehicles,m,pairs}=physics
 for(const b of m.bots){
  if(!part)b.barriers=[]
  b.wallNormals=[]
  b.pressure=(b.pressure||[]).filter(p=>(p.missing+=1/substeps)<5)
 }
 if(disabled||m.demo&&m.key!=='rebuilt')return
 for(const b of m.bots)for(const partCol of b.extension?.collisionGroups()?[b.col,b.extension]:[b.col])world.contactPairsWith(partCol,col=>{
  const v=vehicles.get(col.handle)
  if(v&&b.i>v.i||!v&&col.parent())return
  let best=Infinity,n
  world.contactPair(partCol,col,(mf,flipped)=>{
   if(!mf.numSolverContacts())return
   for(let i=0;i<mf.numContacts();i++)if(mf.contactDist(i)<best){
    best=mf.contactDist(i)
    const u=mf.normal(),k=flipped?-1:1
    n={x:k*u.x,y:k*u.y}
   }
  })
  if(!n||best>.024)return
  b.barriers.push(n)
  if(!v){
   if(partCol===b.extension)n.depth=Math.max(0,-best)
   b.wallNormals.push(n);return
  }
  if(m.demo)return
  v.barriers.push({x:-n.x,y:-n.y})
  const pairId=b.i*6+v.i
  if(pairs.get(pairId)?.part===part)return
  pairs.set(pairId,{b,v,nx:n.x,ny:n.y,part})
  for(const [self,other,k] of [[b,v,1],[v,b,-1]]){
   let p=self.pressure.find(x=>x.i===other.i)
   if(!p){p={i:other.i,age:0};self.pressure.push(p)}
   p.missing=0;p.age+=1/substeps;p.nx=n.x*k;p.ny=n.y*k
  }
 })
 if(!m.demo&&part===substeps-1)officiate(m,pairs.values())
}

