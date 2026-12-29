# BioBean and Lowline intake review

All five BioBean CAD Inspector studies reached their final frame on the recessed intake revision. The three timed Lowline results below are historical. The R2 intake and hopper replace that release. Both intake exports passed the geometry and inventory checks below. **These are simulation results. Fabrication and loaded operation still require physical validation.**

| Robot | Deployed subassembly | Inventory | Host integration |
|---|---|---|---|
| BioBean | [STEP, gzip](biobean.step.gz) | [445 solids](biobean.csv) | Rigid pickup, guides, frame receiver and deployment drive |
| Lowline | [STEP, gzip](lowline.step.gz) | [392 solids](lowline.csv) | Pickup, side drives, guides, divider and keepers |

Decompress the STEP before opening it. In the STEP, X points left, Y rearward and Z up. Dimensions are millimeters. For motion and pickup data below, the coordinates are **forward, left, up**. The host supplies the rest of the robot, including Lowline's fold gearbox and receiver belts. The viewer adapts the mounting interfaces on the host. Use the installed assembly to check those interfaces. The downloads alone do not describe every host modification.

CSV order starts at one. The STEP digest in each row covers the uncompressed file. A numbered 2910 body identifies a retained or adapted source solid. Motion groups identify the carrier. A shaft can spin on a fixed carrier. Drive envelopes and simplified hardware make this inventory unsuitable for purchase quantities or scale weight.

## Choosing the geometry

The local Robot Library snapshot `eb56fde7f9da` contains 9,310 nodes and 30,973 edges. The search covered 809 mechanism records across 144 robots. Pickup and orientation searches identified 135 leads across 85 robots, chain and drive searches 70 across 49, and metering searches 63 across 48. These sets overlap. The review compared the failure modes, followed the mechanism records to their robots and reopened six CAD assemblies against their manifest digests. The source identifies the donor design. Its exact competition revision is unconfirmed.

| Evidence in the knowledge tree | Design decision |
|---|---|
| 2026 Team 2910, intake assemblies 41 and 42 R2, assets 1568 and 1502, and hopper 62 R2, asset 1501 | Keep the two-sided pivot and protected counter-rollers. R2 measures 129.54 and 128.27 mm clear at the two pickup gaps. The hopper spans about 697 mm between walls. The two games require different compression and storage layouts. |
| 2026 Team 1768, intake and spindexer, assets 2192 and 2233, and Team 7769 intake, asset 2473 | The 1768 intake uses 54 mm tubes between side plates. The 7769 sleeve measures 77.8 mm OD over 565.1 mm. Both support a long roller from its ends. The spindexer adds a rotating storage stage where BioBean only needs two indexed positions. |
| 2022 Teams 4499 and 2046, two-item feeding and indexing | Detect entry and hold each Seed separately. Stations at −105 and +160 mm give 265 mm spacing for the 254 mm major axis. |
| 2025 Teams 2481 and 3005, and 2023 Team 118, centering | Use a formed guide against powered rollers. For BioBean, delay steering until the kicker has gripped the Seed. Powered flaps remain an alternative if actual foam cannot turn against the fixed guide. |
| 2022 Teams 179 and 254, collection, powered centering and release control, and 2026 Team 6369, transfer floor | Lowline already has a driven divider. Keep two lanes for paired shots and meter uneven loads individually. A second moving floor would compete with the climb package. |
| 2025 Team 2056, X44 chain drive, and the arms guide on Teams 254 and 6328 | Check the effective output torque, strand load, wear adjustment and shock clearance separately. Other successful arms do not establish a working load for this chain. |

A 150.114 mm reference ball occupies about 1.77 L. BioBean's 170 g Seed is modeled as a 254 × 147.32 mm ellipsoid, about 2.89 L. Its thickness is close to the ball, but yaw changes the width presented to the guide. Lowline's 142 g Bubble is a 177.8 mm sphere, about 2.94 L. A direct copy of the donor throat would compress it by 48–50 mm. The installed Lowline openings of 161.823 and 160.750 mm reduce nominal combined squeeze to 15.977 and 17.050 mm.

## BioBean pickup

