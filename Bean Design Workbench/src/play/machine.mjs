// Simplified joint limits fitted to the linked designs. Distances are in
// metres and times in seconds. Tune estimates here, in one frame shared by
// the intake collision gate, internal guides, shooter and rendering.
const configurations={
 // pickup, roller X, roller radius, travel time, bed rise per metre, flywheel radius, axle height, shell, accent
 citrus26:['pivot',.609,.0254,.39,.115,.04445,.509,0xe4ae12,0x17191b],
 windup26:['slide',.617,.0254,.45,.115,.051,.480,0x202629,0x19a6a6],
 ripcurrent:['slide',.641,.049,.35,.09,.0381,.475,0x202327,0x19949d],
 poofs26:['slide',.65,.041,.35,.061,.0381,.478,0x161c25,0x2671eb],
 op26:['slide',.647,.0254,.38,.082,.0508,.486,0xd5d9de,0x42484e],
 reblitz:['pivot',.632,.042,.32,.268,.051,.501,0xb7bfc6,0x8b5ecd],
 omega26:['pivot',.61,.043,.4,.142,.0381,.463,0x202127,0xff4595],
 downpour:['pivot',.625,.047,.33,.122,.051,.489,0x202123,0xe3b33d],
 bear26:['slide',.63,.042,.44,.096,.0508,.502,0x343638,0xffca31],
 cyclone:['slide',.651,.045,.38,.073,.0508,.493,0x22252e,0xc32731],
 // For REEFSCAPE, lift base X and ground handoff duration replace the last two motion parameters.
 op25:['float',.637,.048,.32,0,-.073,.40,0xc3c9ce,0x4984bc],
 undertow:['pivot',.64,.0381,.15,0,-.117,.28,0x136bda,0x1b212a],
 spectre:['pivot',.582,.04,.33,0,-.26,.31,0xbfcbd2,0x39b886],
 firefly:['pivot',.615,.044,.39,0,-.24,.41,0xd2a84a,0xf5f2ec],
 bread25:['pivot',.648,.043,.34,0,-.153,.39,0x24282a,0xd78137],
 aurelia:['pivot',.622,.046,.38,0,-.176,.45,0x25282c,0x194bb8],
 daisy25:['pivot',.603,.038,.41,0,-.143,.43,0xc3cbd0,0xeab844],
 vortex25:['pivot',.599,.043,.4,0,-.192,.39,0x364e78,0xa8dc43]
}
export function assembly(id){
 const v=configurations[id]
 if(!v)return null
 const [kind,nose,radius,travel,slope,dimension,last,shell,accent]=v
 // Bearing centres in the intake-forward frame. Lateral offsets
 // estimated from the competition assembly photos and turret diameters.
 // OPR26-B-A00, sheet 2. Intake points along +X.
 const pivotY=id==='op26'?-.18415:0
 return {kind,nose,radius,travel,slope,shell,accent,pivotY,...(slope?{flywheel:dimension,height:last}:{base:dimension,handoff:last})}
}
export const bedHeight=(spec,x)=>.273+spec.slope*Math.min(.413,Math.max(0,x+.111))
export function intakeGuide(t,y=0){
 const {nose,radius,slope}=t.assembly
 const x=nose-.098,z=bedHeight(t.assembly,.30)
 return [[nose+radius+.065,y,.075],[nose,y,.077],[x+.042,y,.12],[x,y,.186],[x-.042,y,.251],[.413,y,z+.015],[.37,y,z+.038],[.295,y,z+.009],[.21,y,bedHeight(t.assembly,.21)],[.104,y,.273+.215*slope],[.005,y,.273+.116*slope],[-.063,y,.273+.048*slope],[-.113,y,.276]]
}
export const feedLanes=t=>t.style==='turret'?1:t.style==='twin'?2:t.id==='omega26'?3:4
export function feedY(t,y){
 const n=feedLanes(t)
 return n===1?0:n===2?.151*Math.sign(y):n===3?Math.round(y/.19)*.19:y
}
export function outlet(t){
 const {flywheel,height}=t.assembly
 return {x:t.x,y:t.assembly.pivotY,z:height,flywheel,clearance:flywheel+.066}
}
