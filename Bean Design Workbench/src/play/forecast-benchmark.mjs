import {trial} from "./forecast-trial.mjs";
const rows=[];
for(const id of process.argv.slice(2).length?process.argv.slice(2):["strata"])
for(let seed=1833;seed<1839;seed++)for(const pressure of [0,.55,1])rows.push(trial(id,seed,pressure));
console.log(JSON.stringify(rows,null,2));