The Seed arrives flat on the carpet. Its **outer edge** may align with either end of the 385.85 mm kicker tread, at −192.10 or +193.75 mm. The intake width, pivot, 101.5° stroke, fixed receiver and two magazine positions remain unchanged.

The original low funnel plates, their eight horizontal support posts and their screws are gone. The replacement cheeks ride above the kicker on saddles welded to the continuous 15 mm tie tube. The cheeks start at 205 mm above the floor and occupy 401–510 mm forward. The opening tapers from 304 mm to 276 mm as the Seed rises. The shortened rear edge clears the fixed receiver through stow. Check the saddle welds, tube reaction, end restraint and sheet edge finish before manufacture.

The side drive needs separate protection. Without it, an 85° end-on entry could intersect the moving belt. The integral guards extend from 485 to 585 mm forward, with the low edges outboard at ±196 mm and 108 mm up. They follow the outside of the incoming foam section before turning up inside the transmission. During intake the rollers establish a pinch before the Seed touches these faces. The clearance criterion applies to a flat incoming Seed. A loose Seed perched above the kicker at every offset is outside this test.

The kicker now has a 35 mm OD tread sleeve on the existing core. The seven pickup belts use 3.95 mm tread. The 25.95 and 17.5 mm working radii produce about 18.1 mm centered compression at the nip. The drive rolls, center distances and axle supports remain in place. The frame-mounted receiver uses a 24T index sheave driving a 14T receiver sheave. Verify sleeve bonding and axial retention, belt stock, tracking and preload under load.

### Drive and clearance

The controller uses forward drive speed. It commands 2.10 m/s tread through 1.50 m/s approach and ramps down to 1.95 m/s tread at 2.30 m/s approach. The existing head-load recovery remains active for fast entries. This addresses a stall at 32.5° yaw and 52.5 mm lateral offset without reading the Seed pose.

The 15T to 45T drive retains its 142-link, 6.35 mm pitch chain. The right cheek now has a reinforced relief along the tangent. The pedestal has an annular relief behind the 45T wheel. Four 5.30 × 8.30 mm slots follow the 354.303 mm centerline. Move the reducer and plate together to set tension. The ±1.5 mm travel is an assembly adjustment.

| Chain interface | Earlier solid gap | New solid gap at stow | Minimum sampled mesh gap |
|---|---:|---:|---:|
| Moving cheek | 0.784 mm | 2.678 mm | 2.633 mm |
| Fixed pedestal | 0.500 mm | 4.079 mm | 4.045 mm |

The 1,016-position check sampled every 0.1°. With 3 mm one-sided bow and 0.5 mm radial and lateral allowances at three plate settings, the smallest cheek gap was 1.095 mm. At 5 and 7 mm excursion the strand can strike hardware. The 3 mm limit describes packaging. Set tension from the supplier's procedure and verify runout under reversing load.

The deployment stroke takes **0.80 s**, previously 0.64 s. A triangular velocity estimate for the X44, 75:1 overall reduction and 78% assumed efficiency predicts 64.1 A nominal and 75.5 A with 15% added mass and inertia. The shorter stroke predicted 97.3 A at the added load against an 80 A stator budget. Peak modeled strand tension difference is 1,155 N at the added load. This is not a preload specification. Confirm the actual chain rating, fastener clamp load, shock margin and hub fits.

### Pickup checks and limitations

| Trial | Outcome |
|---|---|
| Original nine stalled starts, each with both pocket states | 18/18 seated with original fixed tread commands and recovery disabled |
| Commanded tread at nine approach speeds | 16,434/16,434 seated |
| Fixed 2.05 and 2.10 m/s tread at 1.15, 1.275 and 1.40 m/s approach | 10,956/10,956 seated without recovery |
| Seed edge at either tread end, 37 yaw angles, three approach speeds | 222/222 reached the receiver with roller contact before guide contact |

### From kicker to shooter

The retention test starts 870 mm ahead of the origin. It uses nine lateral positions across the tread, 37 yaw angles and three approach speeds. A finite-face contact calculation resolves contact against the inclined guard, the parallel section and both guide faces, including their ends. In 999 trials the first side contact followed the initial pinch by at least 14.16 ms when contact occurred. All 999 reached the rear pocket. The largest lateral offset at receiver entry was 12.55 mm.

