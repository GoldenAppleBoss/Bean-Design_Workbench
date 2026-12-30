import {trial} from "./forecast-trial.mjs";
// Reproduce the committed physical calibration. Fast draws use forecast.mjs.
const rows=[];
for(let i=0;i<402;i++){
 const block=Math.floor(i/3);
 rows.push({...trial("clover",1833+block*7919,[0,.55,1][i%3],()=>{},block),index:i});
}
console.log(JSON.stringify(rows));
