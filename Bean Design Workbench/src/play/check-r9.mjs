import * as T from 'three'
import './cavern-view.mjs'
import {onyxPreview} from './cavern-view.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import motion from '../crystal/motion.js'
globalThis.fetch=async url=>new Response(readFileSync('dist'+url.split('?')[0]))
for(const inspect of [false,true]){
 const b={team:0,m:{id:'strata'},rollerDown:0,roll:0}
 const root=await onyxPreview(b,[0xf13f45,0x2345af],inspect)
 let count=0;root.traverse(o=>{if(o.isMesh){count+=o.userData.records.length;assert(o.geometry.attributes.position.count>0);if(inspect)assert(o.userData.records.at(-1).start<o.geometry.attributes.position.array.length)}})
 assert.equal(count,2402)
 const rig=root.children[0],arm=rig.getObjectByName('Arm')
 let changed=false
 for(const key of ['intake','gem','climb','summit','high','handoff','low'])for(let i=0;i<=20;i++){
  rig.updatePose(motion.sample(key,motion.length[key]*i/20))
  root.updateMatrixWorld(true)
  root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
  if(Math.abs(arm.matrix.elements[0]-1)>.001)changed=true
 }
 assert(changed)
 console.log(inspect,count, new T.Box3().setFromObject(root).getSize(new T.Vector3()))
}
