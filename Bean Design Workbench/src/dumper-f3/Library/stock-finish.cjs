'use strict'
// Display uncoated fabrication stock consistently in the viewer, STEP and match.
// RGB values approximate the surface under neutral light, not a coating spec.
module.exports=function stockFinish(model){
 for(const p of model.parts){
  let material=p.material||''
  if(/alumin(?:um|ium)|6061|7075/i.test(material)){
   p.color=/tube|rail|shaft|cross/i.test(p.label)?'#b9c1c6':'#c8cdd2'
  }else if(/polycarbonate|clear PET/i.test(material)){
   p.color='#c2d3df'
   p.alpha=p.alpha??.27
   p.label=p.label.replace('tinted gear guard','clear gear guard')
  }else if(/silicone|urethane|rubber|timing belt|reinforced belt/i.test(material)){
   p.color=/silicone/i.test(material)?'#35393e':'#21252a'
  }else if(/35A elastomer/.test(material)&&p.catalog==='wheel'){
   // AndyMark's standard 35A wheel is green.
   p.color='#59af31'
  }else if(material==='Elastomer')p.color='#292c30'
  else if(material==='Insulated wire'&&['#46d4bb','#f9af37'].includes(p.color))p.color='#272b2f'
  else if(material==='Steel'&&['#f9af37','#d9a246','#f0a634'].includes(p.color))p.color='#aab0b5'
 }
}
