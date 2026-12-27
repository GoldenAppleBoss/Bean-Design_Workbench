// Keep one indexed buffer per articulated link. Draw only visible contiguous
// ranges, using the original inspection materials for highlights and swatches.
const proj28=new Gg.Matrix4(),local28=new Gg.Matrix4(),frustum28=new Gg.Frustum()
function drawRanges28(e,close){
  const mesh=e.mesh,geo=e.geo,mats=e.mats28??=[]
  geo.clearGroups()
  mats.length=0
  if(close){
    e.target.updateWorldMatrix(true,false)
    frustum28.setFromProjectionMatrix(local28.multiplyMatrices(proj28,e.target.matrixWorld))
    // Expand all six planes by 0.001 model inches for roundoff.
    for(const p of frustum28.planes)p.constant+=.001
  }
  let run=null,last=null
  for(const item of e.items){
    const {part,attr,start,count}=item,mat=part.mat
    if(!part.body.visible||!mat.visible)continue
    if(close){
      if(item.boundsVersion28!==attr.version){
        item.bounds28??=new Gg.Box3()
        if(attr.version===0)item.bounds28.copy(part.body.geometry.boundingBox)
        else item.bounds28.setFromBufferAttribute(attr)
        item.boundsVersion28=attr.version
      }
      if(!frustum28.intersectsBox(item.bounds28))continue
    }
    // A batch comes from one original material. The inspector only varies
    // colour, ghosting and opacity within it. Preserve separate transparent draws.
    if(run&&run.start+run.count===start&&!mat.transparent&&!last.transparent&&
       mat.vertexColors===last.vertexColors&&mat.color.equals(last.color)){
      run.count+=count
    }else{
      geo.addGroup(start,count,mats.length)
      run=geo.groups[geo.groups.length-1]
      last=mat
      mats.push(mat)
    }
  }
  mesh.material=mats
  e.ranged28=true
}
