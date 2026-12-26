# Onyx v25 · A08 winch locks

## Why the hardware changed

V24 could fall through 10° of backlash before its dog engaged. For v25 each 44-tooth rim takes up at most 8.18° after the spring returns. The three-stage winch moves 0.24376 in per tooth. The first handoff targets 11.285 in of lift to leave 0.04792 in before tooth 46 catches at a centered hang. The initial 11.350 in target left 0.11292 in and let the departing hook interfere by 0.022 in during a simulated power cut at 7.283 s with a soft sleeve and a slow spring. The revised profile retained support in this test.

After capture the line transmits load from the drum through the keyed shaft, hub, bonded polyurethane sleeve, toothed rim and spring-return dog to the fixed guide. Three pairs of lugs limit rotation in either direction. Hub and rim lug widths are 39° and 23° with centers 60° apart. Relative rotation of 29° brings them into contact. The internal stop cannot guarantee retention after a bond or centering failure.

Two X60 winches retain 60∶1 reduction. Two X44 pivots retain 233.33∶1. Stator limits are 45 A. The outgoing winch speed targets are 35% and 30.7% of unloaded 12 V speed, respectively, during the first and second transfers. The BEAN elevator calculator at 524.81 lb equivalent line load, 1.138 in drum diameter, 79% efficiency and 7 in line travel rejected 50∶1 at 45 A. It estimated 1.64 s at 60∶1 and 1.75 s at 75∶1. Static holding current at 60∶1 was 30.8 A. The mechanical locks are the long-term support path.

## CAD checks

OpenCascade reimported all eight revised solids. For both mirrored dog and rim pairs the common volume was zero at 41 positions over one tooth pitch. With the dog seated, 0.1° into the loaded flank produced 0.832 mm³ of interference, confirming contact. The opposite 0.1° remained clear. The hub and rim had zero common volume at 0°, ±24.5° and ±29°. Interference began by ±29.1°. The two cartridges together add an estimated 2.8 g.

## Power loss

The planar study used the revised climber on the v24 chassis. Nominal dynamic shear modulus is 4.6 MPa and damping is 4.2 N·m·s/rad. A concentric bonded sleeve with radii 0.592 and 0.996 in and length 0.358 in gives 183.77 N·m/rad using 4πGLrᵢ²/(1−rᵢ²/rₒ²). These material properties are design targets. The model integrates rotor inertia, gravity, delayed ratchet capture, compliant load transfer and unilateral hard stops in 32 increments per 60 Hz controller period.

| Reduced power-cut replay | Cut instants | Max lock reaction | Peak twist | Max drop |
|---|---:|---:|---:|---:|
| 69 kg, 12 V | 691 | 58.56 N·m | 17.28° | 0.733 in |
| 79.35 kg, 10.5 V | 703 | 65.87 N·m | 19.53° | 0.799 in |
| Four combined parameter corners | 5,576 | 82.52 N·m | 26.59° | 1.019 in |
| Twice the integration resolution | 1,394 | 65.76 N·m | 19.50° | 0.797 in |

The 8,364 replays cut power at 1/60 s intervals from 2.80 s through each traversal. All retained support over two seconds. Corners combined 3.68 or 5.52 MPa with 2.1 or 6.3 N·m·s/rad and a 45 ms spring return in place of 30 ms. Ten additional full-solver checks at 79.35 kg and 10.5 V with slow return and low damping also held. Separate maxima were 82.84 N·m reaction, 26.69° twist, 1.021 in drop and 1,360 N effective arm reaction. No case touched the hard stop. Peak loads occur at different cut times.

## Limits before fabrication

A 100 N·m screening load gives 646 MPa nominal tooth bending, 639 MPa dog bending, 505 MPa key shear, 1,026 MPa key bearing, 249 MPa shaft torsion and 7.74 MPa inner-face sleeve shear. Constant-speed closure at the worst sampled approach predicts about 0.0145 in of nose engagement and 739 MPa average projected contact pressure at the screening load. This estimate omits bounce, guide friction and tooth-edge stress.

The steel parts specify a 1,500 MPa minimum yield target. Heat treatment, local notch strength, tooth wear, line strength, spring timing and dynamic adhesion need physical verification. The simulated lock catches the next available tooth after its return delay. Verify that the hardware seats before it skips a tooth. The planar solver constrains roll and yaw and limits free-arm movement after a cut. Large elastomer strain can invalidate the linear model. The screen gives no rated load, fatigue life or guarantee of personnel safety.
