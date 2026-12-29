import assert from 'node:assert/strict'

const revisions = {
  2023: {
    intake:'Three silicone-covered polycarbonate rollers. The two front rollers pick up upright cones. The rear retains cubes. Early clamped cross tubes twisted and lost edge pickup.',
    transfer:'Direct grip on a wristed arm. Braces maintain guide contact as the mast extends. Check rack and cable travel under load.',
    scoring:'Continuously rigged three-stage lift with opposed lines and a separate 240:1 competition arm pivot. Keep the 144:1 beta separate.',
    drivetrain:'26 in square MK4i chassis, covered modules, low rear battery and 1/8 in side rails after impact damage. The code wheelbase is 20.75 in.'
  },
  2024: {
    intake:'After the under-bumper Beta trial, the competition build used over-bumper pickup with reinforced polycarbonate, 7075 wrists and a front-right gearbox driving both sides.',
    transfer:'The indexer stages a note before the rear shooter or elevator route. Beam-break waits coordinate transfer. The indexer opens on the shooter axle for service.',
    scoring:'Single-sided angled shooter with three reported shooter motors and a revised supported pinion. The team flagged unequal plate gaps as a CAD error. The single-stage elevator serves amp and trap.',
    drivetrain:'26 in square MK4i chassis with a 1/16 in solid pan, 1 in square tubes at the module interface and four low climb and elevator motors. Check intake fastener access separately from swerve access.',
    endgame:'Wide chain hook works with the elevator rollers to climb and present a trap note. Verify loaded geometry before reuse.'
  },
  2025: {
    intake:'Full-width four-bar folds inward under frontal contact. Bottom roller foam sits between silicone layers over a polycarbonate tube. Upright coral caused local damage and permanent set.',
    transfer:'Ramp and funnel align coral for two internal grip wheels. The removable indexer floor changed to a positive pivot after detachment. Access to the pan can still require disassembly.',
    scoring:'Two-stage continuous lift, shared coral and algae wrist, measured offsets for mast play and startup calibration for backlash. Account for tube flex separately.',
    drivetrain:'26 in square WCP X2t chassis, 1/16 in pocketed electronics pan and separate 5/16 in pocketed 7075 lift stop.',
    endgame:'Guide wings, powered deep cage centering and latches. Team and code confirm 36:1 competition reduction. The reported 125:1 CAD value was erroneous.'
  },
  2026: {
    intake:'Full-width slapdown with two pickup motors and separate X60 deployment. A 2 in carbon roller, 1.25 in kicker and sleeved guides prevent return. Crash bar, replaceable cheeks and strengthened wrist stops protect the intake.',
    transfer:'Pinned pivoting floor with five tube rows and three flex rows. A separate feeder and active backing accelerate fuel into the J-shaped tunnel. The later tunnel removed the wooden backer.',
    scoring:'Season page reports a 3.5 in aluminum drum with grip tape, four X60s driving drum and hood rollers and separate X44 pitch via jackshaft. Preserve the steel-drum interview separately. Confirm exact event configuration.',
    drivetrain:'27 in square MK5n frame with a 1/16 in pocketed pan, skid strips and 0.090 in replacement side rails at narrowed climber slots. The configured module centers span 21.75 in.',
    controls:'Operator commands coordinate hopper motion and feed readiness. Separate alignment timeouts from verified aim. Eight swerve and 13 mechanism assignments exceed the BEAN design cap if copied.',
  }
}

export function refreshCitrus(r,review,notes,units) {
  assert.equal(r.team,1678)
  const year=r.year
  if(year===2024)r.robot='Nik'
  if(year===2026)r.robot='Limestone'
  const summary='https://www.citruscircuits.org/'+year+'-robot'
  r.primary=[...new Set([...r.primary,summary])]
  if(year===2025)review.remaining_gaps=['Exact installation dates, roller material grade, independent as-built sections and loaded travel measurements.']
  Object.assign(r.subsystems,revisions[year])
  for(const [key,text] of Object.entries(r.subsystems)){
    const row=units.find(u=>u.id===r.id+':dossier:'+key)
    assert(row,r.id+' '+key)
    row.text=text
    row.source_urls=[...new Set([...r.primary,...notes.filter(n=>n.subsystem===key)
      .flatMap(n=>[n.source_url,...n.additional_sources])])]
  }
}
