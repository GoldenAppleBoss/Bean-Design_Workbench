if(self===top){
 const key=location.pathname.match(/cad-([\w-]+)\.html/)?.[1]
 const button=document.createElement('button')
 button.textContent='Export STEP'
 button.onclick=()=>BeanStep.project(key,button)
 const slot=document.querySelector('header .row.strip')||document.querySelector('header')
 if(!slot)button.style.cssText='position:fixed;right:15px;top:10px;z-index:1000'
 ;(slot||document.body).append(button)
}
