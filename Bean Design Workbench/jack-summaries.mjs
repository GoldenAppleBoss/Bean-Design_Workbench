import assert from 'node:assert/strict'

const snapshots={
  2023:{
    intake:'Silicone-covered dead-axle rollers and lightened 7075 sides. Distinct arm poses cover upright and fallen cones, cubes and station loading.',
    transfer:'Direct acquisition. Check actual cone center and wrist clearance while moving between pickup and placement.',
    scoring:'Two-stage telescope, shoulder and wrist. Inspect the carrier through the blocks, first-stage belt timing, cascade tension and hard-stop homing together.',
    drivetrain:'26 × 28 in MK4i base with a solid brass front rail. Keep the late 18T L3 competition gearing separate from the 12-motor IRI experiment.',
  },
  2024:{
    intake:'Under-bumper intake between narrow front modules. Drive tread wear allowed the lower roller to drag. Measure both ends under load.',
    transfer:'An S-bend and opposed vertical rollers feed the rotating assembly. A stationary rear drive sends power through a coaxial spool. Local grip changes reduced upward escape.',
    scoring:'Independent 2.5 in wheels on a common dead axle. The team confirmed a 118T double-sided belt in place of a stale 98T label. Repackage the launch principles for fixed chassis aim under BEAN rules.',
    drivetrain:'Front MK4n and rear MK4i in public code. Different steering ratios preserve the low note corridor. The team moved from L3+ to L2+ at Champs.',
    endgame:'The team separated climbing from shooter pitch after disabled-hold problems. High load and later stalls require independent verification.'
  },
  2025:{
    intake:'V3 at district championship and Worlds used separately powered vertical wheels and a horizontal X60 inside the wrist. Wall reach and horizontal coral grip drove successive changes.',
    transfer:'Four range sensors distinguish sideways and longitudinal coral. Check all-high and blocked readings against true pose. The shared wrist also handles algae.',
    scoring:'Low-pivot telescoping arm with shoulder-dependent extension compensation, two-stage cascade and relative encoder recovery. Verify settled rigging and carrier slack.',
    drivetrain:'MK4i through PNW district championship, prototype MK5 at Worlds. A 5.5 lb rear insert supplemented the reused brass bar. Recompute the hung attitude after ballast changes.',
    endgame:'Powered cage capture and passive latches move with the carriage. It starts high, then shifts aft to put the CG below the chain and clear the rear bumper.'
  },
  2026:{
    intake:'Blitz used twin four-bars. ReBlitz used a single pivot with 0.6 in billet plates and #35 deployment chain. Its two lower rollers changed to 1.25 in aluminum on chain while the protected front drive retained its belt.',
    transfer:'ReBlitz replaced the serpentine with a 15 degree floor, chamfered hopper and four-wide path. DCMP split floor and tower 3+1. Worlds drove the four motors together. Keep burst rate separate from cycle average.',
    scoring:'ReBlitz has a separate four-motor launch group, 4 in drum with corrected 1/16 in wall and 1.5 in hood rollers at twice drum RPM. Check loaded clearance to the auxiliary flywheel during turns.',
    drivetrain:'MK5n R2 on Blitz and MK5n R1 on ReBlitz. Separate the 27.5 × 27 in core, 27.75 × 27.5 in reported outside envelope and 22.25 × 21.75 in configured module centers.',
    controls:'Published code covers ReBlitz. Hopper and tower signals control preload. Recheck trigger position, power budget, late-match sag and loss of the hopper camera.'
  }
}
const gaps={
  2023:'Installed arm dimensions, revision-specific stop measurements, verified belt failure cause and event logs.',
  2024:'Full binder and as-built sections, motor mounting coordinates, loaded belt wrap and climber fault diagnosis.',
  2025:'Measured deflection, sensor calibration, rigging settlement bounds and instrumented cage clearance.',
  2026:'Original Blitz code, exact event-by-event configurations, independent full-cycle rates and loaded rotor deflection.'
}

export function refreshJack(r,review,notes,units) {
  assert.equal(r.team,2910)
  const {year}=r
  if(year===2026)r.robot='Blitz / ReBlitz'
  const release=notes.map(n=>n.source_url).find(url=>url.includes('/2910-cad-'))
  assert(release,r.id)
  r.primary=[...new Set([...r.primary,release.replace(/\/\d+$/,'')])]
  review.remaining_gaps=[gaps[year]]
  Object.assign(r.subsystems,snapshots[year])
  for(const [key,text] of Object.entries(r.subsystems)){
    const row=units.find(u=>u.id===r.id+':dossier:'+key)
    assert(row,r.id+' '+key)
    row.text=text
    row.source_urls=[...new Set([...r.primary,...notes.filter(n=>n.subsystem===key)
      .flatMap(n=>[n.source_url,...n.additional_sources])])]
  }
}
