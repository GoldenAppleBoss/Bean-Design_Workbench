// Frames contain the integrator state, not transformed CAD or rendered images.
// Solver state is copied in double precision. The model, contact trees and
// immutable log entries are shared, so stepping back is independent of run time.
;(function(root){
'use strict'
const hz=60
class FuelTimeline{
 constructor(sim){
  this.sim=sim
  this.clear()
 }
 clear(){
  this.frames=[];this.events=[];this.beams=[]
  this.first=this.index=0
 }
 get last(){return this.first+this.frames.length-1}
 get current(){return this.frames[this.index-this.first]}
 start(meta){
  this.clear()
  this.capture(meta)
 }
 capture(meta){
  const sim=this.sim
  const {model,geometry,log,beamLog,balls,net,...rest}=sim
  // The two logs only append. A cursor per frame avoids copying hundreds of
  // events into every frame. Ball arrays are mutable, including contact patches.
  for(let i=this.events.length;i<log.length;i++)this.events.push(log[i])
  for(let i=this.beams.length;i<beamLog.length;i++)this.beams.push(beamLog[i])
  const prev=this.frames.at(-1)
  const {points,...cover}=net
  const state=structuredClone({...rest,net:cover})
  // The net solver replaces its undeformed point grid each step. Reuse the
  // static grid between wall movements. Finished balls no longer integrate.
  const grid=prev&&prev.state.wall===sim.wall?prev.grid:structuredClone(points)
  const pieces=balls.map((b,i)=>b.done&&!b.patches.length&&prev?.pieces[i]?.done&&!prev.pieces[i].patches.length?
   prev.pieces[i]:structuredClone(b))
  this.frames.push({state,grid,pieces,events:log.length,beams:beamLog.length,
   rates:geometry.last?{...geometry.rates}:null,meta:{...meta}})
  this.index=this.last
  // A full 96-ball, one-lane trial at minimum speed fits this window.
  // Bound memory even when an operator keeps a blocked test running.
  if(this.frames.length>45*hz){this.frames.shift();this.first++}
 }
 edit(meta){
  // A drag or a new row is a branch at the selected instant. Do not
  // overwrite its past or retain scores and pending rows from its future.
  const frame=this.current
  this.frames.length=this.index-this.first
  this.events.length=frame.events
  this.beams.length=frame.beams
  this.capture(meta)
 }
 seek(index){
  if(!this.frames.length)return
  this.index=Math.max(this.first,Math.min(this.last,Math.round(index)))
  const f=this.current,sim=this.sim,g=sim.geometry
  const {net,...state}=structuredClone(f.state)
  for(const key of Object.keys(sim)){
   if(!['model','geometry','net','balls','beamLog','log'].includes(key)&&!Object.hasOwn(state,key))delete sim[key]
  }
  Object.assign(sim,state)
  Object.assign(sim.net,net,{points:structuredClone(f.grid)})
  sim.balls=structuredClone(f.pieces)
  sim.log=this.events.slice(0,f.events)
  sim.beamLog=this.beams.slice(0,f.beams)
  // Prime the broad phase and the prior pose for the next velocity
  // difference. A future wall or net pose would impart a false impulse.
  g.last=g.at=g.prev=null
  if(f.rates)g.update({fold:sim.fold,wall:sim.wall,net:sim.net.heights.slice(),
   pitch:sim.options.pitch,crown:sim.options.crown,angles:sim.angles},{...f.rates},root.Fuel.dt)
  return f.meta
 }
}
FuelTimeline.hz=hz
root.FuelTimeline=FuelTimeline
})(globalThis)
