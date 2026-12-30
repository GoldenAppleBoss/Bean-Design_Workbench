# BioTurret R4F

**Simulation prototype.** The model comes to **114.860 lb dry** with both sponsor panels, the Barn climber and 20 high-current branches. The remaining 63 g is smaller than realistic uncertainty in the wiring and fastening allowance. Weigh the assembled machine before committing to a competition layout.

![BioTurret assembly with printed Barn panels](viewer/evidence/full-assembly.png)

## Match play

Open the [live R4F](../../../../dist/play/index.html?game=beforecore&robot=bioturret-r4) on the Workbench server. **Run two Seeds** collects two floor Seeds and fires at 2.175 m/s. Replay the [half-speed crossing](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=crossing) to see both exits. The [Inspector](../../../../dist/play/inspect.html?inspect=bioturret-r4&run=pair&angle=0) also offers the 0.62 m/s sweep for a selected chassis heading. See [driver controls, test results and limitations](playground.md).

## Roller intake

Select **Full-speed pickup** to test the two-Seed queue at 4.35 m/s. See [the five roller axes and vendor parts](host/light/revision/README.md), [fit review](host/light/revision/ty.md) and [live results and limits](playground.md). The R4B directory name stays stable for existing links. [Passive release guides](audit/release-guides.md) keep the Seed clear in the delayed reversal tests. A full reversal after commitment can still miss the Silo.

## Transfer drive

Each green drive wheel now runs between two bearings. Two registered sleeves and a third support connect each servo bar to the carrier. The 90T and 15T gears keep their original center distance. A shorter socket screw and washer retain the pinion. The axles have 0.20 mm end relief. The new assembly and meshes replace the earlier version.

Read the [independent fit review](audit/FINAL.md) and [installation notes](cad/repair/README.md) before making parts. A fixture must locate the servo output during tightening. The clearance holes alone allow a gear clash. Verify backlash, race bonding, welds and the bearing stack physically. The old bench traces below document the original layout. The current live controller checks are in the [match report](playground.md).

## Engineering viewer

Start the Workbench server and select **Playground → beforeCore → BioTurret R4F**. The [reviewer](../../../../dist/play/bioturret-r4/index.html) loads 2,479 parts. Inspect a part, cut a section, adjust either yaw stage or turn on the bench replay. **Download STEP** checks all 15 files before saving the compressed assembly. Decompress it before importing. A checkout can also produce the STEP with Python 3.11 or later by running `python restore.py` here. Allow about 2 GB of scratch space.

In the assembly viewer, open **Shoot on the move** for a separate calibration trial. Drive east with D, press Z to prefire, then hold Space and keep moving. On an Xbox controller use the left stick, B and RT. Try the direct-aim control on the same crossing. R resets the trial. The [moving-shot model](aim/README.md) starts with one seated Seed. The separate replay shows a stationary transfer. The existing match robot and fixed-shooter fallback retain their earlier physics and geometry. The isolated calibration trial omits the match intake and Barn sequence.

## Why this arrangement

The projected Seed profile is 254 × 147.32 mm. A 7-inch bore cannot take it broadside. Turning it vertical below the bore competes with the battery and index shafts. Team 254's 2022 Sideways through-bearing arrangement motivated the 12-inch opening. The lower register can turn independently, so the launcher can stay on target while receiving a Seed. A real cable loop still has finite travel.

The Robot Library examples from 6800 and 6329 separate transport and release. R4F drives the two index shafts mechanically from the powered bend with 15-to-36 gearing. This removes two independently powered branches. The contact model reflects the separate tread speeds and reaction loads. The upper stage keeps the 604-inspired three-wheel geometry. Paired driven rollers replace the passive ramp. Two 25 mm parallel links at each tip carry flat fences from a 292 mm opening to 254 mm over 0.50 s. [Register dimensions](centering/README.md) and [the contact integrator](feed/barrel-test.mjs) show the actual motion. The guides exert forces on the Seed. The simulation does not move it to the center by assigning a new position.

The angular lead calculation uses the offset pivot, robot velocity, estimated release delay and a predicted Silo crossing. The 4414 Hightide precedent informed the launch table and clearance checks. The [controls and experiments](aim/README.md) describe the differences and limits. The flight model includes drag, lift and changing orientation. Foam properties, friction and aerodynamic coefficients remain estimates.

## Earlier component verification

These fixtures exercise the original component benches. Use [the R4F report](playground.md) for the current intake, match and driver tests.

