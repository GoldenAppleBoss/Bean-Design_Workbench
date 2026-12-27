const fs=require('fs'),z=require('zlib'),p=process.argv[2],f=p+'/src/crystal/Onyx-27.html',s=fs.readFileSync(f,'utf8'),a=s.indexOf('id="asset-play">')+'id="asset-play">'.length,b=s.indexOf('<',a),code=z.gunzipSync(Buffer.from(s.slice(a,b),'base64')).toString()
if(!code.includes('const tray=links.Tray,ix=')){
const t=code.replace(' f.cadPhysics={links:',fs.readFileSync(__dirname+'/guide.txt','utf8')+'\n f.cadPhysics={links:')
if(t===code)throw Error('solver')
fs.writeFileSync(f,s.slice(0,a)+z.gzipSync(t).toString('base64')+s.slice(b))
}