From the receiver onward, the simulation uses a constrained magazine path. The separate check samples 193,197 station and offset combinations, extending to ±18 mm from center at 0.1 mm increments along the path. It checks for opposed support and excessive compression up to the last contact on the actual meter lanes. A nominal center-plane calculation alone overestimates how long the meter holds the foam.

There is a short free-flight transition to the shooter. The release check integrates gravity along and across the 37° launch path at 24,000 Hz. It tests 37 offsets, 80%, 100% and 120% of the modeled 0.834 m/s feed, and vertical disturbances of −0.05, 0 and +0.05 m/s. All 333 reached a tire. The longest coast was 16.71 ms and the greatest normal displacement was 1.25 mm. A 0.10 m/s negative control rolled back. A Seed starting at +18 mm with 0.10 m/s outward velocity reached the side web. Tire contact ends this screen. Launcher acceleration and flight use the existing estimated shot model.

The extended grids begin at roller contact. They include 900 commanded and 600 fixed-speed stress starts beyond the field admission window. Playground still rejects starts outside it and limits collection to 3.30 m/s. Test grip, real foam compression, belt tracking and the meter-to-wheel transition before relying on these results. The simulations do not establish containment for arbitrary roll, damaged foam, impact, power loss or tire slip.

## Lowline R2 intake and hopper

Use **Inspect → Full intake** for the new assembly. Search for WCP-0941 or REV-41-3336. Select a component to compare it against the vendor library at the same scale. Recorded candidates affect only the exported comparison table. Four keeper solids use three selectable host meshes. The STEP component order in lowline.csv is authoritative.

This revision starts from public commit 2cb30da. It incorporates R1's two 9 mm radiused guide blades. The actual X44 and two guide servos replace the earlier envelope models. The installed model estimates 51.409 kg before the sponsor kit and reserves. The 392 deployed STEP solids passed validity and matching-volume checks on reimport. The terminal's numerical volume difference was 0.1664 mm³ (0.0066%). The comparison tolerance was the larger of 0.1 mm³ and 0.01% of each input volume. The 388 packed meshes contain 2,275,200 triangles. Revised solids use 0.045 mm linear and 0.14 rad angular tessellation settings.

### Operating sequence and limits

- The installed model sweep samples all 201 fold positions through 124.8°. The nine near-contact pairs on that path are two journal interfaces, three belt interfaces, the two servo split faces and the two deployed horn stops. A separate drive sweep samples 201 positions through a complete divider and roller turn and the 56° guide stroke.
- **Do not fold with either guide left open.** Testing 201 arm positions at each integer guide angle from 0° to 56° found blade contact with the fixed chassis at 1,678 of 11,457 combinations. With an open blade, first contact occurs at sample 141 of 200 intervals (approximately 88° of stow). At 56° the sampled blade-to-fixed-structure gap was at least 4.90 mm. The guide-to-arm interfaces are checked separately.
- The simulator halts the return study if a guide lags its command by over 5° or differs from 56° by more than 0.5° after 65.5% of stow. To exercise it, select **Pickup & shot**, request stow and choose **Right guide jam on return**. Normal returns and simulated jams were tested with one and six pieces. Physical controls need independent position confirmation, stopping distance and fault testing. Software inhibition alone cannot stop a mechanical jam.
- The retainer passed 58 modeled cases with no uncommanded escape. There were 852 successful single-piece approach runs. The loaded rigid-body and contact models omit wiring, structural deflection, gearbox internals and damaged game pieces. The sampled mesh tests cannot certify every intermediate configuration or tolerance stack. The new keeper material also has a separate conservative motion bound. The smallest clearance bound for its bridge is approximately 1.50 mm.
- Treat the 12:1 reduction as a packaging study. Validate the gear train, guide-horn bond, mounting strength, free travel and retention with hardware. The supplied servo CAD describes the case and output, without wires. The detailed design sources and test instructions are under src/lowline/r2.


### Lowline R2 · divider and folded clearances

#### Motor and mount

