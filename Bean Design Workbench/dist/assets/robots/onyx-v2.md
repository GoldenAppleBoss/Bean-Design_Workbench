# BEAN Onyx V2 · Crystal Caverns

## Three robots on Cave Exit

Each robot earns 20 points once. Stage all three before the last 15 seconds. The lead takes a central Low and traverses outward twice. Its partner follows the opposite path to High. The third waits for both to clear, then takes the original Low. The central rungs are only 24.3 in apart, so two 32.5 in bumper packages cannot hang there side by side.

| Finish | Xbox | Keyboard | Modeled time after alignment |
| --- | --- | --- | --- |
| Low | Hold LS | Hold G | 2.60 s |
| Low → High | Hold D-pad right | Hold T | 6.10 s |
| Low → High → Traversal | Hold D-pad left | Hold V | 11.60 s |

Center the sticks near either central rung. In Playground, choose Mechanism view and Three Onyx to rehearse with three copies on one alliance. In four mirrored trials the robots began aligned at 0.12, 1.08 and 1.30 m of longitudinal setback. The third also waited 0.60 m to the side. All three finished in 14.43–14.45 s for 60 points. The minimum gap between aligned bumper footprints was about 3.6 in. These are clear-lane simulations with prescribed winch and pivot motion. The remaining 0.55 s is too small to absorb a slow approach or a retry.

## Two powered transfers

The blue and green telescopes pivot in separate planes around a 16.35 in axle height. Geared indexers aim the unloaded pair. The winches move the chassis between fixed bar centers with both pairs engaged. After High is carrying the robot, blue retracts, swings under High and extends again. The elevator stays down.

| Time | Action | Support |
| --- | --- | --- |
| 0–2.02 s | Catch Low and lift the chassis | Blue |
| 2.02–3.34 s | Index green to High and verify both catches | Blue |
| 3.34–4.90 s | Shift 24.56 in to High | Both |
| 4.90–5.92 s | Unload, release and fold blue | Green |
| 5.92–7.63 s | Swing blue through and pull up on High | Green |
| 7.63–8.86 s | Reach the highest bar and confirm both catches | Green |
| 8.86–10.46 s | Shift another 20.96 in outward | Both |
| 10.46–11.60 s | Release and retract green, set brakes | Blue |

The STEP centers are 47.945, 55.68 and 70.63 in. The manual gives 47.4, 55.5 and 70.4 in. Try either set in the CAD viewer. An unconfirmed Low prevents lift. A missed High leaves the robot on Low. A missed Traversal leaves it on High and blocks the adjacent Low.

Team 254’s 2022 Stinger and Team 1678’s weight-driven pivots informed the handoffs. Onyx relies only on the brown rungs and actively aims the free hooks for the second reach. The kinematic model assumes a level chassis. Verify indexer torque, swing, backdrive resistance, line tension, compliance and load sharing on a supported rig before relying on these times.

Sources include Team 254’s 2022 Technical Binder, pages 18–19, the 1678 Robot Reveal 2022 thread on Chief Delphi, post 6, and the 2022 robot library records for both teams.

## Low climb

Onyx V2 climbs the low brown rung for 20 points. V1 carried the hooks 9.49 in ahead of chassis center. V2 puts a pair of 24.7 in spaced forks 0.50 in behind center, close to the predicted balance point. The 25.38 in main package stays low. Only the narrow guides and forks rise above it. The motor, gearbox and common shaft sit at 6.75 in.

| Phase | Time from dock | What to check |
| --- | --- | --- |
| Extend | 0–1.14 s | Two constant-force springs draw the moving stages up while the winch pays out. |
| Capture | 1.14–1.27 s | The bar pushes the dogs down. They spring shut above it and bear against hard stops. A missing switch inhibits take-up. |
| Seat | 1.27–1.66 s | Wind in the slack and seat both forks. Use the Tool camera to inspect the near fork. |
| Pull and hold | 1.66–2.60 s | Both drums lift the chassis 4 in. Apply the shaft brake and unload the motor. |

OP Robotics 2056’s 2022 quick low-rung option informed the short Low sequence. The green arms stay folded for that finish.

## Winch sizing and failure checks

A 12:1 planetary and 12-tooth to 36-tooth reduction drive two 0.75 in pitch-radius drums on a common shaft. A 4 in pull takes 0.85 drum turns. Equal line lengths assume matched pitch diameters, anchored ends, controlled single-layer wraps and pretension. The shaft synchronizes travel but cannot guarantee equal tension.

At 153.05 lb with a ring, weight alone puts about 340 N on each line for a symmetric hang. With a provisional 15 N spring per side, static holding torque at the shaft is about 13.5 N·m. At 1.5 times gravity load plus spring tension, allow 20.0 N·m before further shock allowance. At 75% transmission efficiency that demands about 0.74 N·m at the motor. These are sizing estimates. Brake holding capacity, available torque at speed, current, shaft twist, pawl bearing stress and line terminations still need verification.

The viewer tests a 47.4 in manual centerline and 47.945 in STEP centerline with a 1.5 in diameter bar. These low-winch estimates exclude the diagonal load during the transfer. Select Lose hook signal to see the lift stay inhibited. In Playground each fork must lie within the scoring span and within 12 mm of the bar centerline before the winch can start. The simulation assumes rigid guides. Before any unsupported lift, test capture under yaw and side offset, unequal line stretch, sensor faults, brake loss and dynamic loading on a supported fixture.

## BEAN 1833 · Low travel position

Onyx packs its drive, battery and intake motors into a 26 in square frame. An inclined lift and one powered arm joint move the hand. A fixed 21-tooth sprocket drives a 22-tooth output to change hand pitch one degree for every 22 degrees of arm swing. The 33° lift angle, 8.4 in arm and tooth counts are design estimates.

