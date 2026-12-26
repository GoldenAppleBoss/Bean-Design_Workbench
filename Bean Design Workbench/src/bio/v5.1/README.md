# BioBean v5.1 · BEAN 1833 · beforeCore

Open **BioBean** in the Garage, or use `play/inspect.html?inspect=biobean&rev=5.1` from the served Workbench. Choose **Floor pickup** for the intake, **Silo 37°** for the camera support and **Barn ascent** for the locking sequence. The same assembly runs in Playground. The Garage also has [v5](../v5/README.md) with the earlier pan and [v4](../v4/README.md) with the early front guides.

![Deployed pickup, chassis and launcher](../../../dist/assets/robots/biobean.png)

The built model contains **1,509 occurrences and 1,973 placed solids**. The BOM identifies 58 product entries. The 351 custom occurrences fall into 123 groups, including the guards, mounting hardware and ratchet parts. Its estimated mass is **64.16 kg** including modeled bumpers and battery. The stowed center of gravity is about 213 mm above the ground. These are CAD estimates before wiring and any remaining retention hardware. The model carries two broadside Seeds. This release has no physical qualification.

[Parts by occurrence](../../../dist/play/biobean5.1.csv) · [Supplier register](product-index.csv) · [Custom parts](exceptions.csv) · [STEP manifest](../../../dist/play/BioBean-v5.1.step.json) · [Assembly audit](step-verify.txt)

## What changed in v5.1

![Seven connections on the inside of one end rail](structure-joint.png)

The pan now connects directly to each rail at three independent stations. Removing the four bumper bolts on that face leaves the center and both outer fasteners in place. With the bumpers fitted, the outermost fasteners span 355.6 mm on the front and rear rails and 304.8 mm on the side rails. All four spans were 203.2 mm on v5. The tighter side spacing clears the drive motors. The sheet stays 1/16 inch thick, with the same center and battery pattern.

The layout adds about **38 g** including the extra hardware and the material removed between the two bosses of each bumper spacer. [Mass and joint checks](pan-check.txt) · [Underside](structure-underside.png) · [Installation and service](structure.md) · [Tool and tray checks](tray-check.txt)

## Approach and pickup

The lead roller keeps its original center at X 629.30 mm. The liner tips end at X 615 mm, 38.50 mm behind the leading tread. The 404 mm opening tapers to 307 mm after the roller engages. With the assumed 254 × 147.32 mm Seed this leaves 75 mm of lateral room per side broadside and 128 mm end-on at entry. Those dimensions describe the entrance only. Heading, lateral velocity, contact at the next roller and foam deformation affect whether a Seed seats.

![Isolated pickup with external drive covers installed](pickup-guard.png)

Both ends have opaque 1.6 mm PA6-CF covers on tapped standoffs. The driven end has a backing plate and a wraparound return. The idle shaft ends are shorter. Hide **Transmission guard face** to inspect the pinion, gear and belt stages. All guard parts rotate with the pickup. The working contact belts stay open to the Seed.

The lower roller moved up 10.24 mm and inboard along a 168.14 mm arc about the lead roller. This preserves both the 40.64 mm reversing gear centers and the existing belt length. The leading roller still reaches the floor piece. The smallest nominal roller-to-shoe gap is **1.20 mm**. Check sleeve runout, side play and bearing deflection.

| Ground clearance on level floor | Minimum, mm |
| --- | ---: |
| Silicone kicker | 30.13 |
| Lower gear teeth | 24.41 |
| Slapdown truss | 27.00 |
| Guard, 161 positions | 21.21 |
| Pan sheet | 26.21 |
| MK5n steering fork | 24.61 |
| Lower bumper welt | 19.00 |

[Underside measurements](ground.json) · [Guard sweep](guard-check.json) · [Motion contacts](motion-screen.txt)

The guards add 241 g including fasteners. Gear side clearance is 2.43 mm. The backing at the 24T pulleys has only **0.53 mm** nominal clearance. Validate the bonded perimeter, shaft float, belt whip, impact resistance and printed material before use. The local 5 N bending estimate is a sensitivity check only.

Playground now requires roller contact at walls. A corner can stop the chassis before the tread reaches the foam. A lateral shift can recover some approaches. Manual speed and steering remain available. The 1,235 simulated entries sampled yaw through ±90° and 0.35–4.35 m/s approach speeds. The model reached 19.83 mm peak transient compression. All 624 nominal pickup trials seated within the tested offsets. Exact end-on symmetry is sensitive to the estimated compliance of the driven tube. A rigid symmetric configuration can stall. A physical pickup rate has yet to be measured.

The 147.32 mm diameter and 170 g mass are assumptions. A 124.46 mm piece loses opposed contact. The 170.18 mm case exceeds 42 mm compression. Even the nominal handoff has very little grip margin, and there is a short coast to the rear wheels. Measure the actual foam and test the full route at both launcher angles. See [channel geometry](as-built-channel.json), [sensitivity results](metrics.json) and [the transfer tests](../../play/transfer-checks.mjs).

## Frame and magazine

![Fixed magazine structure, with the moving systems removed](mounting.png)

The two gold WCP-0914 half-inch hex members pass through both blue magazine webs at X 73 and 106 mm. Each of the four hex interfaces has 0.045 mm modeled clearance. Eight WCP-0799 collars capture the webs from both faces. Four axial #10-32 screws retain the tie ends in the outside towers. The towers seat on the two teal saddles, with four screws per tower. The saddles have eight rail anchors in all. Integral tapped shoulders support both Barn roots on each side. The rear pocket pivots in the same towers. A rigid crossbar between that cassette and the stationary pocket would jam the pitch axis.

![Cut through one bumper and deck joint](structure-section.png)