The local WCP-0941 (Kraken X44) STEP dated 2024-10-25 supplies both solids, including the splined output, can and terminal cover. The source digest is SHA-256 `503dff32f3e25502adfa7a0b7f9733b0b7b08e677be5a03c8c82386ba2dfade1`. The matching local BREP import has SHA-256 `2b9550d686261ee1f02231d8a291facb7b861ef436b168091b226b4d59ef0ee7`. The STEP and BREP both have two valid solids with volumes 112,107 and 2,516 mm³ to the nearest mm³. The installed model is transformed rigidly. No mesh scaling or motor cuts were used.

The mounting face moves from 502.495 to 517.895 mm above the floor. The shaft points down at 46.736 mm behind center and zero lateral offset. The vendor nose reaches 37.357 mm below the face, and the body extends 74.613 mm above the face. The motor reaches Z 592.508 mm. The 51 mm reducer cartridge retains the original four pedestal screws and 6.35 mm D-shaft. The axial separation between shaft tip and D-shaft end is 4.538 mm. The 19.15 mm pilot seat gives the 19.05 mm motor boss 0.05 mm radial clearance. The spline sleeve uses the motor section taken 20 mm forward of the mounting face and a 1.2% profile allowance. This is a fit study, not a production broach tolerance.

Two opposed #10-32 × 2 in cap screws enter from the cartridge underside on the measured 34.925 mm motor bolt circle. Each extends 4.8 mm into a motor tap modeled to 6.35 mm depth. Attach the cartridge to the motor before placing it on the pedestal. The output socket turns with the D-shaft. The two vendor bodies share 1.011 mm³ of internal overlap in the local model. Both are retained as delivered. New motor-to-hardware pair checks found zero positive common volume, including the stem, sleeve, housing, pilot and screw contacts.

The original 0.3402 kg motor allowance is apportioned by volume. The reducer body uses an effective 1800 kg/m³ to represent a hollow gearbox. Its internal 12:1 train, bearings and lubrication are unresolved. The factory CAD represents can and motor shaft as one solid, so shaft rotation inside the motor is not resolved. Confirm gear packaging, backlash, fastener preload, wiring bend radius, actual loads and electrical routing before release.

#### Two stow conflicts

Orders below refer to the R1 source STEP. The intake rotates about the lateral axis, so the following transverse separations remain independent of deployment angle while these host parts are fixed.

- Order 13 formerly struck the Q19 motor with a button head. A reduced 100° countersunk head and a 1.30 mm countersink in order 205 preserve the original shank, spacer and thread length. The R2 head is recessed 0.04 mm, leaving 0.622 mm nominal transverse separation from Q19. The 1.5875 mm cheek retains 0.2875 mm below the sink. The fastener is custom. Verify bearing stress, seat strength and actual tolerances.
- Order 209 formerly swept into the jaw and spring hardware. The unused inboard spline extension now ends at lateral coordinate −296 mm. It preserves the outboard tapped attachment and clears the Z66 collar laterally by at least 6.821 mm. Its nominal bearing radial clearance measures 0.028 mm. Order 90 uses root diameter where it engages the tapped hole, replacing a preexisting 51.401 mm³ overlap between major- and minor-diameter thread conventions. Threads are schematic.

The seven exact Boolean checks in `pins.py` found no positive common volume across the reworked screw, seat, spacer, bearing, spline, attachment and arm interfaces tested. These local geometric checks do not establish material strength or dynamic performance.

### Lowline R2 · guide servo installation

#### Native supplier geometry

Both guides use the local REV Robotics REV-41-3336 Smart Robot Servo V2 UltraSpeed STEP, SHA-256 `b74f0e0f6ed97ed1013bfedac3a195c72a9f85751469a2e7ced31348480a9959`. The package is a single valid solid (25,755.757 mm³). The R1 placeholder measured 32.7 × 55 × 20 mm. The supplier envelope in the installed axes is 43.55 × 54 × 20.151 mm. A simple substitution would extend through the old backplate.