The [2023 lift study](#tree/study6-2023-4414%3Aconstruction), [carriage detail](#tree/review%3A2023-4414%3Amechanism%3A1) and [linked arm reference](#tree/review%3A2023-4414%3Amechanism%3A2) informed the packaging. The mechanism viewer shows the chain relationship through the stroke.

## From carpet to pole

[1678 · Epsilon, 2024](#tree/study6-2024-1678%3Aconstruction) supplied the wide over-bumper intake pattern. The powered shafts pivot on fixed-length links. The hinge axes coincide with the belt pulleys, so the rims can lift the rollers without changing the drive spans. Spring return keeps pressure on the rim. A tapered tray and bridge support the disc to the transfer belts. The receiver stays on the frame. The outer tread lifts the disc over the rear bumper and the second shaft guides it into the feed belts. The handoff study starts six inches off center. Block the receiver to see where the transfer pauses.

[254 · Backlash, 2019](#tree/history-2019-254-note-3%3Aconstruction) supplied the pivoting Flex Wheel grabber pattern. Here stacked wheels hold the outside edge of a single disc. The throat roller sits behind the opening so the pole can pass through the disc. The fingers spread on release. The Classifier uses powered feed through the same hand. For a cone, nested splines lower the roller ends beside the taper. Both jaws close, retract together and carry the cone upright. The proposed splines need a bench test for side play and binding before detailed design.

## Playground controls

B selects L1, X selects L2, Y selects top cone pickup and A selects center placement. Hold RT to execute. Neutral sticks let the alignment assist finish the approach. Hold LT for rear pickup or request a throw at a Mine. Hold the left stick button for Low, D-pad right for High or D-pad left for Traversal during endgame. A manual practice placement earns no points without endgame access.

| Action | Motion | Check |
| --- | --- | --- |
| L1 | Approach at a 30 in center distance | Raise the disc above the 29 in tip before crossing |
| L2 | Reach to 53 in from chassis center | Clear the lower poles and the 42 in tip before lowering |
| Top cone | Extend above the Cave | Close on the taper before retracting the spindles |
| Center | Dock 29 in from the center | Clear the 11.55 in base and open on support |
| Cave Exit | Stow the hand, align paired hooks and tension the drums | Hold the left stick button near a low rung and let alignment settle |

## Driving and stability

The simulator uses the same manual swerve controller as Hero Heist. Keep the carriage down through the turn. Settle the drive before reaching for L2. The earlier 120.2 lb dry estimate (excluding the new indexers) plus 29 lb of battery and bumpers and 3.85 lb of payload predicts a 8.21 in travel center of gravity. The sampled upper pose raises that estimate to 12.15 in and shifts it 5.31 in forward. The static forward tipping estimate there is only 0.36 g. These are lumped mass estimates and omit dynamic arm and tire loads.

A matched preload plus 15 placements leaves 6.4 seconds per cycle if 24 seconds go to the Classifier and 15 seconds are reserved for the climb. The 6.3 second slider assumes two unobstructed 6.4 ft legs. Test the routes with traffic before using that target.

## When to leave for the Cave Exit

Reserve one robot for the 20-point Exit. With three auto leaves the alliance reaches 26 movement points and earns one RP. If the alliance has Gemstone access, send another robot for the cone. The two low rungs are too close together for two Onyx chassis side by side. The V2 scoring table requires separate brown rungs and full ground clearance for each successful robot.

| Time in seconds | Fastest | Median | Slowest completed |
| --- | --- | --- | --- |
| Matching L1 cycle | 6.38 | 11.10 | 23.25 |
| Matching L2 cycle | 5.30 | 11.65 | 22.73 |
| Commit to hang | 4.17 | 5.65 | 8.53 |

At 11 seconds remaining, leave a crowded lane for the Exit. From an aligned position a ready ring may still be worth placing. The simulator budgets 2.60 seconds for the Low mechanism after docking. Starting behind traffic can cost all 15 seconds and earn zero.

Playground ran 12 matches with six Elite Onyx robots, four scoring routes and three seed groups. A cycle starts at a pole release, includes a new pickup and ends at the next successful pole release. The 716 measured cycles exclude Classifier detours. Of 25 Low attempts, 22 finished. Their 90th percentile was 7.55 s. At 60 Hz the observed mechanism interval was 2.62 s. High was tested in separate driver runs. The sample is too small to infer mechanical reliability. These results describe simulated routes and timing, with no measured hook failure rate. The fastest and slowest samples are scenario bounds.

## Practice configuration and checks

The four modules retain eight propulsion motors. This exceeds the Crystal Caverns drive motor limit. The forks stow at 41.85 in. Traversal peaks at 53.33 in relative to the chassis, a rise of 11.48 in. It reaches 75.96 in above the carpet when suspended. A floor-referenced 54 in cap would rule out this path. The highest cone pickup pose reaches 53.67 in, 11.82 in above stow. The starting height margin is only 0.15 in. Verify wheel compression, assembly tolerances and actual dry weight against the 115 lb limit. The prior estimate already exceeds the dry limit by 5.2 lb before weighing the new indexing drives. It is a practice concept.

The motion checks sample the pole envelope at four stack heights. The disc path and jaw compression are prescribed. The pickup trials check simulated capture and transfer with lateral offsets. They cannot establish real friction, chain backlash or rim deformation. Before fabrication, check belt routing, loaded rail deflection, grip on worn discs and simultaneous hook capture on a supported test fixture. STEP bodies represent concept geometry.
