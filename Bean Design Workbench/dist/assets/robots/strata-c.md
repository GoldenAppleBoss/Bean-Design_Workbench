# Strata C · 1833

**Collect from the rear. Pass the Crystal through the elevator. Swing a shared hand out over the front.** The driver can back into a feed and return to the Cave without turning the robot around. A 20 in arm supplies most of the change in reach. Two short slides finish the placement.

The goal is to captain a Worlds division and reach Einstein. With weak partners, 1833 needs a way to win matches, earn both Coopertition and Color-Sort independently, and still climb. The Gemstone is a conditional 30-point play. Keep a 20-point climb available every match.

## What 4414 built in 2023

HighTide's Tsunami is the starting point for the layout. The important connection is between the opening in the elevator, the second intake and the way the claw changes attitude. A wide opening costs space on both sides of a small chassis. It earns that space when the arm can accept a piece inside the robot and place it on the opposite side.

| Workbench evidence | What it establishes | Decision for 1833 |
| --- | --- | --- |
| [April posts 105, 111 and 122](#tree/review%3A2023-4414%3Amechanism%3A2) | A 26 in square chassis, 12 swerve motors in one configuration, powered cube pickup and deployment, powered arm rollers and unequal sprockets linking arm and claw. | Keep the linked arm and separate collector. Size the base around three drive motors and a clear transfer lane. |
| [Interview study, 2:26–5:35](#tree/study6-2023-4414%3Aconstruction) | The shared claw could handle both pieces. The later cube collector used the opening in the elevator to feed the claw. | Substitute a rear ring collector, a fixed conveyor and a front hand. The cone still goes straight to the hand. |
| [Elevator post 155, June 29](#tree/review%3A2023-4414%3Amechanism%3A1) | An inline 5.6 to 1 reduction on the bottom 2 × 2 tube preserves overlap. A 36-tooth pulley drives an 18 mm HTD5 continuous belt. Four constant-force springs help return the inclined stages. | Package the drives low, support belt redirects on both sides and test return with the arm loaded. |
| [Offseason posts 212, 219 and 222](#tree/review%3A2023-4414%3Amechanism%3A3) | The Chezy robot changed to a lighter arm and wrist. The team also describes a camera tower, ballast and subsequent roller construction. | Keep the April linkage as the reference. Carry the later concerns about tip mass and service access into testing. |

The [elevator photograph](#image=12e462a7f56a668960) shows nested guides and open bays. The [detail photograph](#image=70d7e3cf67eeff0781) shows only a small part of the assembly. HighTide reports switching to 0.75 in bearings after smaller ones damaged tubing. Its [low service burden](#tree/architecture-2023-4414-elevator-note%3Aconstruction) followed careful assembly, full-width idler support and precise tensioning.

The written posts leave the transfer contacts, sensor sequence and some revision boundaries open. The Workbench interview study supplies the through-elevator interpretation. The 27° tilt, arm length, tooth counts, slides, hand and all cycle targets below are 1833 design choices. No 4414 CAD or measured performance is assumed.

## Follow one Crystal

Coordinates are inches from the chassis center at carpet height. X points toward the scoring hand, Y left and Z up. The intake is at negative X.

**Deploy.** Start with the rear collector folded 118° and the hand at X7.83, Z12.80. Swing the collector clear before lowering the hand. A 19.9 in roller lands at X−25.8, Z3.35. Its ideal entry allowance is ±4.45 in around an 11 in Crystal. Guides, wheel spacing and yaw reduce that window.

**Lift and level.** The first tread draws the rim onto skids. The ring pitches up to about 40°, passes X−17.8, Z8.78 above the bumper and levels onto the fixed runners at Z11. Three spring-mounted shafts follow the rim. Their proposed travel limits are 3.15, 1.95 and 0.38 in. Check spring force and belt take-up with a 3.851 lb ring before setting speed.

**Transfer.** The bridge drives the ring forward between the masts. Its final guide at X−2.6 and the hand's first wheel at X0.1 are 2.7 in apart. For a side contact 5.19 in from center, the circular rim spans about 3.64 in fore to aft. That leaves an ideal 0.94 in overlap, only 31 ms at 30 in/s. Close the receiving belts early. Rounded pulley ends, open jaws or a skewed ring can consume the overlap.

**Confirm.** Check the bridge exit and both edges of the ring. Stop at X4, Z11 with a clear 7 in bore. A 10.37 in belt gap compresses each side about 0.315 in. Small ledges support the rim. Raise the hand to X6.14, Z15.20 before folding the collector. On a missed sensor, hold low, stop driving and reverse the hand, bridge and collector together onto clear carpet. Inhibit a second pickup. V2 permits one Crystal and prohibits plowing.

## Solve the linked arm

The inclined carriage puts the shoulder at height **H** and forward position **S = −9.2 + (H − 5) tan 27°**. Moving from H25 to H48 requires 25.81 in along the guides. The arm angle **A** starts at forward horizontal. An open chain runs from a fixed 23-tooth sprocket to a 24-tooth wrist. The relative rotation cancels 23/24 of the arm rotation, leaving **A/24** of pitch. A trim actuator levels the hand at each dock. At transfer it adds 4.79°.

For a level hand, **X = S + 20 cos A + 5.5 + E** and **Z = H + 20 sin A − 6.65 − D**. The slides supply E. The two jaws descend an additional D only for Gemstone pickup. Two moving 16 in rails share a 23.5 in stroke and retain 4.25 in overlap at maximum travel.

| Pose | Hand X / Z | H | A | E | D |
| --- | --- | --- | --- | --- | --- |
| Start | 7.83 / 12.80 | 38.65 | −106.30° | 0 | 0 |
| Handoff | 4 / 11 | 35.8 | −114.84° | 0.41 | 0 |
| Carry | 6.14 / 15.20 | 40 | −114.84° | 0.41 | 0 |
| L1 approach | 30 / 31.15 | 31 | 19.88° | 1.64 | 0 |
| L1 engaged | 30 / 28 | 31 | 10.52° | 0.79 | 0 |
| L2 approach | 53 / 44.15 | 48 | 8.05° | 14.99 | 0 |
| L2 engaged | 53 / 41 | 48 | −1.00° | 14.79 | 0 |
| Lower Classifier | 24.8 / 28.6 | 25 | 30.83° | 1.14 | 0 |
| Gemstone grip | 57.2 / 33.525 | 48 | −12.49° | 19.46 | 3.5 |
| Gemstone raised | 57.2 / 44.15 | 48 | 8.05° | 19.19 | 0 |
| Jewelry release | 34.9 / 3.4 | 25 | −48.37° | 15.12 | 0 |

**Cave.** Swing with the slides in, 21 in short of the final dock. Finish the approach above the pole. Verify the face tag, color and stack height before lowering. Coordinate arm angle and reach to keep the ring centered. The 2.5 in pole gives 2.25 in radial clearance. Target less than 1 in combined lateral error and 0.5 in loaded droop. Lower over the 29 or 42 in tip, open each jaw 1.12 in after engagement, lift vertically and withdraw before folding. Place directly inside the alliance Cave zone. Any exposed part outside the tape remains vulnerable to contact.

**Classifier.** Swing 7 in short of the dock. At Z28.6 the ring has 1.15 in overhead clearance in the lower slot. A target 11.5 ft/s carries the trailing edge 9.6 in in 70 ms with 0.93 in ballistic drop. Over a 4.1 in acceleration stroke, the ideal minimum is 10.73 J and 103 N total tangential force. Each belt needs about 1.39 N·m at a 1.065 in effective radius and 64 N normal force at assumed friction 0.8. Test exit speed, pad drag and foam damage before counting Coop.

**Gemstone.** Approach normal to a flat Cave face with both near upper poles empty. Their axes lie 4.66 in either side of the approach line, under the slide tracks. At grip the jaw drops keep the slides at Z43.675 above the 42 in tips. Close each side another 2.2 in. The shaped pads reach 4.1 in ahead of the ring center to grip the cone 1.4 in above its base at X61.3. Retract the drops during lift. The base clears the tips by just 0.75 in. Withdraw upright, then lower the base to Z2 at X39 on the Jewelry. Open only with the base supported. An 8 in base in a 12 in circle allows 2 in radial error. The cone must remain upright and fully inside at the buzzer.

**Cave Exit.** Fold both mechanisms. Raise two hook crowns from Z39 to Z50 over one unused brown rung. Verify both contacts before pulling to a local crown height of 45.15. The 1.5 in bar center is 47.4 in in V2 and 47.945 in the STEP. Either gives about 3.0–3.55 in of tire clearance. Check the outer hooks against the 28 in usable width. A missing contact stops both winches. Test both ratchets with power off.

## Win with weak partners

**0–15 s.** Start on gray tape with one chosen Mine preload. Stay on the alliance half. Leave for 2 points and place a matching L1 for 4 or L2 for 5. The qualification model counts a single L1 preload.

**15–135 s.** Assign one matching pole per color and finish four stacks of four. Keep uncertain colors off those poles. Two entries into the opposing Classifier earn Coopertition without an opposing action. The recipient gets the rings back. Movement needs 26 points. One climb plus one, two or three leaves gives 22, 24 or 26. Two robots on distinct rungs also qualify. One robot alone cannot force Movement or a win.

| Goal after preload | Available time | Maximum average cycle |
| --- | --- | --- |
| Color-Sort | 120 s for 15 | 8.00 s |
| Color-Sort and 24 s for Coop | 96 s for 15 | 6.40 s |
| Both with one full retry | 96 s for 16 | 6.00 s |
| Two Color-Sorts without Coop | 120 s for 31 | 3.87 s |

At 6.1 s per near cycle, both bonuses leave **4.5 s**. Supply is the limiting assumption. A preload, four nearby rings and half the eight at midfield give nine of the 18 needed. The other nine must arrive in useful colors. Each Mine starts with 12 per color across the field from its Cave. A 35 ft leg at 9 ft/s and 0.20 g takes about 5.3 s. Eight short cycles plus seven 12.8 s Mine returns consume 138.4 s before Coop. Without nearby feeds, finish a reachable fourth stack or bank Coop when the score margin permits.

**135–150 s.** The Classifier leader gets Gemstone access at 135 s. Total score breaks a tie, then FMS chooses randomly. If Coop gives the rival two entries, three home entries may be needed just to lead. Budget the climb by default. From an aligned start, allow 2.5 s to reach and grip, 2.5 to lift and withdraw, 4 to drive and 3 to lower, release and verify. A 30-point cone must succeed over 60% of the time to beat a 90% climb. A 6-point setup cost raises that to 80%, before any lost Movement RP.

**Playoffs.** At equal reliability a 4-point L2 beats a 3-point, 6.1 s L1 until L2 takes 8.13 s. With clean supply, 15 upper cycles at 7.3 s and one lower at 6.1 s take 115.6 s. Add an upper preload, leave and climb for a 90-point target. This fills all upper poles and closes the Gemstone route.

## Compare the layouts

The Workbench matrix holds opponents, partners, a successful climb and a 24 s Coop allowance fixed. Near cycles budget 4 s driving, enough for two 6.4 ft legs at 0.20 g. Arm motion overlaps travel. C allows another 0.5 s for pickup, 0.3 for transfer and 1.3 for final alignment, release and recovery. These are test targets. The animations slow down each operation for inspection.

| Layout | Near / defended | Matched rings including preload | Main trade |
| --- | --- | --- | --- |
| A · Direct ring hand | 6.3 / 8.3 s | 16 / 12 | Fewest transfers, ring only |
| B · Front collector and inclined lift | 6.2 / 8.0 s | 16 / 13 | Shared hand, 49.35 in slide stroke |
| C · Rear collector and linked arm | 6.1 / 7.9 s | 16 / 13 | Through-feed and short reach stages, extra joints |
| Pivoting mast and separate wrist | 6.6 / 8.7 s | 15 / 12 | More moving mass to settle |

| Qualification case | Without 1833 | With C | Added RP for A / B / C / pivoting mast |
| --- | --- | --- | --- |
| Both partners leave | 36–95 | 107–97 | 4 / 4 / 4 / 3 |
| Weak partners, one leaves | 8–73 | 79–75 | 3 / 3 / 3 / 2 |
| Both offline | 0–73 | 71–75 | 2 / 2 / 2 / 1 |
| Defended, one partner leaves | 8–82 | 70–84 | 1 / 1 / 1 / 1 |

These scenarios credit two points to the rival for Coop and assume no scored cone. All controls earn zero RP. A, B and C tie on RP. C earns its place through the shorter slide stroke, rear feed and shared hand. An extra 0.3 s per cycle consumes the entire combined-route margin. Time 15 consecutive placements with interruptions before relying on both solo bonuses.

## Engineering limits

**Envelope.** The 29 in square frame uses 116 of 120 in. Bumpers span 35.5 in. The starting height is 41.5 in. Sampled motions reach about Z52.54 and X63.78, a rise of 11.04 and a forward extension of 49.28 in. Verify the full sweep against 42 in starting height, 54 in active height and 12 in vertical and 50 in horizontal extension. The raised cone reaches Z54.75 and X65.3. Hold that route until the treatment of carried pieces is confirmed.

**Mass budget.** Allocate 30 lb to frame and drives, 19 to the elevator, 8 to the arm, 7 to the slides, 8 to the hand, 9 to collector and conveyor, 11 to climbing, 12 to controls and 10 to bracing and guards. That gives **114 lb against 115**, 143 with 16 lb of bumpers and a 13 lb battery, 146.851 with a ring. Weigh the wrist, jaw drops and carriage first.

| Check | Estimate | Before release |
| --- | --- | --- |
| Kiwi drive | Three 5 in omni wheels respect V2's “below 4” propulsion limit. At 8 to 1 and 85% efficiency, 0.20–0.24 g plus 0.02 g drag needs 5.27–6.23 N·m per front wheel, about 43–50 A stator on the Workbench X60 model. | Test lateral traction, pushing and yaw under load. |
| Stability | Grouped masses put the loaded center at X0.18, Z12.27 in travel and X6.95, Z17.21 at L2. The front contacts at X9 leave a forward tip threshold near 0.12 g. | Slow before extension, limit raised corrections to 0.05 g and stop for placement. |
| Shoulder | At L2, an 8 lb arm, 7 lb slides, 8 lb hand and full ring give about 85 N·m static. Two X60s at 100 to 1 and 75% efficiency need about 44 A each at 1.4 times static torque. | Measure shock, backlash, chain tension and power-off holding. Check both ends of the swing. |
| Climb | At 1.5 times ready weight and 1 in winding radius the two winches need 24.2 N·m combined. | Verify reeving, asymmetric catches and retention on a restrained fixture. |

The simplified model has overlapping hardware at the mast axle, cascade line and carriage. Verify the nested jaw guides and rail channels throughout the 3.5 in drop. The layout still needs detailed bearing pockets, shoulder and axle clearances, chain and cable routing, belt take-up and a battery removal test. Sweep the real parts with worn rings, loaded deflection and occupied adjacent poles. Check the carryover actuator, bumper and possession rules before hardware release.

## Workbench trail

The Agent Map and Golden Rules guided the strategy and mechanism comparison. Season-filtered Evidence.rank searches covered 4414, slanted elevators, virtual four-bars, dual hands, collector pivots and handoffs. The Knowledge tree supplied the following checks on the primary reference.

- [254's 2023 BREAKDOWN, pp. 8 and 15](#tree/tech-1b0b189d42a421199e-83%3Aconstruction) separates cone and cube contact surfaces. [2767's sequence](#tree/study6-2023-2767%3Aconstruction) and [604's handoff](#tree/604-expansion-2023-2%3Aconstruction) support a distinct direct cone path and coordinated roller exchange.
- [1778's 2024 collector](#tree/study6-2024-1778%3Aconstruction) separates deployment and intake power. [2974's pivot belt skip](#tree/study6-2024-2974%3Aconstruction) makes output angle sensing important. [1690's low feed](#tree/physical-2024-1690-low-feed%3Aconstruction) motivates a lower kicker test if the first tread drags the ring.
- Compare [direct pickup and a separate collector](#tree/compare/possession-handoff) and [low and raised transfer](#tree/compare/low-versus-raised). Workbench practices include BP-60, 76, 120, 122, 155, 215, 255, 264, 303, 310 and 356.

V2 PDF pages 3–7 cover pieces and field hardware, 8–9 rules and timing, 10–12 scoring and 12–14 construction and CAD. Field measurements use the supplied Crystal Caverns STEP with the top of the carpet as zero. The mass, power and cycle calculations are provisional engineering estimates.
