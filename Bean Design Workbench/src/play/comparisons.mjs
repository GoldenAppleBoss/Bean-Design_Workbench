import revisions from './roster-rev.json' with {type:'json'}

export function rosterView(id,pose='looks'){
 const key=pose+'/'+id
 return 'play/'+key+'.webp?v='+revisions[key]
}
export const comparisons={
 "ripcurrent": [
  "The chamfered rear, smoke panels and turquoise bridge follow the team assembly. The rotor and launcher figures show development versions. Net shape, hose routing and final clearances are approximate.",
  [
   [
    "assets/images/photo-c961f6623c2c.webp",
    "Team assembly"
   ],
   [
    "assets/images/photo-2ca64e3a62bb.webp",
    "Structural bumpers"
   ],
   [
    "assets/images/photo-018f076a8c01.webp",
    "Swerve frame"
   ],
   [
    "assets/images/photo-85657ba80835.webp",
    "Rotor V8"
   ],
   [
    "assets/images/photo-237e95f535ec.webp",
    "Rotor V10"
   ],
   [
    "assets/images/photo-bed6bd7afaaa.webp",
    "Shooter V7"
   ],
   [
    "assets/images/photo-750b8b349cb2.webp",
    "Shooter V11"
   ]
  ]
 ],
 "cyclone": [
  "The corner post carries a cantilever above the 22-inch dye rotor. The turret and rotating hook share a centerline. Fore-aft location, hook profile and hood linkage are estimated.",
  [
   [
    "assets/images/photo-755f6b5f0164.webp",
    "Competition setup"
   ],
   [
    "assets/images/photo-d42ce18fd255.webp",
    "Drive structure"
   ],
   [
    "assets/images/photo-b6cb260fa01c.webp",
    "Dye rotor"
   ],
   [
    "assets/images/photo-6f396e420369.webp",
    "Turret support"
   ],
   [
    "assets/images/photo-fbd457c1cfbb.webp",
    "Shooter"
   ]
  ]
 ],
 "op26": [
  "Modeled from the rebuild. The corner pivot position, white sliding panels, roller spacing and hood geometry are approximate.",
  [
   [
    "assets/images/photo-d64c780fdcff.webp",
    "Turret and net"
   ],
   [
    "assets/images/photo-84c99543751b.webp",
    "Section views"
   ],
   [
    "assets/images/photo-c4fa3f28a7cc.webp",
    "Sliding walls"
   ],
   [
    "assets/images/photo-b6d5338d737c.webp",
    "Loaded hopper"
   ]
  ]
 ],
 "citrus26": [
  "A rigid, two-stage hopper extends forward and lifts vertically. Wall travel and the hood linkage are estimates.",
  [
   [
    "assets/images/photo-72e215795dbf.webp",
    "Full assembly"
   ],
   [
    "assets/images/photo-4f504d0cbba9.webp",
    "Shooter"
   ],
   [
    "assets/images/photo-e2abb4645cff.webp",
    "Intake carriage"
   ],
   [
    "assets/images/photo-fd444eb89991.webp",
    "Roller floor"
   ],
   [
    "assets/images/photo-5dfc3409fd12.webp",
    "Electronics bay"
   ]
  ]
 ],
 "poofs26": [
  "The low transport pose and the competition reference show different configurations. Mesh tension and roller spacing are estimates.",
  [
   [
    "assets/images/photo-852229cae13a.webp",
    "Transport configuration"
   ],
   [
    "assets/images/photo-60eaf6ea0380.webp",
    "Rear drive and shooter"
   ]
  ]
 ],
 "windup26": [
  "The sliding carriage follows the later design. Panel graphics and camera mounts are approximate.",
  [
   [
    "assets/images/photo-6de8d1d69830.webp",
    "Stowed carriage"
   ],
   [
    "assets/images/photo-29aa0c8b5e13.webp",
    "Extended rack"
   ],
   [
    "assets/images/photo-d445e315fee7.webp",
    "Camera towers"
   ]
  ]
 ],
 "reblitz": [
  "The references show the rebuild. Flexible surfaces and the intake stops are approximations.",
  [
   [
    "assets/images/photo-8c5783db7a7b.webp",
    "Slapdown intake"
   ],
   [
    "assets/images/photo-37c1b047792e.webp",
    "Drum and floor"
   ],
   [
    "assets/images/photo-d98089aa7f54.webp",
    "Net enclosure"
   ]
  ]
 ],
 "omega26": [
  "The rebuild and earlier revisions differ. Panel color and exact shaft spacing remain estimates.",
  [
   [
    "assets/images/photo-f45b79cbe9e5.webp",
    "Drum assembly"
   ],
   [
    "assets/images/photo-64bd3a346128.webp",
    "Braced intake"
   ],
   [
    "assets/images/photo-4633d6efd53c.webp",
    "Floor shafts"
   ]
  ]
 ],
 "downpour": [
  "The model follows the district championship layout. Hood travel and climb timing are approximate.",
  [
   [
    "assets/images/photo-c897905770e9.webp",
    "District championship assembly"
   ],
   [
    "assets/images/photo-43696b6c875f.webp",
    "Collector"
   ],
   [
    "assets/images/photo-bddd7113eb6e.webp",
    "Removable floor"
   ],
   [
    "assets/images/photo-78aa16c48fb3.webp",
    "Adjustable hood"
   ],
   [
    "assets/images/photo-01a3ad5060b9.webp",
    "Climber"
   ]
  ]
 ],
 "bear26": [
  "The later assembly uses a rollerless hood. Flexible walls and deployed geometry are approximate.",
  [
   [
    "assets/images/photo-9a89872cc200.webp",
    "Drum and hood"
   ],
   [
    "assets/images/photo-6d53d353a336.webp",
    "Intake"
   ],
   [
    "assets/images/photo-5341cff8a07b.webp",
    "Sliding walls"
   ],
   [
    "assets/images/photo-c9c0be287320.webp",
    "Live floor"
   ]
  ]
 ],
 "citrus25": [
  "The Beta mesh predates some competition changes. The event photo shows later hardware and trim.",
  [
   [
    "assets/images/photo-1f1019bf5105.webp",
    "SubLime at the event"
   ],
   [
    "assets/images/photo-81224e6d136c.webp",
    "Roller detail"
   ],
   [
    "assets/images/photo-f2990b90d04f.webp",
    "Electronics"
   ]
  ]
 ],
 "op25": [
  "Pickup height and transfer geometry are estimated from competition photos.",
  [
   [
    "assets/images/photo-9ae4d4f9b097.webp",
    "Floating intake"
   ],
   [
    "assets/images/photo-b6fa6508b7c4.webp",
    "Extended lift"
   ],
   [
    "assets/images/photo-8b2310e52997.webp",
    "Coral in gripper"
   ]
  ]
 ],
 "spectre": [
  "The boom and head follow the reference layout. Belt paths and cage travel are approximate.",
  [
   [
    "assets/images/photo-df868b8208a4.webp",
    "Competition assembly"
   ],
   [
    "assets/images/photo-acec9b0f1c9f.webp",
    "Telescoping boom"
   ],
   [
    "assets/images/photo-2db891951abd.webp",
    "Roller head"
   ],
   [
    "assets/images/photo-00570021403c.webp",
    "Cage capture"
   ]
  ]
 ],
 "aurelia": [
  "The nested stages and wrist follow the pictured layout. Cable routing and stage timing are estimated.",
  [
   [
    "assets/images/photo-20664f6934d2.webp",
    "Folded lift"
   ],
   [
    "assets/images/photo-274c04948332.webp",
    "Four-stage elevator"
   ],
   [
    "assets/images/photo-00b9f24236f8.webp",
    "Coral collector"
   ],
   [
    "assets/images/photo-6162284040bd.webp",
    "Differential wrist"
   ]
  ]
 ],
 "firefly": [
  "Subsystem references show individual assemblies. Their combined placement and travel are estimated.",
  [
   [
    "assets/images/photo-af87414eeb79.webp",
    "Elevator and rails"
   ],
   [
    "assets/images/photo-b03dead6ee92.webp",
    "Intake and transfer"
   ],
   [
    "assets/images/photo-8dd9505f6fca.webp",
    "Tool plates"
   ],
   [
    "assets/images/photo-9cd2ef118d74.webp",
    "Magnetic cage wheels"
   ]
  ]
 ],
 "bread25": [
  "Subsystem references show individual assemblies. Their combined placement and travel are estimated.",
  [
   [
    "assets/images/photo-548395f70cd4.webp",
    "Floating pickup"
   ],
   [
    "assets/images/photo-eee1c2429c56.webp",
    "Asymmetric indexer"
   ],
   [
    "assets/images/photo-2a2f677afbb0.webp",
    "Side lift"
   ],
   [
    "assets/images/photo-1d6da08d160c.webp",
    "Forked tool"
   ],
   [
    "assets/images/photo-d6c04a4fdae2.webp",
    "Cage spear"
   ]
  ]
 ],
 "undertow": [
  "Pickup and funnel share the end opposite the scoring tool. Exact transfer and latch motion still need verification.",
  [
   [
    "assets/images/photo-3a4934cf3d52.webp",
    "Assembly"
   ],
   [
    "assets/images/photo-874cce7f60fe.webp",
    "Four-bar pickup"
   ],
   [
    "assets/images/photo-b69ae58e0d2c.webp",
    "Star conveyor"
   ],
   [
    "assets/images/photo-0ae855477883.webp",
    "Station funnel"
   ],
   [
    "assets/images/photo-ccf0c4c2a5ab.webp",
    "Mast"
   ],
   [
    "assets/images/photo-dcc1a1990965.webp",
    "V-guided wrist"
   ],
   [
    "assets/images/photo-a257a7812589.webp",
    "Climbing latch"
   ]
  ]
 ],
 "daisy25": [
  "The intake and claw follow the pictured revision. Rope routing and latch timing are approximate.",
  [
   [
    "assets/images/photo-46d76e5e9852.webp",
    "Competition assembly"
   ],
   [
    "assets/images/photo-c6de8565bff6.webp",
    "Sprung intake"
   ],
   [
    "assets/images/photo-4b246226afcd.webp",
    "Competition claw"
   ],
   [
    "assets/images/photo-a9e94f092198.webp",
    "Continuous elevator"
   ],
   [
    "assets/images/photo-db75ea6da562.webp",
    "Lantern gear"
   ],
   [
    "assets/images/photo-5bc3ee8afa47.webp",
    "Cage harpoon"
   ]
  ]
 ],
 "vortex25": [
  "Individual assemblies are documented. Their combined placement and the later cage jack are estimates.",
  [
   [
    "assets/images/photo-fc4b0d20d74e.webp",
    "Twin star intake"
   ],
   [
    "assets/images/photo-4e07774de8ff.webp",
    "Centering conveyor"
   ],
   [
    "assets/images/photo-c34488306b01.webp",
    "Arched tool"
   ],
   [
    "assets/images/photo-3be27c1afafa.webp",
    "Tool spindle"
   ],
   [
    "assets/images/photo-accfbd78efe2.webp",
    "Winch"
   ]
  ]
 ]
}

