// Run the very same solvers as Studio off the UI thread.
function runStudy({type,cases,settings:v,assembly,q,motion},progress=()=>{}){
 StudyModel.validate(v);
 const rows=[],observations=[];
 const mean=(a,k)=>a.reduce((n,x)=>n+x[k],0)/a.length;
 const n=[0,3,8,20][v.depth];
 if(!['burst','fit'].includes(type)||!Array.isArray(cases)||!cases.length||cases.length>5)throw Error('Invalid study cases.');
 for(const [i,c] of cases.entries()){
  const report=(a,b)=>progress({i,caseName:c.name,complete:a,total:b,percent:Math.round((i+a/b)/cases.length*100)});
  if(type==='burst'){
   const tests=[
    ['Nominal',{}],['Uneven feed',{fill:Math.max(20,q.fill-12),sweep:Math.round(.6*q.sweep)}],
    ['High load',{other:Math.min(190,q.other+30),coupling:Math.max(65,q.coupling-5)}]
   ];
   const groups=[],windows=Array.from({length:111},(_,i)=>(10+i)/10);
   const worst=windows.map(()=>Infinity);
   for(const [condition,override] of tests){
    const logs=[],counts=windows.map(()=>0);
    for(let j=0;j<n;j++){
     const seed=(q.seed-1+j)%9999+1;
     const config={...q,...override,seed,compression:c.index,assist:+!!c.index};
     const f=flowPlan(assembly,config,false);
     const times=f.shots.filter(s=>s.hit).map(s=>s.at+s.land).sort((a,b)=>a-b);
     const entered=times.filter(t=>t<=v.window).length;
     let hits=0;
     for(const [k,end] of windows.entries()){
      while(hits<times.length&&times[hits]<=end)hits++;
      counts[k]+=hits
     }
     const r={case:c.name,condition,seed,entries:entered,bps:f.rate,unfed:f.N-f.shots.length,volts:f.V,fill:config.fill,sweep:config.sweep,ampsOther:config.other,coupling:config.coupling,rpm:f.rpm};
     if(!Number.isFinite(f.rate)||!Number.isFinite(f.V)||entered>f.N)throw Error('Invalid flow result.');
     logs.push(r);observations.push(r);report(groups.length*n+j+1,n*tests.length)
    }
    counts.forEach((sum,k)=>worst[k]=Math.min(worst[k],sum/n));
    groups.push({condition,entries:mean(logs,'entries'),bps:mean(logs,'bps'),unfed:mean(logs,'unfed')})
   }
   rows.push({...c,groups,windows:worst,count:n*tests.length,score:Math.min(...groups.map(x=>x.entries))})
  }else{
   const test=motion.tests[i];
   rows.push({...c,...test,score:test.margin,count:motion.samples.length});
   for(const s of motion.samples)observations.push({case:c.name,pct:s.pct,heightMargin:v.height-test.pad-s.height,reachMargin:v.reach-test.pad-s.reach});
   report(1,1)
  }
 }
 const sensitivity=StudyModel.sensitivity(type,rows,v);
 return {rows,observations,sensitivity,total:rows.reduce((s,x)=>s+x.count,0)}
}
self.onmessage=({data})=>{
 try{
  let last=-1;
  const done=runStudy(data,msg=>{if(msg.percent!==last){last=msg.percent;self.postMessage({progress:msg})}});
  self.postMessage({done})
 }catch(e){self.postMessage({error:e.message||'Study failed.'})}
};
