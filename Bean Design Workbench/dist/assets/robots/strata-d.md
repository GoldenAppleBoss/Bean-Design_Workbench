# Strata D · 1833

Crystal Caverns · Short-cycle design study

## A faster route to L1

**Keep the elbow folded.** Receive the ring inside the frame. Use the slope of the elevator to put the bore over the lower pole as the robot finishes the approach. The arm moves just 1.9° between carry and the top of the pole. It moves another 9.1° while lowering the ring straight down. Save the large swing for the upper tier, Classifier and Gemstone.

| Design check | Rev C | Rev D |
| --- | --- | --- |
| Powered positioning axes during cycling | 7 | 4 |
| Powered axes that locate and level the hand | 5 | 2 |
| Overall stowed height | 41.5 in | 38.5 in |
| Ring center in travel | 15.20 in | 11.52 in |
| Dry mass budget | 114 lb | 97 lb |
| Estimated loaded center of gravity in travel | 12.27 in | 9.02 in |
| Estimated static shoulder torque at L2 | 85 N·m | 27 N·m |
| Near L1 cycle target | 6.1 s | 5.2 s |

The remaining controls are collector pivot, elevator height, arm angle and jaw width. The wheel and belt drives, passive spring travel and endgame winches are outside this count on both machines. A fixed fork replaces the slide and jaw drop. Equal sprockets replace powered wrist trim. The new hand takes a wider arc to L2. Keep that path clear while driving.

## What saves time

Compare two 6.4 ft legs from rest to rest. At this distance the robot spends the whole leg accelerating and braking. Increasing only the top speed from 9 to 11.5 ft/s saves **zero**. Each leg takes twice the square root of distance divided by acceleration. The design target assumes the collector deploys on approach and the elevator moves during the return.

| Scenario | Drive | Receive | Align, place and clear | Total |
| --- | --- | --- | --- | --- |
| C at 0.20 g | 3.99 s | 0.80 s | 1.30 s | 6.09 s |
| D at the same acceleration | 3.99 s | 0.76 s | 0.94 s | 5.69 s |
| D at 0.26 g | 3.50 s | 0.76 s | 0.94 s | 5.20 s |

The 0.76 s window runs from first contact to receipt. Allow 0.24 s for final alignment and 0.70 s for insertion, release and lift. Test that the folded arm can return and the collector can deploy in the outgoing drive window. Every second spent waiting on delivery or lining up adds a second to the result. At 6.4 s the two-bonus plan has no spare time.

**Separate Playground experiment.** From rest at driver takeover after selecting Leave only, drive station index 1 straight toward negative X. At 60 Hz the first frame across 1.951 m changed from 59 to 53. C and D use 208 N continuous force, 64.86 and 57.15 kg running mass, and speed caps of 2.841 and 3.505 m/s. This run ends at speed with an empty hand. The motion studies show approach distances and contact order. Only a timed test with a moving, loaded assembly can validate the full cycle.

**Test first.** Run 20 matched near cycles with centered feeds, then repeat with ±3 in entry error, skewed rings and a defender blocking the return. Log entry, both receiver edges, lift request, pole alignment and release. Report missed rings and retries with median and 90th percentile times. Require 15 completions inside 96 seconds before counting both bonuses.

## What 4414 built in 2023

HighTide's Tsunami is the starting point for the layout. The important connection is between the opening in the elevator, the second intake and the way the claw changes attitude. A wide opening costs space on both sides of a small chassis. It earns that space when the arm can accept a piece inside the robot and place it on the opposite side.