The pan has four integral bent flanges, 16 sleeved bumper bolts and 12 independent retainers. Corner angles join the bumper sections. Install the internal rail fasteners before fitting the modules. **Battery service requires a supported tray drop.** The overhead member prevents a straight upward swap. Check the [assembly and service sequence](structure.md), [deck fastener audit](frame-check.txt) and [magazine joints](mounts.txt).

## Camera on the moving launcher

![LL4 support with the pitch cheeks hidden](structure-camera-back.png)

The camera loads a windowed aluminum bracket on a 1.5875 mm formed aluminum channel with two 16 mm returns. Two bolted stays connect the bridge to the pitch cheeks. Four through-bolts use the LL4 housing pattern. The [16 fastening checks and two motion sweeps](camera-check.txt) cover the camera, bracket, bridge and cheek attachments.

Estimated channel-only deflection under a central 1 g load is 0.021 mm. The simplified beam calculation excludes joint compliance, resonance and settling. The camera still travels with the 33° pitch stroke. For pose estimation, use launcher angle at image exposure, a calibrated camera transform relative to the launcher and a measured vibration rejection threshold. Recheck extrinsics after repeated fast pitch cycles.

## Power-off hold

| Lift sector, outside cheek hidden | Traction ratchet, outside cheek hidden |
| --- | --- |
| ![Lift sector, stop pin and plunger](lift-lock.png) | ![Output ratchet and plunger](track-lock.png) |

Two spring-loaded dogs catch the lift sectors. Two more block reverse motion at the tandem track drives. The tooth shoulders carry the load. Each lift also has a stop pin captured by two curved slots. The drive advances about 3.06 mm at the end of the ramp to finish at the 142nd tread tooth, then dwells before cutting motor power. The simulation requires both lock stages seated and the motors off for the final three seconds. The model assumes both sides remain synchronized. A loss of power during the stroke can allow rollback to a previous tooth.

The route now takes **6.25 s from alignment**. Extending the loaded part of the lift by 0.15 s resolved the torque deficit in the shorter trajectory. At 9.5 V, 6 kg additional mass, 65% load share on one side and 88% efficiency per reduction stage, the remaining margins are 9.29 N·m on the lift and 1.92 N·m on the traction shaft. The minimum predicted rigid ramp clearance is 3.46 mm. A mechanical brake cannot prevent tread slip. The required coefficient is 0.75 at rest and approximately 0.91 at peak demand.

The spring model places the dogs at their nominal seats. It does not predict bounce, backdrive shock, tooth wear or belt failure. Validate engagement and grip on a restrained fixture before relying on the mechanism. Unload and independently support both sides for recovery. See [mechanism and release details](lock-design.md), [tooth sweeps and stress estimates](lock-check.json), [nominal](mechanism-loads.json) and [adverse drive loads](adverse-loads.json).

## Scope of verification

The six [mesh assembly checks](connectivity.txt) each returned one connected component at 0.13 mm tolerance. This checks proximity only. The frame, magazine and camera checks also inspect actual bores, seats and hardware placements. The [static contact log](static-screen.txt) contains coincident surfaces, modeled thread envelopes and compliant fits. The [native CAD intersections](checked-fits.txt) are limited to selected pairs. A full tolerance study is still open. [Steering](swerve-screen.txt) and [cartridge clocking](cartridge-screen.txt) have separate checks.

## Supplier geometry

- [Supplier manifest](sources.json) connects FRCDesign family IDs and Onshape references to specific supplier models. The 45 distinct downloadable geometry files are hash checked before conversion. The belt paths use supplier dimensions and omit molded teeth. The ZUSA-HT-2438 silicone tube uses published dimensions and has no FRCDesign ID. Stock, fastener pack counts and availability require review before ordering.
- MK5n A and B leave more transverse room for the magazine than the MK5i. The compared corner envelopes were about 190 × 159 mm and 188 × 188 mm respectively. Each [SDS module](https://www.swervedrivespecialties.com/products/mk5n-swerve-module) uses ten external solids split into a fixed unit, steering fork and wheel. The Parasolid import repairs edge trims. The drive X60 port head is removed per SDS assembly step 26. Follow the matching SDS instructions for port sealing. Account for four internal azimuth sensors and magnets separately. The sealed vendor exteriors omit these internals. The SRX Mag Encoder reference is 15-697867, library family 9214a021-d18d-4fed-869c-df9a8061b225.
- WCP stock includes four 495.30 mm drilled 2 × 1 rails with 5.08 mm corner bevels, rounded hex shafts, rollers, foam and 53 routed timing belts. The stretch-core flex wheels use the supplier's free shape. Their bore overlaps the shaft in the undeformed STEP. Confirm compliance on the actual WCP-1281 and WCP-1361 cores. The cut silicone needs a bond and slip test.
- Seven X60s and thirteen X44s occupy all twenty high-current channels. Eight drive the swerve. The remaining twelve cover the fold and intake, two indexers, one mechanically reversed rear meter, two flywheels, pitch and four Barn drives. Ten PlanetaryX kits have eighteen reduction stages. The four CAD groups of each kit count once in the product register. The X60 exterior repair omits invalid internal voids. The internal cartridge rotors are clocked independently of the housings. The main breaker is sewn and capped, and the PDH omits terminal internals.
- Actual sensor and camera models replace the former envelopes. Route and protect power, CAN and camera harnesses before cutting metal. Validate the three ToF sightlines against real foam. Final securing hardware, internal sensor installation, bearing retention, current protection and the wire mass budget need a physical review.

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
python structure_check.py
python pan_check.py
python tray_check.py
python magazine_check.py
python guards_check.py
python clearance.py
python camera_check.py
python lock_check.py
python release.py stowed
python release.py pack
python catalog.py
python step_audit.py BioBean-v5.1.step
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
