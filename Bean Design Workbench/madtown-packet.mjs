import assert from 'node:assert/strict'

// Seed an unranked packet once. The regular refresh owns notes, citations and version groups.
export function addMadTownPacket(db,tree,notes) {
  const id = '2026-1323', year = 2026, team = 1323
  const path = 'agent/robot_packets/'+id+'.json'
  if (tree[path]) return
  assert(notes.length && notes.every(n=>n.robot_id===id),'Expected 2026 MadTown notes')
  for (const key of ['robots','binderAudit','dossierReviews','evidenceCoverage'])
    assert(!db[key].some(row=>(row.robot_id??row.id)===id),'Partial 2026 MadTown record in '+key)

  const primary = [...new Set(notes.map(n=>n.source_url))]
  const urls = [...primary,...notes.flatMap(n=>n.additional_sources)]
  const post = suffix => {
    const url = urls.find(s=>new URL(s).pathname.replace(/\/$/,'').endsWith(suffix))
    assert(url,'Missing Chief Delphi post '+suffix)
    return url
  }
  const adapter = post('/522040/3'), discussion = post('/523445/1')
  const drive = post('/523470/2'), hopper = post('/518320/22')
  const scope = 'Provisional supplemental case outside the ranked cohorts. No EPA or event configuration assigned.'
  const limits = [
    'The team account covers motor wiring. Community descriptions of a DYE rotor, turret and shot blocker remain unverified.',
    'The 2025 machine provides no dimensions, ratios or installed hardware evidence for 2026.'
  ]
  const subsystems = {
    drivetrain:'Torrance suggests reshaped WCP X2i plates for a trapezoidal layout. Module identity, plate profiles, reduction and wheelbase remain unverified.',
    intake:'Observers describe an intake-mounted shot blocker. The joint, roller locations, span and bumper interface remain unverified.',
    transfer:'Alex_Y suggests hopper expansion costs clearance. The community also mentions a DYE rotor. Expansion travel, feed layout and loaded throughput remain unverified.',
    scoring:'The community mentions a turret and shot blocker. Shooter motor locations, launch geometry and protection remain unverified.',
    endgame:'Climbing hardware, load path and operating sequence remain unknown.',
    controls:'R.C reports using motor adapter boards on every motor on two 2026 robots and describes upstream strain relief.'
  }
  const analysis = 'Support the harness before the adapter. Check connector access and slack at both travel limits, then log communication faults after motion and service.'
  const audit = {
    robot_id:id,year,team,epa_rank:null,status:'primary_source_review_no_verified_binder',
    search:{},additional_searches:[],reviewed_source_ids:[],technical_note_ids:[],candidate_attempts:[],
    interpretation:'Selected Chief Delphi posts only. No technical binder verified in this review.',
    exhaustive_binder_discovery:false,every_competition_version_certified:false,physical_study_ids:[]
  }
  const robot = {
    id,year,team,robot:'MadTown 2026',team_name:'MadTown Robotics',game:'REBUILT',
    primary,architecture:'Motor wiring account with unresolved whole-robot geometry.',
    subsystems,versions:[...new Set(notes.map(n=>n.version_label))],analysis,limits,deep_context:'',
    images:[],source_post_count:0,cad_code_links:[],epa_rank:null,epa:null,epa_pre_champs:null,epa_breakdown:{},
    coverage:Object.fromEntries(Object.keys(subsystems).map(k=>[k,k==='controls'?'partial / unresolved detail':'unverified'])),
    version_audit:limits[1],strict_acceptance:'provisional · selected posts only',selection_scope:scope,
    source_ids:[],tags:['wiring','service access'],binder_source_ids:[],binder_audit:audit,technical_note_ids:[],
    evidence_coverage_path:'data/evidence_coverage.jsonl'
  }
  const review = {
    robot_id:id,review_date:'2026-12-29',source_reviews:[],
    whole_robot_explanation:scope+' '+limits[0],
    piece_flow:['Acquisition, storage, metering and release need a continuous source-backed path before reuse.'],
    packaging_and_motion:analysis+' To evaluate the observer reports, sweep the steering assemblies against the actual chassis outline and measure route clearance with storage stowed, expanded and loaded.',
    // Only the team-reported interface merits a retrievable mechanism record.
    subsystems:[{
      name:'Motor wiring and strain relief',construction:subsystems.controls,
      operation:'An upstream support takes cable load before it reaches the adapter.',
      team_rationale:'The post describes the installation. No controlled comparison is established.',
      engineering_analysis:'A support too close to a moving joint can pull on the connector at full travel.',
      interfaces:'Harness support, service loop, motor adapter and connector access.',
      service_and_failure_modes:analysis,
      unknowns:'Exact attachment geometry, vibration exposure and measured fault rate remain unknown.',
      source_urls:[adapter]
    }],
    revisions:[],transferable_principles:['Check strain relief across the complete motion and removal paths.'],
    disconfirming_conditions:['Rework the harness if motion tensions the plug or motor replacement damages the support.'],
    remaining_gaps:limits,recommended_images:[]
  }
  const locators = {intake:[post('/521574/3')],drivetrain:[drive],transfer:[hopper,discussion],scoring:[discussion],controls:[adapter]}
  const coverage = Object.entries(subsystems).map(([subsystem,summary])=>{
    const wiring = subsystem==='controls'
    const links = locators[subsystem]
    const unknown = {state:'unknown',value:null,reason:'No verified detail in the reviewed posts.'}
    return {
      robot_id:id,subsystem,assessment:'supplemental_thread_review',
      evidence:{
        synopsis:wiring ? {state:'partial',value:summary,reason:'Team account of wiring only.'} : unknown,
        construction:unknown,operating_sequence:unknown,interfaces:unknown,packaging:unknown,
        useful_image_inspected:unknown,parameters:unknown,version:unknown,
        source_locator:links ? {state:'supported',value:links,reason:wiring?'Team reply.':'Community leads only.'} : unknown,
        remaining_unknowns:{state:'supported',value:wiring?review.subsystems[0].unknowns:summary,reason:'Scope of this review.'}
      }
    }
  })
  const packet = {
    schema_version:'1.0',id,year,team,corpus_status:'provisional_research',
    required_reading:['docs/game_2026.md','docs/AGENT_GUIDE.md','docs/TECHNICAL_EVIDENCE_GUIDE.md',
      'docs/1833_DESIGN_DOCTRINE.md','docs/DESIGN_REVIEW_PROTOCOL.md','docs/1833_PLAIN_LANGUAGE_AND_PHYSICAL_DESIGN.md',
      'docs/1833_SOLO_RP_AND_DECISION_ECONOMICS.md'],
    path_base:'corpus_root',dossier:robot,technical_notes:[],published_parameters:[],technical_publications:[],
    publication_version_groups:[],context_documents:[],images:[],physical_studies:[],interface_ports:[],
    mechanism_revisions:[],architecture_cases:[],architecture_research_ledger:[],evidence_coverage:coverage,
    binder_audit:audit,claim_ids:[],
    retrieval_contract:{read_game_first:true,read_entire_note_before_using_one_claim:true,unknown_is_not_absent:true,
      source_reports_are_not_independent_tests:true,whole_robot_context_required:true,cross_team_compatibility_verified:false},
    source_review:review
  }
  tree[path] = Buffer.from(JSON.stringify(packet))
  db.robots.push(robot)
  db.binderAudit.push(audit)
  db.dossierReviews.push(review)
  db.evidenceCoverage.push(...coverage)
}

