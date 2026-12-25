# BEAN Onyx R11 · Crystal Caverns

## Engineering preview

The model includes WCP motor exteriors, six machined stock members and REV electrical components. Some shafts are shortened in CAD. Polycarbonate panels shield the side belts. The 12 gear trains and custom spline inserts are modeled. Animation follows commands. Belt ratings, structural loads and assembly fits still need verification. Do not fabricate from this preview.

## Three robots on Cave Exit

Stage three robots before the last 15 seconds. Lead with Traversal, send the second robot toward the opposite High and take a central Low with the third. The central pair is only 24.3 in apart. Two 32.5 in bumper packages cannot hang there side by side.

| Finish | Hold on Xbox | Hold on keyboard | Time after alignment |
| --- | --- | --- | --- |
| Low | LS | G | 1.95 s |
| Low → High | D-pad right | T | 6.04 s |
| Low → High → Traversal | D-pad left | V | 11.68 s |

Center the sticks near either Low. In Playground use Mechanism view and select Three Onyx. In the full traversal viewer, select Blue release or Green release, then Play. The camera tracks the unloaded hook at quarter speed.

The lead starts 0.12 m from alignment. Its partners wait 1.08 and 1.30 m back, with the third also offset 0.60 m. The final approach waits for 41.5 in of lead travel to clear the intake. Four rehearsals and four driver-input simulations on both alliances scored 60 points in 14.23–14.25 s. The smallest modeled clearance between aligned footprints including the outer roller was about 90 mm. These runs assume ideal catches and clear lanes. A retry can cost 20 points.

## Rigid J-hooks and powered retraction

Each pair has a pivot drive and a bidirectional winch. Opposite-wound extension and return lines run from matched drums on a common shaft for each pair. Blue has two moving stages and green has three. Hold the loaded pair with its normally engaged brake. Unload the old pair before moving it. The arm follows the fixed rung geometry during a transfer.

Each rigid J has a curved crown and a matching outer doubler. The 2.40 in pocket leaves 0.45 in per side around a nominal 1.50 in bar. Extend the outgoing pair 1.35 in along its axis. Pivot until the bar is 3 in off the arm centerline, then retract. The 0.80 in lip stays rigid. The rear intake tips out 15% for the blue release and 27% for the green release to clear the telescopes. The rollers remain off.

| Time | Action | Support |
| --- | --- | --- |
| 0–1.17 s | Approach beside Low, swing over and seat | Wheels to blue |
| 1.17–2.06 s | Pull up and aim the second pair | Blue |
| 2.06–3.42 s | Capture High and confirm both seats | Blue to both |
| 3.42–4.98 s | Travel 24.56 in outward | Both |
| 4.98–6.03 s | Lift blue off Low, pivot 5.2° and retract | Green |
| 6.03–7.77 s | Swing under High, then pull up on green | Green |
| 7.77–8.98 s | Catch Traversal and confirm support | Green to both |
| 8.98–10.58 s | Travel another 20.96 in | Both |
| 10.58–11.68 s | Unload green, lift, pivot 6.4° and retract | Blue |

Low alone stops after a four-inch pull. A missed first capture inhibits lifting. A missed second or third capture holds the previous rung. Test both sets of centers in the viewer. The field STEP uses 47.945, 55.68 and 70.63 in. The manual uses 47.4, 55.5 and 70.4 in.

## Drive assumptions and prototype checks

At the earlier 153.05 lb loaded estimate, the point-mass study puts peak pair tension near 870 N. At a half-inch drum pitch radius, the two-stage and three-stage cascades require about 22 and 33 N·m of ideal shaft torque at that load. The first return lines on green each see about 1.3 kN assuming equal sharing. Add allowances for losses, shock, line stretch and unequal tension before sizing hardware.

CAD represents motion and cable routing envelopes. It does not resolve every cable termination, bearing fit, pivot transmission or wrap. The simulator prescribes motion and checks seating geometrically. Verify independent seat and tension signals, brake capacity and structural stiffness on a supported fixture. At 40 in reach, a 0.5° angular error alone uses 0.35 in of the 0.45 in side margin. Check bounce and loss of tension before relying on the open hook.

The 2022 library records for 254 and 1678 informed the handoff sequence. Onyx uses its own rigid pockets and powered indexing to work only from the brown rungs.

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

The simulator uses the same manual swerve controller as Hero Heist. Keep the carriage down through the turn. Settle the drive before reaching for L2. The earlier 120.2 lb dry estimate (excluding the new indexers) plus 29 lb of battery and bumpers and 3.85 lb of payload predicts an 8.21 in travel center of gravity. The sampled upper pose raises that estimate to 12.15 in and shifts it 5.31 in forward. The static forward tipping estimate there is only 0.36 g. These are lumped mass estimates and omit dynamic arm and tire loads.

A matched preload plus 15 placements leaves 6.4 seconds per cycle if 24 seconds go to the Classifier and 15 seconds are reserved for the climb. The 6.3 second slider assumes two unobstructed 6.4 ft legs. Test the routes with traffic before using that target.

## When to leave for the Cave Exit

Reserve one robot for the 20-point Exit. With three auto leaves the alliance reaches 26 movement points and earns one RP. If the alliance has Gemstone access, send another robot for the cone. The two low rungs are too close together for two Onyx chassis side by side. The V2 scoring table requires separate brown rungs and full ground clearance for each successful robot.

| Time in seconds | Fastest | Median | Slowest completed |
| --- | --- | --- | --- |
| Matching L1 cycle | 6.38 | 11.10 | 23.25 |
| Matching L2 cycle | 5.30 | 11.65 | 22.73 |
| Commit to hang | 4.17 | 5.65 | 8.53 |

At 11 seconds remaining, leave a crowded lane for the Exit. From an aligned position a ready ring may still be worth placing. The simulator budgets 1.95 seconds for the Low mechanism after docking. Starting behind traffic can cost all 15 seconds and earn zero.

The earlier V2 baseline ran 12 matches with six Elite Onyx robots, four scoring routes and three seed groups. A cycle starts at a pole release, includes a new pickup and ends at the next successful pole release. The 716 measured cycles exclude Classifier detours. Of 25 Low attempts, 22 finished. Their 90th percentile was 7.55 s. At 60 Hz the observed mechanism interval was 2.62 s. High was tested in separate driver runs. The sample is too small to infer mechanical reliability. These results describe simulated routes and timing, with no measured hook failure rate. The fastest and slowest samples are scenario bounds.

## Practice configuration and checks

The four modules retain eight propulsion motors. This exceeds the Crystal Caverns drive motor limit. The forks stow at 41.85 in. Traversal peaks at 52.92 in relative to the chassis, a rise of 11.07 in. It reaches 75.55 in above the carpet when suspended. A floor-referenced 54 in cap would rule out this path. The highest cone pickup pose reaches 53.67 in, 11.82 in above stow. The starting height margin is only 0.15 in. Verify wheel compression, assembly tolerances and actual dry weight against the 115 lb limit. The prior estimate already exceeds the dry limit by 5.2 lb and V3 needs a new mass rollup. It is a practice concept.

The motion checks sample the pole envelope at four stack heights. The disc path and jaw compression are prescribed. The pickup trials check simulated capture and transfer with lateral offsets. They cannot establish real friction, chain backlash or rim deformation. Before fabrication, check belt routing, loaded rail deflection, grip on worn discs and simultaneous hook capture on a supported test fixture. STEP bodies represent concept geometry.