The output axes remain 590 mm forward and 152 mm above the floor, with spline tips at ±270.4 mm from center. Both units use rigid rotations and translations, including the opposite-hand mount. The supplied solid is partitioned at the output neck 3.9 mm from its tip, leaving the exterior unchanged. The 70.918 mm³ spline follows the moving horn, and the 25,684.865 mm³ case follows the arm. Combined numerical volume agrees with the import to 0.03 mm³.

#### Mount and actuation

R1 rows 365–373 and 377–385 are replaced. Each side now uses four M3 × 16 socket screws at the native lug spacing of 49.5 × 10 mm, in place of two central screws. The windowed arm carrier retains the original arm contact and mechanical stop. Integral bosses seat against the measured sloping rear faces of the servo ears. The housing passes through a 42 × 21.6 mm window with rear relief. The mounting screw model represents nominal shanks and tapped regions without thread flanks.

The aluminum horn uses the 25-tooth section recovered from the actual output, scaled radially by 1.012 for a fit study. The shaft itself is unscaled. The spline needs an axial retention process. The current proposal assumes a retaining compound in the socket, with the blade attached after the horn, because the blade obstructs a through screw. Verify fit, retention torque, service access and extraction before fabrication. A free-sliding spline alone is insufficient.

#### Verification scope

The local checks in `guide-check.json` cover both sides using the R1 adjacent parts. All 40 tested deployed Boolean common volumes were zero. With both horns deployed, their tips contact the original mechanical stops. At 0.1° of opening, both nominal gaps measured 0.0315 mm, at 1° they measured 0.321 mm, and at 56° both measured 13.684 mm. The stop check samples deployment, 0.1° and every integer degree through the full 56° stroke. It does not bound machining or assembly tolerances.

Bracket, case, mounting screws, output and horn use the original lateral output axis. Axial limits give a minimum 0.30 mm case-to-horn gap and a 0.652 mm spline-to-blade gap independent of guide angle. The shaft and case touch at the modeled split. The horn and shaft move together. The deployed stop is intentional. Review whole-robot results separately for moving arms and surrounding structure.

Density estimates of 2050 kg/m³ for the housing and 7850 kg/m³ for the shaft give a combined 53.2 g per servo. Weigh the supplied unit and validate torque, available current, full-stroke wiring, lug compliance and tolerances. The STEP omits flexible wiring. This is an engineering study pending physical review.

### Lowline R2 hopper retention

#### Receiver

Cut a one-piece 3.175 mm polycarbonate blank with its rear edge at −68.58 mm and front edge at +26 mm, in forward robot coordinates. The lateral edges stay at ±200.025 mm. Retain the existing three holes, including the divider bore. Mill two open-ended notches from +26 back to −17, covering the two lateral intervals 142…182 and −182…−142 mm. Use R3 mm roots. The notches are necessary because the transfer belts and keyed cheeks sweep through those intervals at high fold angles.

The plate reuses the existing rear cross rib and two standoffs. Modeled sheet volume changes from 65,194.967 to 108,914.322 mm³, adding 52.46 g at 1.2 g/cm³. Inspect the support and all slot roots after cutting. Confirm the actual sheet stock, edge finish, fastener preload and deflection before testing.

#### Meter clearance

Keep the 3.175 mm front sheet at X = 153…175 mm, trimming its right end to Y = −169 mm. Its left end and left mounting hole stay in place. The trim leaves 4 mm of stock beyond the right spring shoe. A one-piece stepped aluminum rib crosses above the exposed meter shaft and supports this end. Its right pad takes up the missing sheet thickness. Cut the right rail from a fresh blank with its front Ø5.159375 mm hole at X = 143 mm, Y = −192.405 mm. Locate the right standoff on that new axis. Leave the left rail at X = 166.55 mm. Confirm clearance at the pinion and shaft end, and proof-load the rib and shoe mounting before running the intake.

#### What the opening excludes

At the keeper plane, the main gap between rear and forward panels narrows from 170 to 127 mm. Consider a center crossing the roof seam between X = 26 and 153 mm within the side fences at Y = ±204.978 mm. It is within 63.5 mm of the closer plate in the forward direction. At a notch it is within 20 mm of rear stock laterally. Even at the trimmed front corner, the lateral distance to stock is at most 35.978 mm. The conservative diagonal bound is 72.984 mm. The smallest simulated Bubble has radius 87.63 mm, leaving 14.646 mm radial overlap. This argument is restricted to the roof seam, with nominal geometry and an undeformed ball. It does not close the intake mouth, release gate or shooter.

