# Sounder · BEAN 1833

## Drive and score

Lead with the rear bumper and hold LT. A 26.9 in slapdown uses compliant tread and spring skids to lift a flat ring onto two belts. The guides center the ring between the six rollers. Keep driving through contact. Capacity is one Crystal.

Choose L1 or L2 with A or B, then hold RT near the face. Center the sticks for alignment. For L1 the elevator takes the short path with the shoulder folded. For L2 the paired arms roll up through the open center of the lift. The belt reference keeps the bore horizontal. Both placements lower the ring around the pole before release.

During the last 15 seconds with Gemstone access, approach a clear face empty and hold X on Xbox or E on the keyboard. The roller hand drops around the cone above its base. It lifts straight off the pin and tilts 18° for travel. Approach Jewelry and use the same command to turn the cone upright. The base touches the platform before the rollers open. In CAD choose Tool and quarter speed to inspect the grip. Pause on any frame to export its robot pose.

## Packaging decisions

| Library reference | What carries over | What changes here |
| --- | --- | --- |
| [4414 Tsunami · elevator](#tree/review%3A2023-4414%3Amechanism%3A1) and [lift photo](#image=12e462a7f56a668960) | Keep the hoist motors low and leave a wide bay between belted guides. | A 0.86 in forward shift per inch of rise moves the shoulder toward the Cave. Separate side bearings leave the path through the mast open. |
| [4414 · arm and collector](#tree/study6-2023-4414%3Aconstruction) and [2023 linkage](#tree/review%3A2023-4414%3Amechanism%3A2) | Separate rapid floor collection from accurate placement. Reference the tool angle mechanically. | Two fixed 22.75 in box members move as one shoulder. Equal pulleys level the head and a geared input trims wrist pitch. The long horizontal slides from Keystone are gone. |
| [2056 · 2025 hand](#tree/tech-cb12c402d721aad7df-63%3Aconstruction) | Keep mass near the wrist and form the roller supports around an open mouth. | Two C-shaped returns flank the piece. An opposed screw closes both roller groups. A narrow inner section passes the closest upper post. The cone contacts the rollers 1.875 in above its base. |
| [2056 · pickup](#tree/tech-cb12c402d721aad7df-61%3Aconstruction) and [254 · intake](#tree/tech-ffe1c28c7bdb167b96-49%3Aconstruction) | Allow compliance at the roller shafts. Keep a wide pickup area. | One pivot carries the floor rollers. The narrow hand stays inside during pickup. Test offset entries and worn tread on the real ramp. |
| [2056 · winch](#tree/tech-cb12c402d721aad7df-65%3Aconstruction) and [254 · hooks](#tree/tech-ffe1c28c7bdb167b96-53%3Aconstruction) | Carry endgame loads through side guides. | Check both hooks on the low rung before winding. The motion study can inhibit the lift on a missing signal. |

A direct hand pickup of loose rings would require precise driving. A fixed chute would give up upper placement and cone handling. The chosen package keeps the wide collector. The wrist earns its own drive by controlling the cone during transfer. A common shoulder and a single lift coordinate both sides. Their synchronization under load is a prototype requirement.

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

The 30-point cone is worth attempting over a reliable 20-point climb when its success probability exceeds two thirds of the climb probability, assuming identical opportunity costs. Budget 3.9 s for pickup and 2.25 s for placement in Playground. Allow the remaining 8.85 s for both approaches, transit and settling. Choose the climb early if the two adjacent upper poles at every approach are occupied. CAD inspection clips run more slowly than match actions.

## Envelope and stability

| Check | Modeled result | Remaining margin |
| --- | --- | --- |
| Frame | 29 × 29 in, three propulsion motors | 4 in of perimeter |
| Start | 41.33 in at hook tips, main mast about 31 in | 0.67 in below 42 |
| Robot at maximum height | 52.48 in at L1, 11.15 in of rise | 0.85 in below allowed rise |
| Forward extension | 64.01 in from center, 49.51 in beyond frame | 0.49 in |
| Closest post | 0.87 in sampled clearance | Allow for play, steering error and flex |
| Dry allocation | 108 lb | 7 lb before the 115 lb limit |

With a 15 lb bumper set, 14 lb battery and assumed 3.85 lb payload, the point-mass estimate puts travel CG at 9.34 in. The three-wheel support triangle gives a limiting lateral acceleration of 0.47 g in travel. The forward tipping threshold falls to 0.33 g at full cone reach under that load case. Brake before extending and fold before translating. Travel times, mass, grip and traction are estimates.

Using a pair of 0.85 × 1.72 in tubes with 0.060 in walls and 10 million psi modulus gives 0.073 in static bending at the contact point for 9.85 lb concentrated there. At 1.5 times that load the estimate rises to 0.110 in. This model includes the moment of the 14.75 in hand and assumes a rigid wrist. Bearing play, wrist compliance, tube weight, belt stretch and lateral oscillation require a loaded test.

## Release checks and prototype risks

The 1,907-body concept uses one set of joint coordinates for the CAD viewer, STEP export and Playground. The motion screen samples 3,615 poses against the field STEP, including all twelve scoring posts, four stack counts per level and the rear bumper crossing. A second pass checks arm length, cone attachment, flange clearance and placement continuity. The nearest post forced a 0.75 in longer wrist offset. The earlier corner approach displaced the bumper, so the driver assist uses flat faces and retracts if alignment is lost.

The cone has a 4 in base radius but only about 2.96 in radius near the middle tread. A 5.82 in closed roller gap gives about 0.05 in nominal squeeze per side there. Test pull-out force while pitching the wrist and braking. The hand path is prescribed in the simulation. It cannot establish retention on a dusty cone.

Before cutting parts, measure loaded tip error at the near upper post, check all pinch points and the slide-to-arm cable path, then verify the frame, height and extension with the actual hardware. Test return springs, hook loading, drive current, arm braking and grip force. Simplified solids and sampled clearance checks do not establish full self-clearance, fatigue life or fabrication readiness.
