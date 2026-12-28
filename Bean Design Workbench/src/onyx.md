# 1833-26o-0000 · Onyx v27

## Estimated dry mass

The [mass audit](https://github.com/GoldenAppleBoss/Bean-Design_Workbench/blob/main/Bean%20Design%20Workbench/verification/onyx27/jaw/README.md) totals **109.86 lb** for the modeled parts, including the new frame gussets, the ribbed side plates, aluminum backing brackets and the enclosed deployment gears. The WCP gripper wheels and relieved chain guides leave only 0.14 lb before the 110 lb CAD target. Bumpers and battery are excluded. The harness, main breaker and radio still need to be added and weighed.

## Intake pivot

The [pivot drawings and load checks](https://github.com/GoldenAppleBoss/Bean-Design_Workbench/blob/main/Bean%20Design%20Workbench/verification/onyx27/pivot/README.md) trace the drive from the X44 to the left arm. Five fasteners per side attach each ribbed 7075-T6 plate to the original Citrus cheek. Both towers tie into the front frame rail. At full deployment the curved lower edge of each plate wraps the bumper corner. A 0.406 × 0.375 in land bears on the fabric hem. The spindle center, roller spacing and side drive stay fixed. The six-screw gear housing supports all three idler pins. Search for DR-LINK, P32-TIE and P33-CASE to inspect these connections.

The moving intake weighs an estimated 8.22 lb. Peak static support requires about 54.0 A in the drive model. The Inspector uses simplified gravity and a 32 A command limit. Its playback cannot establish lift capacity or impact resistance. Test the drive, shaft, welds and module screws on a restrained mechanism. The four single-piece mast rails have no external torque boxes. At full extension the modeled 5g response exceeds the earlier sway limits. Estimated sustained sway increased from 3.844 to 4.305 in and peak sway increased from 6.046 to 6.594 in.

## Chain adjustment and transfer

Each of the four pivot chains has its own slotted roller. Search for V29-TAKE to inspect the hardware. Set the rollers only against measured slack at the tightest point. The rollers do not increase chain capacity. The Roll 2 bearing plates attach at two intact tower lands per side. The old feed hanger and its unused bolt stacks have been removed.

## Forward vision

Two Limelight 4 cameras mount on the inboard faces of the fixed braces. Search for VIS-L and VIS-R in the parts list. The 24 vision placements are in A05 Elevator and are included in both STEP export modes, the inspector and Playground. The right camera is rolled 180° to keep its connections accessible. Set the actual roll and calibrate both cameras independently.

The two aluminum backplates seat on the fixed braces. Each cap wraps the brace and locates on the existing hoist screw head (B0081 left, B0053 right). Each vented aluminum guard sits 0.171 in ahead of the lens. Its four recessed screws also secure the camera. Support the camera before removing the guard.

In Crystal Caverns the useful sightline depends on robot position. Acquire Cave tags on approach. Look for the higher tags from farther away and check for jaw occlusion before using a pose. The camera geometry is installed. The simulation does not synthesize sensor detections.

## Engineering preview

The exact stowed STEP contains 3,697 placements in ten subsystem assemblies. Use **Solid STEP** for that assembly and **Visible pose** for a faceted export of a selected frame. The STEP has no native Onshape mates. The collision solver lives in the Onyx inspector.

## Full-width intake and kicker

The [Citrus intake](onyx-intake/README.md) uses the four moving bars and side drive from 1678's Epsilon assembly. The handoff runs on one fixed shaft with eight green wheels. The mounts, deployment train and bumper relief are specific to Onyx.

## Battery and chassis

The WCP-1492 MK ES17-12 supplier model sits on a ribbed, glass-isolated carbon composite tray. Two relieved HDPE end shoes use four 8-32 cap screws into the deck bearers. Two webbing paths return under the deck through radiused slots. The case and terminal geometry is included. Insulated cable lugs, wire routing, strap closures, preload and service access still require physical checks. A static CAD check measured contact between each MK5n housing and both rails, and between each saddle, housing and bridge.

## Wrist and mechanical detail

The upper Kraken X44 (H0839) winds the common jaw lift. The lower X44 (H0830) drives the feed roller. The four small rectangular units are one roller servo and one jaw servo per side. Both X44s use WCP-0941 solids, with the terminals, housing and moving shafts separated. The sun gear now uses the matching 15-tooth SplineXS section. Recheck actual shortened shafts and retention before machining.

The model also includes lined planet gears, ground pins, bearing races and cages, rivet shells with retained mandrels, threaded hardware and matching panel hardware. Four 25-tooth servo outputs now use a fitted profile and M3 × 6 retainers with 2.52 mm nominal engagement. Verify engagement and retention on the actual servos. The mechanical review covers 149 selected installed pairs. Custom race geometry and nominal supplier threads require confirmation. Verify power distribution and servo protection.

## Ring pickup

A 3.851 lb CRYSTAL has an 11 in outside diameter and a 7 in bore. Rapier handles 36 rigid collision spheres, gravity and rolling contact. The post-contact solve now checks the continuous ring centerline against oriented guide boxes and resolves the guide and roller contacts together. It applies angular and linear corrections. Tire compliance is estimated. The ring is rigid, so local foam deformation remains an approximation.

The stowed intake has 0.04 in of nominal front frame clearance. In the default floor pickup the ring center reaches 3 in above the carpet 0.100 s after first roller contact, down from 0.300 s. The 31 simulated starts take 1.033–1.267 s from carpet contact to confirmed grip. The default floor start takes 1.267 s, leaving two 60 Hz frames before the 1.300 s cutoff. These results use assumed sliding friction based on static tests. See the [intake test notes](onyx-intake/README.md) for limitations.

## Ring scoring

The elevator travels with the intake stowed. Both carriers have integral captured slides and toothed belt seats. Each pressure bar clamps eight pitches of the lower HTD run. The right carrier, torque return and reducer bulkhead form a single machined part. Four through screws retain both stationary rings. A one-piece output spindle drives the matching 7/16-inch hex socket in the pivot boss.

The rigid carriage clears the stowed Citrus intake by 0.12445 in throughout the stroke. At the stationary top position, twelve pins lock both stages, the carriage and the arm. Search for HOLD in the parts list. The locks retract before the return stroke.

The external stage boxes and unanchored spring reels have been removed. **The fully extended elevator exceeds the prior 5g sway limits.** The reinforced guide faces, positive locks and reducer attachments remain in the lighter assembly. The [current structural checks](https://github.com/GoldenAppleBoss/Bean-Design_Workbench/blob/main/Bean%20Design%20Workbench/verification/onyx27/lean/loads.md) cover a 5g bumper input, mast flex and the machined stow stops. A full-speed side hit can exceed the 5g design case. Validate rail deflection, lock fits, side clearance and bumper response on hardware. See the [parked impact study](https://github.com/GoldenAppleBoss/Bean-Design_Workbench/blob/main/Bean%20Design%20Workbench/verification/onyx27/bumper/README.md).

The loaded summit traversal has a separate hook clearance move. It uses the installed 16:1 tray drive to tip the intake 0.92 rad clear of the telescoping hooks, then stows it during the last hook return. The elevator stays home during this sequence.

With field elements enabled the inspector checks the ring on the selected Cave post or inside the Classifier bin. With the field off each routine releases the ring onto the carpet. These are simulated outcomes.

## Eight #25 chains

Two 90-pitch WCP-0764 chains couple the shoulder and wrist through custom 21T and 22T sprockets. These two loops follow the arm kinematically. The relieved guides clear the nominal roller path by 0.10 mm. Holding a level ring requires about 85 N of strand tension difference per loop under equal load sharing. Installed preload is unknown. The other 734 links cover the dual low and high drives, tray and indexer. The original shoulder and fold-return loops were removed during the conversion. Legacy load estimates for those axes are not measurements of the new intake.

## Climber

| Case | Assumed kg | V | Time s | Margin to 15 s | Peak transmitted N·m |
| --- | ---: | ---: | ---: | ---: | ---: |
| low | 69 | 12 | 2.97 | 12.03 | 31.44 |
| summit | 69 | 12 | 12.80 | 2.20 | 42.98 |
| heavy | 79.35 | 12 | 12.80 | 2.20 | 43.00 |
| sag | 69 | 10.5 | 13.20 | 1.80 | 42.98 |
| heavysag | 79.35 | 10.5 | 13.20 | 1.80 | 43.00 |

The 56-tooth low ratchet works with a calibrated overload collar. The high ratchet retains 44 teeth. All 21 scheduled cuts held. The separate arrest study retained the 0.10 in minimum in all 12,810 trials that started above it. In 80 earlier starts the minimum clearance was already absent. Those trials remain in the report. The bench checks must establish the friction limit, damping, dog return and line response. Chassis roll and yaw are constrained.

## Verification

In the earlier baseline, the 22 field scenarios and seven open-floor scenarios completed 8,005 self-contact sweeps. The 30 climb cases include two induced misses. Of four extra launch cutoffs, three held and the earliest failed the 0.10 in clearance criterion. No test reported an unintended hard stop or tooth skip. The STEP scan checked its hierarchy, references and digest. Component reimports and selected static checks do not certify the complete machine for fabrication.

STEP SHA-256 d1c875eb87a6cb6ba9b7d341bf364bb902aace5c79b24ec1e87e5305e638b3af
