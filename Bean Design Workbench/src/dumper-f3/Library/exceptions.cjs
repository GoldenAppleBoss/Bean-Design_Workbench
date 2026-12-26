'use strict'
// A link counts only when a catalog model or documented dimensional model
// supplies the occurrence. Keep fitted parts and unresolved envelopes visible.
const rules=[
 [/^pad[xy][PN]back$/, 'Plywood cut to the chassis and the cone-mount stand-off. The foam and mount have separate supplier records.'],
 [/^pad/, 'Team-sewn cover, seam, corner or number. The foam blank is listed separately.'],
 [/^(batlead|brin_|brout_|return_|patch_|branch)/, 'A segment of the proposed cable route. Determine length, termination and bend radius from the assembled electrical bay.'],
 [/^sb/, 'Quick-disconnect clearance model. Confirm the housing, keys and cable exit against the fitted battery harness.'],
 [/^bat.*(web|pull|end|wrap|pad)/, 'Battery restraint, pad or boot fitted around the battery case. Confirm insulation and retention with the chosen hardware.'],
 [/^bat/, 'Fold-drive attachment tied to the cassette and local frame geometry. Verify its load path.'],
 [/^panAngle/, 'Drilled drop bracket sized for the removable electrical pan. Its flange and hole pattern are specific to this frame.'],
 [/^[rl]\.(eye|lens)/, 'Through-beam sensor or aperture envelope. A matching sensor package and connector clearance remain to be confirmed.'],
 [/^pickup(?:$|\.)/, 'Segmented compliant pickup covering on the 1.25 in tube. Preserve the 2.75 in contact diameter and compression at the bumper.'],
 [/^drum_band/, 'Segmented shooter covering or separator. The 4 in outside diameter sets release speed. Check grip, retention and balance on hardware.'],
 [/^drum$|^[LR]endcap/, 'Thin-wall 3.79 in barrel and matching end geometry. Verify retention and balance of the completed drum.'],
 [/^[LR](pivot|bearing)/, 'Drum pivot stack with fitted sleeves. Verify bearing seats and retention in the available axial gap.'],
 [/^.*\.adapter$/, 'Motor pilot and reduction interface specific to this mechanism. The installed Kraken is listed separately.'],
 [/_gearbox$|_reducer$/, 'Gearbox packaging envelope. Choose a reduction and verify pilot, output and fastener clearances before fabrication.'],
 [/_track_.*pin/, 'Follower in a 0.146 in slot. The 0.110 and 0.140 in axial gaps require a fitted pin and retention detail.'],
 [/^front_|^feed_lip|^net_anchor|_top_tie|_anchor_tab/, 'Net edge, anchor or cross-member fitted to the sliding wall. Confirm the hook attachment and deployed tension.'],
 [/^Double_sided_5M|^Input_40T|^(Upper|Lower)_20T|^Idler_/, 'Tightly packaged double-sided hood drive. Check pitch path, wraps and shaft engagement together before ordering hardware.'],
 [/_sector|^[RL]10T|^trimsleeve|^trim\.|^hood_/, 'Hood-specific drive or bearing interface. Preserve the hood pivot, release gap and sector ratio.'],
 [/^[rl]t\.(pivot|cover)/, 'Trim support and axial retention sized to the hood bearing stack.'],
 [/^stripper|^apron|_ramp_lug|_apron_pin|_beam_|_stub[01]$/, 'Fitted bridge, guard or attachment in the folding intake. Its clearance follows the arm sweep.'],
 [/^kicker\.plug/, 'Turned end bushing to support the passive roller on a shoulder screw.'],
 [/_mount_foot|^[rl]t\.foot/, 'Raised bridge between the transverse MK5n module and the mechanism tower. Verify mounting lands at assembly.'],
 [/_primer_(stop|tail|stub)/, 'Shouldered primer interface. The shoulder and hex section share the motor, pulley and support stack.'],
 [/_sill|_stanchion|_saddle|_fold_base/, 'Station-specific support around the chassis, floor drive or fold pivots. Verify load transfer through the mounts.'],
 [/\.stop[01]$/, 'Urethane end stop. Actual compression and retention require a physical stop test.'],
 [/^Outer_guide/, 'Guide fitted to the feed and release path. Check deflection with a ball under load.']
]
module.exports=p=>{
 const match=rules.find(([re])=>re.test(p.id))
 if(!match)throw Error('Review unsourced occurrence '+p.id+' · '+p.label)
 return match[1]
}
