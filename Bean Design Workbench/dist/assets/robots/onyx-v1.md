# BEAN Onyx · Crystal Caverns

## BEAN 1833 · Low travel position

Onyx packs its drive, battery and intake motors into a 26 in square frame. An inclined lift and one powered arm joint move the hand. A fixed 21-tooth sprocket drives a 22-tooth output to change hand pitch one degree for every 22 degrees of arm swing. The 33° lift angle, 8.4 in arm and tooth counts are design estimates.

The [2023 lift study](#tree/study6-2023-4414%3Aconstruction), [carriage detail](#tree/review%3A2023-4414%3Amechanism%3A1) and [linked arm reference](#tree/review%3A2023-4414%3Amechanism%3A2) informed the packaging. The mechanism viewer shows the chain relationship through the stroke.

## From carpet to pole

[1678 · Epsilon, 2024](#tree/study6-2024-1678%3Aconstruction) supplied the wide over-bumper intake pattern. The powered shafts pivot on fixed-length links. The hinge axes coincide with the belt pulleys, so the rims can lift the rollers without changing the drive spans. Spring return keeps pressure on the rim. A tapered tray and bridge support the disc to the transfer belts. The receiver stays on the frame. The outer tread lifts the disc over the rear bumper and the second shaft guides it into the feed belts. The handoff study starts six inches off center. Block the receiver to see where the transfer pauses.

[254 · Backlash, 2019](#tree/history-2019-254-note-3%3Aconstruction) supplied the pivoting Flex Wheel grabber pattern. Here stacked wheels hold the outside edge of a single disc. The throat roller sits behind the opening so the pole can pass through the disc. The fingers spread on release. The Classifier uses powered feed through the same hand. For a cone, nested splines lower the roller ends beside the taper. Both jaws close, retract together and carry the cone upright. The proposed splines need a bench test for side play and binding before detailed design.

## Playground controls

B selects L1, X selects L2, Y selects top cone pickup and A selects center placement. Hold RT to execute. Neutral sticks let the alignment assist finish the approach. Hold LT for rear pickup or request a throw at a Mine. Press the left stick to climb during endgame. A manual practice placement earns no points without endgame access.

| Action | Motion | Check |
| --- | --- | --- |
| L1 | Approach at a 30 in center distance | Raise the disc above the 29 in tip before crossing |
| L2 | Reach to 53 in from chassis center | Clear the lower poles and the 42 in tip before lowering |
| Top cone | Extend above the Cave | Close on the taper before retracting the spindles |
| Center | Dock 29 in from the center | Clear the 11.55 in base and open on support |
| Cave Exit | Stow the hand, align paired hooks and tension the drums | Keep the hook line 9.49 in forward of chassis center |

## Driving and stability

The simulator uses the same manual swerve controller as Hero Heist with a 4.98 m/s speed target. Keep the carriage down through the turn. Settle the drive before reaching for L2. The 111 lb dry budget plus 29 lb of battery and bumpers and 3.85 lb of payload predicts a 7.07 in travel center of gravity. The sampled upper pose raises that estimate to 11.27 in and shifts it 6.08 in forward. The static forward tipping estimate there is only 0.32 g. These are lumped mass estimates and omit dynamic arm and tire loads.

A matched preload plus 15 placements leaves 6.4 seconds per cycle if 24 seconds go to the Classifier and 15 seconds are reserved for the climb. The 6.3 second slider assumes two unobstructed 6.4 ft legs. Test the routes with traffic before using that target.

## When to leave for the Cave Exit

Reserve one robot for the 20-point Exit. With three auto leaves the alliance reaches 26 movement points and earns one RP. If the alliance has Gemstone access, send another robot for the cone. The two low rungs are too close together for two Onyx chassis side by side. The V2 scoring table requires separate brown rungs and full ground clearance for each successful robot.

| Time in seconds | Fastest | Median | Slowest completed |
| --- | --- | --- | --- |
| Matching L1 cycle | 6.35 | 11.07 | 30.97 |
| Matching L2 cycle | 5.30 | 11.57 | 37.50 |
| Commit to hang | 4.60 | 6.45 | 9.28 |

At 11 seconds remaining, leave a crowded lane for the Exit. From an aligned position a ready ring may still be worth placing. The simulator budgets 3.30 seconds for the climb mechanism after docking. Starting behind traffic can cost all 15 seconds and earn zero.

Playground ran 12 matches with six Elite Onyx robots, four scoring routes and three seed groups. A cycle starts at a pole release, includes a new pickup and ends at the next successful pole release. The 721 measured cycles exclude Classifier detours. Of 25 Exit commitments, 23 finished. These results describe simulated routes and timing, with no measured hook failure rate. The fastest and slowest samples are scenario bounds.

## Practice configuration and checks

The four modules retain eight propulsion motors. The stowed height is 25.38 in. Peak climb height reaches 50.55 in, about 25.16 in above stow. The highest cone pickup pose reaches 53.67 in. This configuration exceeds both the Crystal Caverns drive motor limit and the 12 in vertical extension limit.

The motion checks sample the pole envelope at four stack heights. The disc path and jaw compression are prescribed. The pickup trials check simulated capture and transfer with lateral offsets. They cannot establish real friction, chain backlash or rim deformation. Before fabrication, check belt routing, loaded rail deflection, grip on worn discs and simultaneous hook capture on a supported test fixture. STEP bodies represent concept geometry.