| Workbench evidence | What it establishes | Decision for 1833 |
| --- | --- | --- |
| [April posts 105, 111 and 122](#tree/review%3A2023-4414%3Amechanism%3A2) | A 26 in square chassis, 12 swerve motors in one configuration, powered cube pickup and deployment, powered arm rollers and unequal sprockets linking arm and claw. | Keep the linked arm and separate collector. Size the base around three drive motors and a clear transfer lane. |
| [Interview study, 2:26–5:35](#tree/study6-2023-4414%3Aconstruction) | The shared claw could handle both pieces. The later cube collector used the opening in the elevator to feed the claw. | Substitute a rear ring collector, a fixed conveyor and a front hand. The cone still goes straight to the hand. |
| [Elevator post 155, June 29](#tree/review%3A2023-4414%3Amechanism%3A1) | An inline 5.6 to 1 reduction on the bottom 2 × 2 tube preserves overlap. A 36-tooth pulley drives an 18 mm HTD5 continuous belt. Four constant-force springs help return the inclined stages. | Package the drives low, support belt redirects on both sides and test return with the arm loaded. |
| [Offseason posts 212, 219 and 222](#tree/review%3A2023-4414%3Amechanism%3A3) | The Chezy robot changed to a lighter arm and wrist. The team also describes a camera tower, ballast and subsequent roller construction. | Keep the April linkage as the reference. Carry the later concerns about tip mass and service access into testing. |

The [elevator photograph](#image=12e462a7f56a668960) shows nested guides and open bays. The [detail photograph](#image=70d7e3cf67eeff0781) shows only a small part of the assembly. HighTide reports switching to 0.75 in bearings after smaller ones damaged tubing. Its [low service burden](#tree/architecture-2023-4414-elevator-note%3Aconstruction) followed careful assembly, full-width idler support and precise tensioning.

The interview study supplies the through-elevator interpretation. HighTide described unequal sprockets. Strata uses equal sprockets because the ring and upright cone both need a level tool. The reduction, geometry and speed estimates below are 1833 proposals.

## Pickup and handoff

Coordinates are inches from the chassis center at carpet height. X points toward the scoring hand, Y left and Z up. The intake is at negative X.

**Start ready.** Fold the intake 118° with the hand already at X4, Z11. Deploy the 19.9 in wide roller to X−25.8, Z3.35 as the driver approaches. A centered 11 in Crystal has ±4.45 in of ideal lateral allowance before guides and yaw. Replaceable shoes take carpet wear. A slip hub and urethane stops protect the drive. Test an oblique impact, a stalled roller and recovery after belt skip before accepting this layout.

**Lift and level.** The first tread draws the rim onto skids. The ring pitches up to about 40°, passes X−17.8, Z8.78 above the bumper and levels onto the fixed runners at Z11. Three spring-mounted shafts follow the rim. Their proposed travel limits are 3.15, 1.95 and 0.38 in. Check spring force and belt take-up with a 3.851 lb ring before setting speed.

**Transfer.** The bridge drives the ring forward between the masts. Its final guide at X−2.6 and the hand's first wheel at X0.1 are 2.7 in apart. For a side contact 5.19 in from center, the circular rim spans about 3.64 in fore to aft. That leaves an ideal 0.94 in overlap, about 20 ms at 47 in/s. Close the receiving belts early. Rounded pulley ends, open jaws or a skewed ring can consume the overlap.

**Confirm before leaving.** The collector motor also powers the bridge. Match surface speeds where both touch the rim. Close the receiving belts before the ring leaves the bridge. Verify both edges and the exit sensor, then lift 0.52 in while the rear pivots home. If receipt fails, hold the hand low, inhibit the lift and reverse all feeds together onto clear carpet. The handoff clip reproduces this failure in slow motion. V2 permits one Crystal and prohibits plowing.

## Lift, place and return

The mast leans 51.34° forward from vertical. For shoulder height H, shoulder X is 1.25H − 17.5. Both sides use a 2 to 1 cascade. The intermediate stage moves half as far as the inner. The 15.5 in arm ends in an 18T to 18T chain pair. The hand stays 6 in ahead of the wrist and 4.85 in below it. Solve the intersection of the shoulder line and the circle centered at the requested wrist. Select the folded solution for L1 and Jewelry. Use the forward solution for L2, Classifier and Gemstone.

| Station | Hand X / Z | Shoulder Z | Arm angle |
| --- | --- | --- | --- |
| Receive | 4 / 11 | 23.28 | −151.35° |
| Carry | 4.65 / 11.52 | 23.80 | −151.35° |
| L1 above tip | 30 / 31.15 | 43.88 | −149.45° |
| L1 engaged | 30 / 28 | 42.74 | −140.33° |
| L2 above tip | 53 / 44.15 | 40.99 | 31.13° |
| L2 engaged | 53 / 41 | 40.09 | 21.82° |
| Gemstone grip | 57.2 / 33.525 | 43.17 | −18.01° |

**Cave.** Keep the ring bottom 1.15 in above the tip while docking. Lower 3.15 in with the centerline fixed. Open only after engagement. Lift vertically before backing away. On L2, swing 13 in short of the dock and slow down before extension. A full stack leaves little room for a tilted ring. Check alignment with neighboring poles occupied.

**Classifier.** Swing 19 in short of the dock. At Z28.6 the ring has 1.15 in overhead clearance in the lower slot. A target 11.5 ft/s carries the trailing edge 9.6 in in 70 ms with 0.93 in ballistic drop. Over a 4.1 in acceleration stroke, the ideal minimum is 10.73 J and 103 N total tangential force. Each belt needs about 1.39 N·m at a 1.065 in effective radius and 64 N normal force at assumed friction 0.8. Test exit speed, pad drag and foam damage before counting Coop.

**Gemstone.** Reserve the near two upper poles. The fixed forks straddle them. Their inner edges pass about 0.13 in outside a nominal pole at Y4.66 with 1.25 in radius. That gap is too small to trust without a loaded test. Close each jaw another 2.2 in around the cone 4.1 in ahead of the hand center. Lift the base to Z42.75, withdraw, then lower onto Jewelry at X27.5, Z2. The 8 in base must finish upright inside a 12 in circle.

**Cave Exit.** Raise both hook crowns from Z37.8 to Z49.7. The higher STEP rung leaves about 0.25 in approach clearance. Verify both contacts before retracting to Z45.15. The 47.4 in manual height and 47.945 in STEP height yield 3.0–3.55 in of wheel lift. A missing contact inhibits both winches. Check asymmetric catches and retention on a restrained fixture.

## Win with weak partners

**0–15 s.** Start on gray tape with one chosen Mine preload. Stay on the alliance half. Leave for 2 points and place a matching L1 for 4 or L2 for 5. The qualification model counts a single L1 preload.

**15–135 s.** Assign one matching pole per color and finish four stacks of four. Keep uncertain colors off those poles. Two entries into the opposing Classifier earn Coopertition without an opposing action. The recipient gets the rings back. Movement needs 26 points. One climb plus one, two or three leaves gives 22, 24 or 26. Two robots on distinct rungs also qualify. One robot alone cannot force Movement or a win.

| Goal after preload | Available time | Maximum average cycle |
| --- | --- | --- |
| Color-Sort | 120 s for 15 | 8.00 s |
| Color-Sort and 24 s for Coop | 96 s for 15 | 6.40 s |
| Both with one full retry | 96 s for 16 | 6.00 s |
| Two Color-Sorts without Coop | 120 s for 31 | 3.87 s |

At 5.2 s the 15 placements leave **18 seconds** after Coop. A preload, four nearby rings and half the eight at midfield give nine of the 18 needed. The other nine must arrive in useful colors. Without close feeds, finish a reachable fourth stack or bank Coop when the score margin permits.

**135–150 s.** Default to the 20-point climb. The Classifier leader gets access to the 30-point Gemstone at 135 seconds. The conservative pickup and placement studies alone take 16.6 seconds before driving between them. Do not budget this route until a legal staged approach, grip clearance and a complete timed return have been demonstrated.

**Playoffs.** At equal success rates, a 4-point upper placement beats a 3-point, 5.2 s lower placement only below 6.93 s. Compare actual points per second with fouls, traffic and loss of access included. Choose L1 when the long arm costs too much time.

## Engineering limits

**Envelope.** A 29 in square frame uses 116 of 120 in. Bumpers span 35.5 in. The hooks set the starting height at 38.5 in. The sampled machine reaches Z50.40 and X63.84, a rise of 11.90 and an extension of 49.34 in. Check tolerances against the 42 in starting, 54 in active, 12 in vertical extension and 50 in horizontal extension limits. The carried cone reaches Z54.75 and X65.3. Keep that route conditional until the treatment of held pieces is confirmed.

**Mass budget.** Allocate 30 lb to frame and drives, 12 to controls, 7 to bracing, 9 to climbing, 8 to intake and bridge, 19 to lift and carriage, 5 to the arm and 7 to the hand. The 97 lb dry target leaves 18 lb to the limit. With 16 lb of bumpers, a 13 lb battery and a 3.851 lb ring the model weighs 129.851 lb. Replace estimates with scale readings before setting acceleration limits.

**Stability.** Three 5 in omni wheels meet the V2 propulsion count. Moving the front pair forward 1.5 in gives a support triangle with contacts at X10.5, Y±10.5 and X−11, Y0. The grouped mass model places the loaded center at X0.29, Z9.02 in carry, X5.12, Z12.82 above L1 and X7.17, Z13.90 above L2. The static forward tipping thresholds are 1.13, 0.42 and 0.24 g. They exclude shock and moving-link inertia. Brake low and limit L2 docking to 0.14 g. Validate lateral traction, slew rate and stopping distance with the arm loaded.

**Actuation.** The L1 motion requests about 49 in/s peak along the rail. With a 2 to 1 cascade and a 36T HTD5 pulley this requires roughly 208 rpm at the pulley. The L2 swing requests 3.05 rad/s at the shoulder. Check simultaneous current draw, spring return, belt tension and brake holding. A 1 in winch radius at 1.5 times running weight requires about 21.4 N·m combined before losses.

**Review status.** The motion screen samples all eight sequences. The STEP uses simplified solids. The pivot spindle and arm stub still overlap nominal mating parts that need bores and recesses. Confirm bearing fits, chain and cable paths, guard clearance, bumper access, deflection, roller compliance, occupied-pole approaches and power-off holds. This is concept CAD.

## Workbench trail

The Agent Map and Golden Rules guided the strategy and mechanism comparison. Season-filtered Evidence.rank searches covered 4414, slanted elevators, virtual four-bars, dual hands, collector pivots and handoffs. The Knowledge tree supplied the following checks on the primary reference.

- [254's 2023 BREAKDOWN, pp. 8 and 15](#tree/tech-1b0b189d42a421199e-83%3Aconstruction) separates cone and cube contact surfaces. [2767's sequence](#tree/study6-2023-2767%3Aconstruction) and [604's handoff](#tree/604-expansion-2023-2%3Aconstruction) support a distinct direct cone path and coordinated roller exchange.
- [1778's 2024 collector](#tree/study6-2024-1778%3Aconstruction) separates deployment and intake power. [2974's pivot belt skip](#tree/study6-2024-2974%3Aconstruction) makes output angle sensing important. [1690's low feed](#tree/physical-2024-1690-low-feed%3Aconstruction) motivates a lower kicker test if the first tread drags the ring.
- Compare [direct pickup and a separate collector](#tree/compare/possession-handoff) and [low and raised transfer](#tree/compare/low-versus-raised). Workbench practices include BP-60, 76, 120, 122, 155, 215, 255, 264, 303, 310 and 356.

V2 PDF pages 3–7 cover pieces and field hardware, 8–9 rules and timing, 10–12 scoring and 12–14 construction and CAD. Field measurements use the supplied Crystal Caverns STEP with the top of the carpet as zero. The mass, power and cycle calculations are provisional engineering estimates.
