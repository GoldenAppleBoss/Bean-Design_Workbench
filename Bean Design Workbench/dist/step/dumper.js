importScripts("../assets/fflate-c3b34f2e9f5e.js");
onmessage=({data})=>{
    const files=fflate.unzipSync(data,{filter:f=>/^stowed[.]step[.](template|refs)$/.test(f.name)});
    for(const filename of Object.keys(files).filter(f=>f.endsWith('.step.template'))){
     const n=filename.slice(0,-9),x=files[filename],r=files[n+'.refs'],delta=new DataView(r.buffer,r.byteOffset,r.byteLength);
     let id=0,j=0,p=0;
     const b=new Uint8Array(x.length+r.length*3);
     for(let i=0;i<x.length;i++){
      b[p++]=x[i];
      if(x[i]===35){
       id+=delta.getInt32(j,true);j+=4;
       const value=String(id);
       for(let k=0;k<value.length;k++)b[p++]=value.charCodeAt(k);
      }
     }
     files[n]=b.slice(0,p);
     delete files[filename];delete files[n+'.refs']
    }

    const result=files['stowed.step'];postMessage(result,[result.buffer])
   }