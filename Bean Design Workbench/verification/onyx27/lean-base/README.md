# Onyx base mass reduction

The affected occurrences come from Onyx 27 at `2f1e7cfedf37bc0d9ffa26b31fe18d01dfae9694`. Use the same environment as the sibling `lean-step` tools. From this directory, point REPO to the Workbench package within the checkout and use a new scratch directory for OUT.

```sh
python build.py REPO OUT
python check.py OUT
```

The builder extracts the original native occurrences from that commit, applies their assembly placements, exports and reimports 82 single-solid STEP replacements, and preserves the two electronics ladders as stock-only changes. The resulting `OUT/manifest.json` is one input to the common STEP and viewer packer. `OUT/metrics.json` reports native volumes, specified densities and modeled masses. The separate robot mass ledger includes the other subsystems, vendor assembly weights and their exclusions.

## What changed

These reductions compare the changed parts against their previous dry-mass ledger entries. They precede corrections to other mass estimates. Unchanged vendor motors, modules and the uninterrupted four chassis rails keep their positions. Existing display finishes are inherited.

| Area | Approximate reduction | Interfaces retained |
| --- | ---: | --- |
| A01 | 2.642 lb | Perimeter rails, latch footprints, battery seats, strap returns, all 44 floor holes and eight tray holes or slots |
| A02 | 0.552 lb | Original motor and gearbox datums, pilots and fastener axes |
| A03 | 0.689 lb | Seven guides unchanged, controller mounting strips and deck hardpoints |
| A04 | 3.127 lb | Shield outline, six sleeve axes on each side, complete stack depth, outer washer seats |
| Total | 7.010 lb | 84 occurrences |

### Floor and battery tray

Mould the bellypan with a continuous .012 in web in the free bays, .032 in lands and integral .056 in wide ribs. Keep the lower mould face fixed. Use insulated carbon/epoxy at a cured assembly density of 1,650 kg/m³. Use a glass electrical veil on the tray and electronics ladders and budget 1,700 kg/m³ including resin and isolation. Co-cure the grid, build up the lands with local plies and isolate metal contact and all trimmed edges. Preserve full depth at strap slots and bearer lands. Check insulation and verify the strap path with the battery fitted. The tray supports both electronics riser pairs and the distribution hub.

The center-to-center bearing span of the tray is 8.70 in. The stiffeners extend 7.70 in between full-depth end pads. The local estimate treats their ends as supports, uses the two .120 × .235 in vertical webs alone, assumes 70 GPa along each and applies a 14 lbf static point load at midspan. It predicts .051 in sag against .114 in vertical clearance. Check end-pad compliance, the strap supports and a 70 lbf horizontal battery restraint load physically. The 5g case acts horizontally at the bumpers.

The gridded floor's representative 3.6 in strip has approximately 4.17 times the bending stiffness of a plain .032 in aluminum strip at the same 70 GPa laminate target. This strip calculation excludes interruptions, local buckling and joint slip. A 780 lbf load entirely reacted by seven equally loaded .125 in rivets would require 27.9 ksi nominal bearing at the .032 in lands. Coupon-test the actual hole and backing stack and verify the real reaction distribution before accepting the floor.

### Drive and fastening

Machine the paired adapter and setback from 6061-T6 with the same .470 in spine, .980 in circular register land and .150 in transitions. Preserve the .756 in central through-bore, both .201 in clearance bores and axial stack. The 10 N·m demand screen conservatively uses the smaller 1.375 in bolt circle, the .140 in plate and 5g transverse inertia on a 1.2 lb motor. It gives 2.53 ksi nominal bearing and 1.79 ksi net tension. Check screw engagement, preload, slip, shaft alignment and motor temperature over a full duty cycle because the contact area is smaller.