#### Simulation and limitations

The worker includes finite rear and front sheet contacts. The rear collision outline conservatively omits the extra material at each R3 root. Once a ball has crossed the beam the side fences have finite length and height. A ball can fail the simulation by crossing a retention boundary. The code records center escapes without constraining or teleporting the ball.

The focused test exercises 18 queue cases (one to six balls at 6.9, 7.0 and 7.1 inches), 8 full-queue impulses toward the sides, roof, gate or intake, and 32 upward seam challenges across two lanes, eight positions and two integration rates. This is a rigid-panel, compliant-contact study. It cannot establish immunity to ejection with damaged or highly compressed game pieces, structural flex, interrupted power, or unmodeled impacts. In particular, proof on hardware still requires loading the keeper at its overhang, checking side and reverse escape paths at full queue, and validating the front meter and gate through transients.

The keeper sweep tests the moving intake against conservative boxes enclosing the rear extension, right rail infill, right standoff and stepped rib. For the 124.8° rotation, the test uses lateral separation, radial separation or 501 angular samples with a half-interval displacement bound. For instance the transfer belts stay at least 273.3486 mm from the pivot, while the farthest crossbeam corner lies at 271.5817 mm. Roller envelopes bound all spin orientations. The guide bodies are separated laterally throughout independent hinge rotation. These checks use nominal moving meshes and omit deflection and fabrication tolerances.

## Lowline transport

The 124.8° head retains two inboard drive stacks, separate powered counter-rollers, a keyed fold shaft with axial retention and the driven divider. The 125-pitch 5 mm fold belt uses a slotted idler. Side routes have eccentric adjustment. Check the 0.20 mm belt allowance per edge and approximately 735 N peak modeled strand difference under load.

Five-ball automatic runs previously scored 3/5. The first two launches used the paired speed before switching to single releases. The controller now uses regulated singles from the first release for an odd captured count. Even queues retain paired delivery. The solver runs at 7,200 Hz in the worker, playback at 60 Hz. Playground uses regenerated 120 Hz entry samples for both lanes.

The R2 sweep covers 284 approach conditions at 1,800, 3,600 and 7,200 Hz. Off-axis timing remains sensitive to contact resolution. The nominal shots use fixed 30° banks at a 12 ft station. Aim, foam behavior and belt tracking need physical tests.

## Export and Inspector checks

BioBean's motor detail 188 previously lost 0.367 mm³ on export. The STEP now retains the original vendor surfaces at the installed transform. The reopened volume is 2,516.120839 mm³ and the area is 3,713.170595 mm². All 445 solids reopened within the original volume tolerance. All 445 appear on the 2,171-body host at deployment, mid-stroke and stow. The 204-position sweep found only intended moving contacts. The finer host sweep found no unintended contact.

Lowline R2 includes 392 STEP solids. The viewer uses 388 intake meshes and four host keeper solids. The rear and front sheets share one selectable object. CAD Inspector durations below are from the previous build.

| CAD Inspector study | Final result | Duration |
|---|---|---:|
| BioBean · Seed to Silo | Released | 3.584 s |
| BioBean · Two Seed pickup | Both held | 3.538 s |
| BioBean · Barn Door | One retained | 1.820 s |
| BioBean · Barn ascent | Complete | 6.250 s |
| BioBean · Battery exchange | Complete | 12.000 s |
| Lowline · Pickup and shot | 6/6 through, queues 1–6 also verified | 4.644 s |
| Lowline · High climb | Held | 10.865 s |
| Lowline · Medium climb | Held | 10.254 s |

Run `npm run test:2910` from `src/play` for inventory binding, the nine pickup regressions, magazine control, climb and fault checks. Run `node bio-rigid-sweep.mjs` there for the extended seating grid and `node bio-retention.mjs` for the pickup, magazine and launch entry tests. In CAD Inspector, run the five BioBean and three Lowline studies to Replay. In Lowline pickup, repeat automatic release for each queue size from one to six.
