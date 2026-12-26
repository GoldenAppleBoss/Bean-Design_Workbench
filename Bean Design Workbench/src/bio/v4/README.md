# BioBean v4 · Team 1833 · beforeCore

The current design carries two broadside Seeds. It uses a 28-inch frame, a folding ground intake, a fixed front index and a tilting rear launcher. The rear pocket feeds the Silo and the front pocket reverses toward the Door. Two synchronized crawler pairs climb the Barn. This is a CAD and simulation release. No hardware validation is implied.

![Pickup configuration](../../../dist/assets/robots/biobean.png)

## Design and sourcing

The package has 1,274 selectable occurrences and 1,730 placed solids across eight systems. The [occurrence BOM](../../../dist/play/biobean4.csv) identifies the source, treatment, quantity of solids and fitted location group for each. The [59-product register](product-index.csv) consolidates the 914 supplier-linked occurrences. It counts installed units and cuts before stock nesting or pack rounding. The [custom register](exceptions.csv) covers all 360 remaining occurrences in 110 groups. Examples include the cut webs, trusses, guide liners, keyed interfaces, machined spacing hardware, shields, bumper fabric and lettering.

- [Supplier manifest](sources.json) connects FRCDesign family IDs and Onshape references to specific supplier models. The 45 distinct downloadable geometry files are hash checked before conversion. The belt paths use supplier dimensions and omit molded teeth. The ZUSA-HT-2438 silicone tube uses published dimensions and has no FRCDesign ID. Stock, fastener pack counts and availability require review before ordering.
- MK5n A and B leave more transverse room for the magazine than the MK5i. The compared corner envelopes were about 190 × 159 mm and 188 × 188 mm respectively. Each [SDS module](https://www.swervedrivespecialties.com/products/mk5n-swerve-module) uses ten external solids split into a fixed unit, steering fork and wheel. The Parasolid import repairs edge trims. The drive X60 port head is removed per SDS assembly step 26. Follow the matching SDS instructions for port sealing. Account for four internal azimuth sensors and magnets separately. The sealed vendor exteriors omit these internals. The SRX Mag Encoder reference is 15-697867, library family 9214a021-d18d-4fed-869c-df9a8061b225.
- WCP stock includes four 495.30 mm drilled 2 × 1 rails with 5.08 mm corner bevels, rounded hex shafts, rollers, foam and 53 routed timing belts. The stretch-core flex wheels use the supplier's free shape. Their bore overlaps the shaft in the undeformed STEP. Confirm compliance on the actual WCP-1281 and WCP-1361 cores. The cut silicone needs a bond and slip test.
- Seven X60s and thirteen X44s occupy all twenty high-current channels. Eight drive the swerve. The remaining twelve cover the fold and intake, two indexers, one mechanically reversed rear meter, two flywheels, pitch and four Barn drives. Ten PlanetaryX kits have eighteen reduction stages. The four CAD groups of each kit count once in the product register. The X60 exterior repair omits invalid internal voids. The exposed cartridge rotors are clocked independently of the housings. The main breaker is sewn and capped, and the PDH omits terminal internals.
- Actual sensor and camera models replace the former envelopes. Route and protect power, CAN and camera harnesses before cutting metal. Validate the three ToF sightlines against real foam. Final securing hardware, internal sensor installation, bearing retention, current protection and the wire mass budget need a physical review.

## Verification

| Check | Result and interpretation |
| --- | --- |
| Dimensions | 866.2 mm square over the cover edges, 705.0 mm tall stowed. The nominal 60.46 kg includes bumpers and battery. Estimated stowed CG is 210.9 mm above the carpet and yaw inertia is 5.978 kg·m². [Dynamics](dynamics.json) samples pitch and fold separately for Playground. |
| Connectivity | [Six poses](connectivity.txt) each produce one connected component at a 0.13 mm surface allowance. The [graph](connections.json) indexes the ordered BOM from zero. This verifies proximity of occurrences, including multi-solid vendor groups. It cannot establish load-bearing joints, supplier internals or fastener preload. |
| Moving hardware | [61 poses per motion](motion-screen.txt) for fold, pitch and carrier motion. Remaining cross-link reports concern output sockets, the pitch race, journals and bearings. The [static screen](static-screen.txt) includes mating surfaces, threads, press fits and potential interferences. The triangle filter uses 0.999 coordinate scaling and 0.22 mm overlap screening. [Selected solid intersections](checked-fits.txt) check critical pairs in mm³. [Cartridge checks](cartridge-screen.txt) include deliberately misclocked comparisons. Only the 180° socket and −18° relative coupling settings apply. |
| Steering | [Four placements and 720 steering samples](swerve-screen.txt) give 3.70 mm minimum wheel-to-rail and 10.75 mm fork-to-rail clearance. The limiting X60 housing-to-rail gap is 0.58 mm and motor-to-motor is 0.87 mm. Check both against actual rail straightness, screw heads, port sealing, cable bend radius and tolerance stack. |
| Barn | [611 route samples](route-clearance.csv) over 6.10 s give 3.46 mm minimum rigid clearance and 0.078 mm peak gap in the prescribed contact model. Four 550 mm loops use twelve 30T pulleys. The 80:1 stages and 68:28 external gears give 194.29:1 total lift reduction. The nominal 36.87° ramp requires peak friction coefficient 0.911 versus an assumed 0.95. A steep, dusty or worn surface can defeat the climb. |
| Loads | The [nominal](mechanism-loads.json) and [adverse](adverse-loads.json) motor screens pass the assumed voltage and current bounds at 0.95 s fold and 0.70 s pitch. The adverse calculation uses 6 kg extra mass, 9.5 V, 65% load share and 88% efficiency per stage. These runs do not resolve breaker trips, harness loss, impact, fatigue, or simultaneous load. No mechanical lock is credited. The lift and track need powered holding torque. Check power-loss recovery, heating, shaft and tooth stress and static hold under restraint before a free climb. |
| STEP | The [hierarchy audit](step-verify.txt) traverses each occurrence to its solid definitions. The browser reassembles the compressed volumes and the automated transfer test compares the complete SHA-256 with the [manifest](../../../dist/play/BioBean-v4.step.json). |

## Seed handling and limits

The grippy sleeve drives the Seed under the upper runs. The staggered Rise and Bend lanes break end-on symmetry. The flared liners taper from 130 to 109 mm high between X = 560 and 580 mm. They guide the long axis across the robot without a powered wrist. The handoff uses a 4° rail and a 33° rear pivot. Intake, launch and climb gates prevent incompatible simultaneous motion. The shot model inherits chassis translation and rotation and tests the opening after free flight. The nominal 254 × 147.32 mm, 170 g Seed, foam compliance, slip and drag are estimates.

The 2D [sagittal audit](metrics.json) reports 0.217 mm minimum overlap per side. Including the actual lateral belt gaps in Playground reduces that to about 0.082 mm per side at the split. Peak squeeze is 19.63 mm. At a 20 mm assumed limit, the strict sampled continuous-contact window is only about 147.16–147.69 mm. A 1 mm smaller section loses opposing contact over about 3.7 mm. A 1 mm larger section needs roughly 20.63 mm squeeze. The 124.46 and 170.18 mm bounding cases fail for opposite reasons. The nominal rear handoff includes an 8.93 mm free span with about 0.49 mm modeled gravity drop. A successful simulated transfer does not establish repeatability across foam lots.

Before fabrication, measure real Seed sections and a force-versus-compression curve. Fixture the meter and magazine together and test end-on, oblique, wall, worn and double-feed cases. Measure the catch at the flywheels. Revise roller centers or backing for the measured distribution if it exceeds the screened window. Check the envelope, weight and extension against the event rules with the actual build.

## Reproduce

Use Python 3.12 from this folder with several GB of scratch space. The isolated Parasolid converter prevents two incompatible OCP builds from loading together. The vendor downloads are pinned. An upstream change requires review. Use a clean cache after changing geometry or supplier revisions. Coordinates are millimetres, X forward, Y left, Z up. The STEP placement rotates −90° about Z.

```sh
python -m pip install -r requirements.txt
python -m pip install --target xt_deps --no-deps parasolid-kit==0.4.3 cadquery-ocp-novtk==7.9.3.1.1
python restore.py
python restore.py --check
python build.py
python connectivity.py .13 sweep
python check.py
python check.py all
python samples.py
python cartridge_check.py
python audit_mk5n.py
python audit.py
python dynamics.py
python loads.py
python loads.py --mass-extra 6 --bus 9.5 --share .65 --stage .88
python release.py stowed pack
python catalog.py
python step_audit.py BioBean-v4.step
python lod.py
python publish_assets.py . ../../../dist/play
```

The exact STEP hash varies with export timestamps. Run `python render.py` and `python thumbnails.py` for the stills with a working VTK backend. Headless renders used VTK 9.4.2 in a separate path. The inspector and match use the same joint origins. Reconcile any changes to dynamics, channel or geometry with the simulation before running the tests.

From the Workbench root with the Playground dependencies installed, run the following.

```sh
node src/play/build.cjs
node build.mjs
cd src/play
npm run test:beforecore
node garage-checks.mjs
node study-review-checks.mjs
```