// Keep browser summaries and the offline dossier index aligned with the reviewed notes.
// Older publication and mechanism records keep their own source boundaries.
export function refreshMadTownSummary(robot,review,notes,units) {
  const changes = {
    2023:{
      drivetrain:'R.C identifies Swerve X at Hopper. Compare the separate practice and offseason drivetrains before using sprint times.',
      scoring:'The vertical elevator uses a continuous belt tensioned at both ends. Horizontal reach uses chain drive and cascade rigging. Both axes position the articulated claw.'},
    2024:{
      drivetrain:'A rectangular chassis shares side plates with the hanger and lateral funnel roller mounts.',
      transfer:'A cover, printed ramp, polycarbonate guide and live and dead axle feeder rollers limit distortion before the shot.',
      scoring:'A single pitch gearbox, transfer tube and sector gear align the low rear pivot. Independent motors set left and right launch speeds. Check the shared amp path.'},
    2025:{
      intake:'A roughly 20 in coral collector uses upper flex wheels and a lower traction tube. The separate algae pickup shares roller power, so either jam can affect both.',
      drivetrain:'A 28 in square frame combines elevator-side X2i and intake-side X2t modules. The upper module plate participates in the structure.',
      transfer:'The centered coral can score at L1 or transfer to the claw. Check orientation, sensor sequence and roller state before moving the wrist.',
      scoring:'A rotating lift and differential wrist present coral front or back for L2 through L4. The 3 in front wheels stop during reorientation and spin for release. The lift also reaches into the barge for algae placement.'},
    2026:{}
  }
  if(robot.year===2024) {
    review.remaining_gaps=['Earlier competition revisions, sensor positions, pivot coordinates, launcher setpoints and loaded chain path.']
    review.revisions=['The 2024 championship interview captions describe this package. Earlier installed states remain unresolved.']
  }
  if(robot.year===2025) {
    review.remaining_gaps=['Full event geometry, absolute calibration values, fault handling code and measured climb retention under damage.']
    const revision='R.C describes suction removal, claw changes, a 2910-inspired hanger at the second event and further robustness changes for championships.'
    if(!review.revisions.includes(revision))review.revisions.push(revision)
  }
  for(const [subsystem,text] of Object.entries(changes[robot.year])) {
    robot.subsystems[subsystem]=text
    const row = units.find(x=>x.id===robot.id+':dossier:'+subsystem)
    if(!row) {
      assert.equal(robot.year,2026)
      continue
    }
    row.text=text
    row.source_urls=[...new Set([...robot.primary,...notes.filter(x=>x.subsystem===subsystem)
      .flatMap(x=>[x.source_url,...x.additional_sources])])]
  }
}
