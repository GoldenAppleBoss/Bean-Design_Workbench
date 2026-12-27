const root=process.argv[2],m=require(root+'/motion.js'),b=require(root+'/model.js');
console.log('neutral hook z',b.base().hook)
for(const mode of ['climb','traverse','summit']){
let lo=1e3,hi=-1e3,min=1e3
for(let t=0;t<m.length[mode]+.0005;t+=.001){
 const x=m.sample(mode,t)
 const a=x.lean*180/Math.PI
 lo=Math.min(lo,a);hi=Math.max(hi,a);min=Math.min(min,(x.hook-b.base().hook)*.5)
}
require('node:assert/strict')(lo>=-70 && hi<=70 && min>=-1)
console.log(mode,lo,hi,min)
}
