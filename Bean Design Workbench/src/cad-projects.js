// The one list of CAD projects, their motion clips and their STEP files. The
// Workbench loads this before organize.js. build.mjs and the checks read it
// through cad-projects.cjs.
const CadProjects=(()=>{
 const dumperViewer='play/Dumper-F3.html'
 const dumperStep=dumperViewer+'?export=step'
 const projects=[
  ['strata','BEAN Onyx v27','Crystal Caverns','Inspect the dual Limelight 4 mounts, review the four intake rollers and export the complete solid assembly.','strata',3697],
  ['biobean','BioBean v6.7','beforeCore','Rigid 2910 intake with recessed guides, a fixed receiver and two metered Seed pockets.','biobean',2171],
  ['bioturret','BioTurret R4F','beforeCore','Pick up two Seeds and fire both on the move. Inspect the compact intake, independent receiver, Barn climber and rotating shooter.','bioturret',2472],
  ['summit','Lowline Summit H','Hero Heist','R2 intake with a Kraken X44 divider, twin REV guide servos and a covered six-Bubble magazine.','summit',1237],
  ['h2','Lowline H2','Hero Heist','Shared six-ball hopper and twin-mast medium climb.','h2',625],
  ['capture','Lowline C2','Hero Heist','Dual lanes, ball retention and a medium climb.','c2',548],
  ['hopper','Lowline H','Hero Heist','Shared hopper with a retractable roof and short shooter lanes.','hopper',554],
  ['reference','Dumper F3','REBUILT','Twin kickers, a rail-mounted elastic net and a four-wide drum. Compare intake-first and hopper-first compression with up to 96 fuel.','dumper',2336],
  ['relay','Relay','Hero Heist','Six-ball transfer with an elevated shooter.','relay',399],
  ['park','Lowline S','Hero Heist','Low chassis with captive lanes and no lift.','park',477],
  ['climb','Lowline C','Hero Heist','Telescoping lift and face clamp.','hang',434],
  ['lowline','Lowline','Hero Heist','Level storage and a fixed-angle shooter.','lowline',363]
 ]
 const clips=[
  ['strata-intake','BEAN Onyx v27','Ring pickup','strata','strata',{url:'play/Onyx-27.html?run=intake&field=1&v=27finish3'},'Live',"Follow the crystal from ground contact to the handoff. Try an offset drop or reverse the transfer."],
  ['strata-low','BEAN Onyx v27','Cave L1','strata','strata',{url:'play/Onyx-27.html?run=low&field=1&v=27finish3'},'Live',"Inspect the lift, pitch and release at the lower level."],
  ['strata-high','BEAN Onyx v27','Cave L2','strata','strata',{url:'play/Onyx-27.html?run=high&field=1&v=27finish3'},'Live',"Follow the upper placement and watch the clearances around the gripper."],
  ['strata-slot','BEAN Onyx v27','Classifier','strata','strata',{url:'play/Onyx-27.html?run=slot&field=1&v=27finish3'},'Live',"Check the transfer into the Classifier."],
  ['strata-gem','BEAN Onyx v27','Gemstone','strata','strata',{url:'play/Onyx-27.html?run=gem&field=1&v=27finish3'},'Live',"Follow the gripper at the top of the Cave."],
  ['strata-climb','BEAN Onyx v27','Low climb','strata','strata',{url:'play/Onyx-27.html?run=climb&field=1&v=27finish3'},'Live',"Inspect the hooks and lift at the low bar."],
  ['strata-summit','BEAN Onyx v27','Traversal','strata','strata',{url:'play/Onyx-27.html?run=summit&field=1&v=27finish3'},'Live',"Follow the climb between bars."],
  ['bio-intake','BioBean v6.7','Ground intake','biobean','biobean',{url:'play/inspect.html?inspect=biobean&rev=6.7&run=pair&auto=1'},'3.54 s','Follow two Seeds from the rigid pickup through the fixed receiver into separate metered pockets.'],
  ['bio-score','BioBean v6.7','Silo scoring','biobean-launch','biobean',{url:'play/inspect.html?inspect=biobean&rev=6.7&run=seed&auto=1'},'3.58 s','Raise the rear cassette from 4° to 37° and follow the Seed out of the flywheels.'],
  ['bio-door','BioBean v6.7','Barn Door scoring','biobean-stowed','biobean',{url:'play/inspect.html?inspect=biobean&rev=6.7&run=door&auto=1'},'1.82 s','Reverse the front belts while holding the second Seed in the rear pocket.'],
  ['bio-climb','BioBean v6.7','Barn climb','biobean-barn','biobean',{url:'play/inspect.html?inspect=biobean&rev=6.7&run=climb&auto=1'},'6.25 s','Lower the four crawlers, drive over the toe and hold on the Barn slope.'],
  ['bt-sprint','BioTurret R4F','Full-speed pickup','bioturret','bioturret',{url:'play/inspect.html?inspect=bioturret-r4&run=sprint'},'Two Seeds','Drive at full throttle through both entries and watch the second Seed queue behind the first.'],
  ['bt-motion','BioTurret R4F','Shoot on the move','bioturret-aim','bioturret',{url:'play/inspect.html?inspect=bioturret-r4&run=crossing'},'Two Seeds','Follow both Seeds through a half-speed crossing at 2.175 m/s. Watch the turret lead the Silo between releases.'],
  ...[['pair','Two Seeds',90,'Contact simulation'],['fold','Intake fold',0,'Joint preview'],['climb','Barn climb',0,'Joint preview']].map(([mode,label,a,time])=>['bt-'+mode,'BioTurret R4F',label,'bioturret-aim','bioturret',{url:'play/inspect.html?inspect=bioturret-r4&run='+mode+'&angle='+a},time,'Inspect the '+label.toLowerCase()+' sequence on the full R4F assembly.']),
  ['bt-hood','BioTurret R2','Powered hood','bioturret-aim','bioturret',{url:'play/inspect.html?inspect=bioturret&run=hood'},'Shooter bench','Watch the cam cycle through three stops, then follow the Seed across the driven entry and exit rollers.'],
  ...[['series','Four Seeds',180,'Contact simulation'],['single','Single pickup',0,'Contact simulation'],['hold','Hold and queue',-90,'Contact simulation'],['stall','Power loss',0,'Fault test']].map(([mode,label,a,time])=>['bt-'+mode,'BioTurret R2',label,'bioturret-aim','bioturret',{url:'play/inspect.html?inspect=bioturret&run='+mode+'&angle='+a},time,'Inspect the '+label.toLowerCase()+' sequence with the full R2 assembly.']),
  ['bt-fixed','BioTurret R2','Fixed fallback','bioturret','bioturret',{url:'play/inspect.html?inspect=bioturret-fixed&run=pair'},'Contact simulation','Retain the same intake and powered feed on rigid adapters.'],

  ['summit-climb','Lowline Summit H','High & medium climb','summit-lift','summit',{url:'assets/lowline/summit-h.html?run=high'},'Physics','Compare both heights, interrupt power or test a loss of grip.'],
  ['summit-shot','Lowline Summit H','Pickup & shot','summit','summit',{url:'assets/lowline/summit-h.html?run=feed'},'Physics','Test one to six Bubbles. Compare paired and alternating release through the 12 ft test opening.'],
  ['h2-climb','Lowline H2','Medium climb','h2-lift','h2',{url:'assets/robots/h2-climb.html',size:194210},'4.45 s','From alignment to 38 in clearance. Try Lost grip signal to check the winch inhibit.'],
  ['h2-shot','Lowline H2','Hopper & shot','h2','h2',{url:'assets/robots/h2-shot.html',size:200141},'9.65 s','Scripted six-ball pickup and shot with the lift stowed. Contact and jam behavior remain untested.'],
  ['c2-shot','Lowline C2','Pickup & shot','c2','capture',SECURE.files['Shot.html'],'9.65 s','Intake and shoot six balls at a selected pickup speed.'],
  ['h-shot','Lowline H','Hopper & shot','hopper','hopper',{url:'assets/robots/hopper-shot.html',size:184416},'9.65 s','Scripted six-ball cycle with aligned arrivals. Foam contact and jam recovery require testing.'],
  ['c2-climb','Lowline C2','Medium climb','hang','capture',SECURE.files['Climb.html'],'4.45 s','Watch the lift from alignment and try a missing grip signal.'],
  ['retention','Lowline C2','Ball retention','park','capture',null,'Interactive','Compare open and closed gates under braking.'],
  ...[
   ['pickup','Ground intake','Feed 1–96 balls in up to four lanes. Compare hopper-first and intake-first pressure, with or without pulse assist.'],
   ['burst','Four-wide burst','Watch three rows feed. Compare the final row with the wall held open and with the intake folding.'],
   ['full','Preloaded discharge','Choose a 36–60 ball study. Review net contact at frame zero and watch the intake controller respond to resistance.'],
   ['pass','Pass','The hood turns 10°. Check the actual exit direction and first landing.'],
   ['close','Hub shot','Track one ball from the roller bed through the primer and live hood into the hub.'],
   ['drop','Hopper handoff','Drop a ball onto the roller bed and follow the handoff to the primer.'],
   ['deploy','Deployment','Lower the intake and extend the sliding wall through its 11.6 in stroke.'],
   ['return','Fold and compress','Watch the intake lift through a 24° dwell before the wall sweeps the hopper.'],
   ['load','Fill and settle','Follow fuel moving through the pickup, then measure how many balls stay in the hopper, throat and intake.']
  ].map(([mode,title,description])=>[mode==='deploy'?'dumper':'dumper-'+mode,'Dumper F3',title,'dumper','reference',{url:dumperViewer+'?run='+mode+(mode==='pickup'?'&count=24&lanes=3':'')},'Interactive',description]),
  ['relay-shot','Relay','Pickup & shot','relay','relay',RELAY_DATA.files.shot,'Shot cycle','Watch the original raised conveyor feed both lanes.'],
  ['low-shot','Lowline','Pickup & shot','lowline','lowline',LOW.files.shot,'Shot cycle','Inspect the low deck and the original shooter.'],
  ['c-shot','Lowline C','Pickup & shot','lowline','climb',CLIMB.files.Shot,'9.65 s','Explore launch speed and feed recovery.'],
  ['c-climb','Lowline C','Clamp & lift','clamp','climb',CLIMB.files.Climb,'12 s','Inspect the original climb sequence.']
 ]
 const cadFiles={bioturret:{url:'play/bioturret-r4/step/manifest.json'},summit:{url:'assets/lowline/Lowline-Summit-H.step.gz'},biobean:{url:'play/BioBean-v6.7.step.json'},lowline:LOW.files.stowed,capture:SECURE.files['Stowed.step'],park:SECURE.files['Park.step'],climb:CLIMB.files.Stowed,relay:RELAY_DATA.files.stowed}
 const stepOf=id=>cadFiles[id]?.url||'assets/robots/'+id+'-Stowed.step.gz'
 return {dumperViewer,dumperStep,projects,clips,cadFiles,stepOf}
})()
