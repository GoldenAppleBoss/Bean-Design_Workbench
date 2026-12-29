const fs=require('node:fs'),path=require('node:path')
const server=require('./serve.cjs')()
for(const file of ['review.js','index.html','review.css','r4.bin']){
 if(!fs.existsSync(path.join(__dirname,'../../../../../dist/play/bioturret-r4',file)))throw Error('Missing R4 review asset '+file)
}
server.listen(0,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port+'/'
 console.log('BioTurret R4 assembly review',url)
 console.log('Keep this window open. Press Ctrl+C to end the preview.')
 if(process.argv.includes('--open')&&process.platform==='win32'){
  require('node:child_process').spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref()
 }
})

