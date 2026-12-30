// Minimum-cost perfect matching of teams to unique positions.
// Negative cost = posterior probability of an exact rank. One team per slot.
export function assign(mass){
 const n=mass.length,u=Array(n+1).fill(0),v=u.slice(),p=u.slice(),prev=u.slice();
 for(let i=1;i<=n;i++){
   p[0]=i;
   let j=0;
   const slack=Array(n+1).fill(Infinity),seen=Array(n+1).fill(false);
   do{
     seen[j]=true;
     const row=p[j];
     let delta=Infinity,next=0;
     for(let k=1;k<=n;k++)if(!seen[k]){
       const cost=-mass[row-1][k-1]-u[row]-v[k];
       if(cost<slack[k]){slack[k]=cost;prev[k]=j}
       if(slack[k]<delta){delta=slack[k];next=k}
     }
     for(let k=0;k<=n;k++)if(seen[k]){u[p[k]]+=delta;v[k]-=delta}else slack[k]-=delta;
     j=next;
   }while(p[j]);
   do{const k=prev[j];p[j]=p[k];j=k}while(j);
 }
 return p.slice(1).map(i=>i-1);
}
// Candidate score estimators computed from simulation draws alone.
export function scores(samples){
 const n=samples.length,a=samples.slice().sort((x,y)=>x-y);
 const hist=new Float64Array(1+a[n-1]);
 for(const v of a)hist[v]++;
 const mode=width=>{
   let best=0,peak=-1;
   for(let i=0;i<hist.length;i++){
     let mass=0;
     for(let j=Math.max(0,i-width);j<=Math.min(hist.length-1,i+width);j++)
       mass+=hist[j]*(width+1-Math.abs(i-j));
     if(mass>peak){best=i;peak=mass}
   }
   return best;
 };
 return {mean:Math.round(a.reduce((s,x)=>s+x,0)/n),median:a[Math.floor(n/2)],
   mode:mode(0),smoothed:mode(15),p10:a[Math.floor(n*.1)],p90:a[Math.floor(n*.9)]};
}