| Check | Result |
|---|---|
| [Off-center release](feed/rotated-tests.json) | 24/24 at ±5, ±10 and ±18 mm across both 170 and 200 g and two layer weightings. All three shooter contacts engaged. Release took 239–305 ms after feed. |
| [Earlier entry](audit/retest.log) | 24/24 starting near 318 mm. All 24 finer-timestep releases and 36 hold variants passed. |
| [Transfer](audit/corrected.log) | 128/128 combined variations held. Separate fault and sensitivity results are recorded below. |
| [Bench sweep](feed/rotated-tests.mjs) | 1,444 releases. The receiver uses the shorter symmetric turn for each integer heading from −180° through +180°. |
| [Driving sweep](aim/trace2/crossings.csv) | 1,444/1,444 crossings at 1.2 m/s. Every integer chassis heading, both masses and both layer cases. Minimum rim clearance 79.08 mm. Minimum upper and lower roller gaps during hold were 5.28 and 2.33 mm. |
| [Moving offsets](aim/trace2/offset-turn.json) | 24 forward, 24 reverse and 240 extra 3° samples scored. All eight direct-aim controls missed. |
| [Chrome trial](aim/evidence/check.json) | 2.175 m/s with 23.0° lead scored with 128 mm clearance. Direct aim missed by 3 mm. |
| [Viewer](viewer/evidence/results.json) | 361 slider angles rendered. Selection, section, mobile layout, transfer replay and STEP reconstruction passed. |
| [Assembly references](cad/references-final.json) | 2,437 occurrences including six assembly nodes. No duplicate or unresolved definitions. STEP inventories counted 401 fixed and 569 yaw solids. |
| [Deployed yaw sweep](audit/orbits.json) | Circular mesh bands against the chassis and other stage, open guides, rolling interfaces excluded. Clipping the two flagged miters to the intake motor height leaves over 5 mm. This screen excludes collisions within a rigid group. |

The full travel of the viewer slider is separate from the set of actual firing angles. The controller observes cable limits and can delay a shot. Feed authorization ranged from 0.80 to 2.35 s, followed by 237–298 ms to exit. The 2D bend hands its final state to a 3D receiver model. The handoff includes a brief coast. The Seed has no imposed path in flight. The tests use an idealized controller with 0.5 mm sensing.

**Known failures.** With 1–2 mm quantization, zero of eight cases met the hold tolerance. Reduced grip friction passed eight of twelve, reduced drive torque nine of twelve and a separate acceleration disturbance seven of eight. The [adverse driving trials](aim/trace2/adverse.json) include three bore contacts and one miss under hard braking or reduced friction. Recheck friction, feedback resolution and acceleration before field use. The [timestep comparison](aim/trace2/convergence.json) preserves the short reaction spikes in the coarse run.

## Mass and power

The [verification ledger](verification.json) totals 50,711.628 g of modeled dry hardware, including 418.275 g of 1/16-inch polycarbonate sponsor panels and attachment allowances. Battery and bumpers are excluded. An additional 745 g covers power leads, 150 g covers CAN and low-current harnesses, 150 g covers feedback, 255 g covers security and finishing hardware, and 88 g covers two [REV Servo Hubs](https://www.revrobotics.com/rev-11-1855/). Hubs, wiring, sensing and strain relief are budgeted. Their installation and cable sweep still need physical layout.

| [REV PDH](https://www.revrobotics.com/rev-11-1850/) outputs | Proposed loads |
|---|---|
| 0–7 | Swerve drive and steering |
| 8–11 | Barn traction and four-bar drives |
| 12–14 | Retained intake drives |
| 15–16 | Powered bend and linked index |
| 17–19 | Three independent X44 shooter wheels |
| 20–23 auxiliary | roboRIO, two Servo Hubs, radio |

Each 6 V hub gets three [REV UltraSpeed units and one Balanced unit](https://www.revrobotics.com/smart-servo-v2/). Allocate one yaw axis, one lower roller, one geared upper roller and one tip fence per hub. The 6 V stall-current sum is 10.8 A per hub, below the specified 15 A shared output. The simulated peak of 9.48 A covers the six continuous drives only. Input protection, transient battery voltage, wiring, servo thermal limits and the actual 20 N tire preload require a bench test. See [the independent follow-up](review/followup.md) for revised shaft clearance and support deflection. The Barn lock sectors have five 9.40 mm relief bores each and the guides use hard-coated 7075. Check loaded wear and retention.

## Repeat the tests

Use Python 3.11+ and current Node with JSON import attributes. Run `python verify.py` to check the published fixtures and CAD chunks. In a scratch copy, run `python feed/capture_tests.py drive`, `node feed/rotated-tests.mjs` and `node feed/replay.mjs` in that order. From the aim directory run the [moving trials](aim/README.md). The viewer test requires Chrome and a current Node with WebSocket. Use `node viewer/test.cjs` after serving assets are present. The delivered STEP is the complete exchange model. CAD construction scripts record the design operations and refer to the original workstation's vendor and donor geometry caches. Those caches are not part of the simulation tests or the STEP download.
