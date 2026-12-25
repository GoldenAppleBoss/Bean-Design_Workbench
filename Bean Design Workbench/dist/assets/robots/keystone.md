# Keystone · BEAN 1833

## Drive through the pickup

Hold LT and drive the rear bumper toward a Crystal. A 26.9 in slapdown swings down and pulls the ring over the bumper. Compliant wheels press the rim onto spring skids. Two powered belts and tapered fences bring the ring into the scoring rollers. The robot takes one at a time. Center the sticks to request help aiming. Keep driving to retain manual translation and turn control.

Use A or B for L1 or L2. Hold RT near a face and center the sticks. Both masts raise the ring inside the chassis. A single synchronized telescope extends two rails together. Only after the bore is above the target does the elevator descend. The rollers release, lift off the tip and return horizontally before the carriage drops. There is no powered shoulder, wrist or floor claw.

## What wins the match

The Crystal Caverns V2 manual limits possession to one ring and requires direct placement (p. 7). Pages 8–11 define endgame access, ranking points and scoring. Pages 11–12 set the weight, frame, actuator and height limits. The supplied field STEP sets pole, rung and wall locations.

| Action | Target | What changes the choice |
| --- | --- | --- |
| 01 · Auto | Leave and place twice | Run Cave Rush with a free midline. Far Bank reduces reliance on shared supply. |
| 02 · Qualifications | Protect one matching stack per color | Four complete matching stacks take 16 placements. Reserve the last color before starting another stack. |
| 03 · Coop | Send two rings through the opposite Classifier | Count the two points and returned pieces given to the opponent. Drop the trip if supply or time runs short. |
| 04 · Playoffs | Matched upper poles | L2 earns 4 against L1's 3. Prefer L2 while its time per success stays below 4/3 of L1. |
| 05 · Endgame | Default to the 20-point Exit | One climb and three leaves earn Movement. With both partners offline one climb and one leave fall four short. |

With two successful auto placements, 14 more matching placements and a 24 s Coop trip leave 96 seconds, or 6.86 s per placement. One missed attempt reduces that budget to 6.40 s. One preload, four local rings and four from midfield still leave nine rings to find for both bonuses. Count the supply before promising either RP. With both partners offline, prioritize the two Classifier entries and complete Color-Sort only if feeds arrive. The 30-point Gemstone must be available, approached over a clear face and placed upright. It beats a 90% climb on expected points only above 60% completion, before Movement.

## What the library changed

The design review compared a direct floor gripper, a swinging collector and wrist, a fixed chute for low poles, and the selected roller intake with guided linear lift. The driver requirement ruled out a narrow grasp on the carpet. A chute forfeits upper scoring. A swinging wrist adds compliance and crosses the near posts. The dedicated intake adds a handoff, so test its failure before building the full lift.

| Workbench map | Transferred detail | Risk and deciding test |
| --- | --- | --- |
| Pickup · [2056 OPR](#tree/tech-cb12c402d721aad7df-61%3Aconstruction) and [254 UNDERTOW](#tree/tech-ffe1c28c7bdb167b96-49%3Aconstruction) | Float the driven wheel shafts and protect the pivot motor. Keep one deployment pivot instead of a four-bar. | Check a skewed ring over a worn bumper. Increase slot length if the last sprung shaft bottoms. |
| Transfer · [2056 cradle](#tree/tech-cb12c402d721aad7df-62%3Aconstruction) and [254 roller](#tree/tech-ffe1c28c7bdb167b96-52%3Aconstruction) | The ring has no preferred yaw. Use passive fences and common belt speed in place of differential straightening. | Stop the belts if the receiver stays blocked. Reverse to clear. |
| Position · [2056 lift](#tree/tech-cb12c402d721aad7df-64%3Aconstruction) and [254 lift](#tree/tech-ffe1c28c7bdb167b96-51%3Aconstruction) | Paired guides, a tied portal and motors down by the frame. | Measure left and right travel under side load. Published lift times belong to those robots. |
| Reach · [118 ECHO](#tree/tech-ba2298a5d1686ccd7a-91%3Aconstruction) and [2910](#tree/study6-2023-2910%3Aconstruction) | Use a lightweight telescope with adjustable bearing fits and no rotating base. | Check tip settling at 53 in. Sacrifice the longest Gemstone stroke first if overlap is insufficient. |
| Exit · [2056 winch](#tree/tech-cb12c402d721aad7df-65%3Aconstruction) and [254 capture](#tree/tech-ffe1c28c7bdb167b96-53%3Aconstruction) | Two guided hooks feed load directly into the frame. | Inhibit lift on a missing seat signal. Test the brake and one-sided pickup with a restrained load. |

## Package and limits

Three independently steered drive modules fit a 29 in square chassis. The 116 in perimeter leaves 4 in. The rear tie sits below 36 in. The narrow hook tips set the 38.7 in starting height. Maximum sampled height is 50.55 in, an 11.85 in rise. The longest forward stroke reaches 63.9 in from center, leaving 0.6 in against the 50 in outside-frame limit.

Dry mass is a 108 lb allocation against 115 lb. Add 15 lb for bumpers, 14 lb for battery and 3.85 lb for the ring. The point-mass model puts the loaded CG 8.75 in above the carpet in travel and about 14 in at L2. The shortest tip margin to a wheel-support edge in travel is about 0.46 g. The modeled drive force of 224 N corresponds to about 0.36 g at full load. Brake before raising the lift. Do not assume the bumpers support the robot.

Two 6.4 ft legs at 0.26 g take about 3.50 seconds for acceleration and braking. Add 0.91 s for transfer and 1.83 s for L1 for a 6.24 s local target before alignment delays. A full-length Mine round trip or a defended return invalidates that estimate.

## Checks and next bench tests

The CAD export contains 1,797 simplified solids. The motion screen checks the twelve pole envelopes from the field assembly, all four starting stack counts on both levels, the ring bore and bumper crossing. The ring center travels 2.4 in above the tip before lowering, leaving 1.4 in under its lower surface. The rim surrounds the pole before release. During pickup the three sprung rows need about 1.25, 1.10 and 1.88 in of travel. The ground demo is slowed for inspection.

A static cantilever estimate uses two 0.79 × 1.47 in rails with 0.060 in walls and an assumed 10 million psi elastic modulus. Splitting 7.85 lb across the rails gives about 0.06 in tip sag at 32.4 in and 0.31 in at 55.4 in. At 1.5 times load the long estimate reaches 0.47 in. Bearing play, rail self-weight, impact, torsion and oscillation need a separate test. This is a concept model. The drawings do not establish bearing fits, belt tension or fatigue life.

Drive-through simulation supports ±7.5 in lateral center error. Ring centering after capture is prescribed. The test checks acquisition and driver commands, not tire friction. Run matched physical trials at center and both edges with worn and fresh tread. Film the transfer from the side, measure the worst lateral error at the pole after braking and stop extension if the receiver or guide checks fail.
