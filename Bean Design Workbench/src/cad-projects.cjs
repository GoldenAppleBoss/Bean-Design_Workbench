// Load the browser's CAD project list in Node.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8')
const data=Object.fromEntries(Object.entries({LOW:'lowline',SECURE:'secure',CLIMB:'climb',RELAY_DATA:'relay-assets'}).map(([k,f])=>[k,JSON.parse(read(f+'.json'))]))
module.exports=vm.runInNewContext(read('cad-projects.js')+';CadProjects',data)