The sixteen latch blocks require machined 7075-T651. Use a 3/4 in plate blank. The [Kaiser mechanical limits, Table 7.2](https://online.kaiseraluminum.com/depot/PublicProductInformation/Document/1010/Kaiser_Aluminum_Sheet___Plate.pdf#page=21) give 68 ksi minimum yield for this thickness. Preserve the blind pilot, blend the boss roots, isolate the joint and avoid welding. For a 156 lb gross sensitivity case, placing the entire 5g net inertia on four equal shoulder pins gives 195 lbf each. Applying this at the pin tip with a .840 in arm and treating the blind pilot as a through-bore gives 39.5 ksi nominal boss bending. The ratio to yield is 1.72. This screen omits stress concentrations, unequal sharing and actual bumper compression. The original pin retention, rail rivets, attachment of the blocks and the complete bumper need proof testing. Peak external bumper force can exceed net chassis inertia.

### Transfer and electronics

Keep both channels, both entry flares, both containment rails and the turnover roof unchanged. Full running surfaces alone proved insufficient to preserve every pickup time. Keep the bearing seat and mating face in each aluminum bearing plate. Controller windows leave the two hook-and-loop strips on full-height lands. Check harness strain relief, carrier bond, shock deflection, roller clearances and local heating under load.

### Shield layup

From the robot outward, use a .009 in spread-tow carbon/epoxy face, .239 in bonded foam layer, .009 in second face and .003 in printed protective PET including its adhesive. The full stack remains .260 in. Machine twelve .239 in long aluminum sleeves using the original bores. Inspect sleeve fit, panel mounting threads and actual back support. The sleeves control crush across the core. They do not establish thread engagement in the frame.

Specify high-modulus thin plies in both principal directions with balanced bias reinforcement and mirror the layup across the core. Require a coupon modulus of at least 95 GPa along both principal face axes at 1,650 kg/m³ cured. [Toray M46J](https://www.toraycma.com/wp-content/uploads/M46J-Technical-Data-Sheet-1.pdf#page=1) is a candidate fiber system. Its longitudinal data alone cannot validate the finished laminate. [Evonik ROHACELL 51 IG-F](https://products.evonik.com/assets/35/99/ROHACELL_Sports_01_2020_EN_243599.pdf#page=3) has nominal density 52 kg/m³. Budget 72 kg/m³ for the bonded core layer, which allows about 61 g/m² per interface for resin uptake and bond film. Trim the foam for the cured bond thickness. Budget 1,430 kg/m³ for the printed layer.

Using 69 GPa for aluminum and 2.4 GPa for the prior fully bonded polycarbonate facing gives a required face modulus of 89.04 GPa for equal bending stiffness. The 95 GPa specification gives a ratio of 1.067. This is a section comparison. A panel under its own 5g inertia across two assumed 10 in reaction lines gives .87 psi average core shear. Verify actual adhesive, core shear compliance, fastener pull-through, panel attachment, puncture and impact protection on representative panels before use.

## Evidence and verification limits

The existing-design preflights used the Workbench decision tree and the following records.

- `study6-2025-2481:construction` and `architecture-2023-1746-owner-note:construction` informed the choice to retain the ring-contact surfaces while pocketing the backs.
- `physical-2026-604-service:construction` and `history-2019-2910-note-1:construction` informed the removable guard and service access trade.
- `review:2019-2910:mechanism:1` and `review:2023-1727:mechanism:1` informed the choice to keep the existing four-module chassis, vendor drives and bumper envelope.

Those records supplied precedent only. Their geometry lookups did not provide matched local STEP assets. Every edited profile comes from the pinned Onyx model. The builder checks the complete running-face intersections and transfer envelopes. The independent reimport check verifies the edited solids, actuator bore patterns, sleeve clearance and occupied envelopes next to the raised floor ribs and tray. The local calculations depend on the stated material, support and load assumptions. They cannot certify a collision, the joints or a finished robot weight. Weigh the actual parts, include all adhesive and any added isolation or fastening hardware and repeat the installed checks with the complete mechanism.
