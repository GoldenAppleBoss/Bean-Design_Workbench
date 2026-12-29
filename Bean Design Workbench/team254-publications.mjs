import assert from 'node:assert/strict'

// The 2026 binder appeared in the original reveal thread after the first review.
// Keep the earlier forum publication and the event-specific floor account.
const overload = {
  id:'d79faa432de8a934fa',robot_id:'2026-254',title:'OVERLOAD | 2026 Technical Binder',
  url:'https://media.team254.com/2026/12/c0cb3d22-2026-technical-binder.pdf',
  sha256:'d79faa432de8a934fa2f59aff6b60bf07307761fb7d516817fd308d283b38ffc',
  bytes:2427178,format:'pdf',pages:28,reviewed_pdf_pages:[12,13,14,15,16,17,20,21,22,25],
  figure_pages:[13,16,17],status:'technical_sections_reviewed',
  review_scope:'Selected drive, intake, hopper, feeder, launcher, Alpha, autonomous and vision sections. Verify the relevant event before using a drawing.',
  discovery_url:'https://www.chiefdelphi.com/t/team-254-presents-overload/516252/179',
  identity_basis:'Team release in the Overload thread, matching PDF title and robot.',
  publication_kind:'technical_binder_or_brief'
}

const updates = {
  2023:{
    drivetrain:'Modified Mk4i L3, 26 in square rails, 26.5 in outer frame and two low steel ballast pans. The front rail was strengthened after loading impacts.',
    intake:'Separate rack-driven cube intake and articulating cone and cube claw. Check both rack phases after corner contact.'},
  2024:{
    drivetrain:'Mk4i L3 on a 27 in square base. Deep rails lower the pan. Threaded inserts carry module clamp load.',
    scoring:'The second launcher has a separate staging drive, independently driven top and bottom wheels and sector-driven hood. The original robot used a turret. Compare a chassis-aimed layout for BEAN.'},
  2025:{
    drivetrain:'X2i 10T X1 with wider tires on a 29.5 in square frame. Short cycles favored acceleration.',
    intake:'The floating front roller can collapse. The team revised foam, belts, tread and attack angle. Verify the finished core and ratios by revision.',
    transfer:'A cam stop locates coral after sensor overshoot. Check release timing, reverse L1 routing and the raised wrist path.'},
  2026:{
    drivetrain:'Enclosed MK5n 11T R1 on a 25 × 29 in base. Front module orientation clears the powered floor. A UHMW skid protects the pocketed pan.',
    scoring:'A four-wide launcher uses four X60s, a faster steel flywheel and an X44-driven hood. Motor bodies face inward behind the guide. Check the outboard belt, camera and guard envelopes separately.',
    endgame:'The team reports removing the planned climber and reinvesting weight in intake strength. Do not infer a fitted climber from the rear plate.'}
}

export function refreshTeam254(db,packet,r,audit,review,notes,units) {
  if(r.id===overload.robot_id){
    r.robot='OVERLOAD'
    r.primary=[...new Set([...r.primary,overload.discovery_url,overload.url])]
    r.coverage.drivetrain='documented synopsis'
    r.tags=r.tags.filter(x=>x!=='climb')
    r.binder_source_ids=[...new Set([...r.binder_source_ids,overload.id])]
    audit.reviewed_source_ids=[...new Set([...audit.reviewed_source_ids,overload.id])]
    audit.interpretation='The team linked the official technical binder in reply 179. Keep the earlier floor discussion for separate event revisions.'
    const old=db.binderSources.find(x=>x.id===overload.id)
    if(old)assert.equal(old.sha256,overload.sha256)
    else db.binderSources.push(overload)
  }
  if(r.year===2025)review.remaining_gaps=[
    'Reconcile the published constants with the exact event hardware, including wrist sector, intake, indexer and winch.',
    'Event failure logs and measured funnel and climb performance remain open.'
  ]
  for(const n of notes){
    if(!n.binder_id)continue
    const b=db.binderSources.find(row=>row.id===n.binder_id)
    assert(b && b.robot_id===r.id && n.additional_sources.includes(b.url),n.id)
    assert(n.pdf_pages.length && n.pdf_pages.every(i=>Number.isInteger(i)&&i>0&&i<=b.pages))
    assert.deepEqual(n.page_references,n.pdf_pages.map(pdf_page=>({pdf_page,url:b.url+'#page='+pdf_page})))
    b.reviewed_pdf_pages=[...new Set([...b.reviewed_pdf_pages,...n.pdf_pages])].sort((a,b)=>a-b)
    if(b.id==='1b0b189d42a421199e')b.figure_pages=[...new Set([...b.figure_pages,11,16])].sort((a,b)=>a-b)
    if(!packet.technical_publications.some(x=>x.id===b.id))packet.technical_publications.push(b)
  }
  packet.technical_publications=packet.technical_publications.map(b=>
    db.binderSources.find(x=>x.id===b.id)??b)
  Object.assign(r.subsystems,updates[r.year])
  for(const [name,text] of Object.entries(r.subsystems)){
    const row=units.find(u=>u.id===r.id+':dossier:'+name)
    assert(row,r.id+' '+name)
    row.text=text
    row.coverage=r.coverage
    row.source_urls=[...new Set([...r.primary,...notes.filter(x=>x.subsystem===name)
      .flatMap(x=>[x.source_url,...x.additional_sources])])]
  }
}
