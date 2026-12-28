// play/viewer.mjs as a plain script for the standalone pages, which carry their
// own three.js. Use BeanViewer(THREE)({...}).
const path=require('node:path')
const {buildSync}=require('./play/node_modules/esbuild')
const play=path.join(__dirname,'play')
module.exports=buildSync({
 absWorkingDir:play,entryPoints:['viewer.mjs'],bundle:true,write:false,minify:true,charset:'utf8',legalComments:'none',
 format:'iife',globalName:'shared',
 banner:{js:'globalThis.BeanViewer=THREE=>{'},footer:{js:'return shared.viewer};'},
 alias:{'three/addons/controls/OrbitControls.js':path.join(play,'node_modules/three/examples/jsm/controls/OrbitControls.js'),three:path.join(__dirname,'three-global.cjs')},
}).outputFiles[0].text