const sourceModels={
 manta:'Team mesh with separate ground, wrist and cage pivots. The simulation uses published setpoints. Exact event trim and movement remain unverified.',
 darwin:'Team mesh with a moving wall, hood and intake. The visual model uses simplified roller surfaces and an estimated loaded net.',
 baja25:'Team mesh with an added moving tool and collector. Station transfer and the cage linkage are approximate.',
 remy:'Team mesh with a tilted rack, drum and paired hooks. The outer sheets and compression are approximations.',
 note:'MECO practice mesh. Its dimensions and mechanisms differ from the full competition robot.',
 kit25:'Adapted KitBot mesh with a simulated ground roller and L1 tray. The original kit and team modifications can differ.',
 kit26:'Adapted KitBot mesh with an animated intake and shooter. Roller contacts and timing are estimates.',
 chopshop:'Built from the CADathon packet and reveal image. The wrist, turret, drive and climb paths are modeled estimates.'
}
// Paths point at the same local, content-hashed assets as the robot library.
export function referenceStrip(id,base='',escape=x=>x){
 const row=comparisons[id]||(Object.hasOwn(sourceModels,id)?[sourceModels[id],[]]:null)
 if(!Array.isArray(row))return ''
 const [note,refs]=row
 const tile=(url,title)=>`<a href="${escape(url)}" target="_blank" rel="noopener"><img loading="lazy" alt="${escape(title)}" src="${escape(url)}"><span>${escape(title)} ↗</span></a>`
 return `<section class="rig-compare"><h3>${refs.length?'Model and library references':'Model views'}</h3>
 <div class="rig-row">${tile(base+rosterView(id),'Intake deployed')}${tile(base+rosterView(id,'parked'),'Stowed · rear view')}${refs.map(([url,title])=>tile(base+url,title)).join('')}</div>
 <p>${escape(note)}</p></section>`
}
