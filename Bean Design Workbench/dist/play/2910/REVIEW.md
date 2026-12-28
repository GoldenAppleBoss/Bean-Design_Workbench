# BioBean and Lowline intake studies

**Simulation and packaging review only. Fabrication approval remains open.** The CAD Inspector shows each mechanism in its host robot. These downloads contain deployed subassemblies, including adapted components from Team 2910 Jack in the Bot's 2026 pivoting intake. The models preserve the donor pivot and linkage geometry. BEAN adapted the width, working rollers, supports and transfer paths for each piece. The competition configuration of the reference assembly is unconfirmed.

| Robot | Deployed CAD | Solid inventory | Included in the download |
|---|---|---|---|
| BioBean | [STEP, gzip](biobean.step.gz) | [432 solids](biobean.csv) | Pickup, entry guides, linked transfer, drive hardware and deployment assembly |
| Lowline | [STEP, gzip](lowline.step.gz) | [388 solids](lowline.csv) | Pickup, guides, side drives, divider and keeper assembly |

Decompress the STEP files before opening them. Units are millimeters. Positive X points left, positive Y rearward and positive Z up. The unchanged robot structure and downstream mechanisms remain in the host. Lowline's original fold gearbox and receiver belts also stay with the host. Do not overlay the new intake on an older, unmodified robot.

CSV rows follow the STEP solid order starting at one. A numbered 2910 solid identifies a retained or adapted source body. Motion groups describe the carrier during deployment. A shaft can spin inside a fixed carrier. The volume column includes simplified drive and packaging envelopes. These inventories do not determine purchase quantities or robot weight. Each row includes the SHA-256 digest of the decompressed STEP.

## Drive changes

**BioBean** uses a 254 × 147.32 mm foam Seed model. Seven pickup tracks lead into a powered upper transfer and a synchronized lower rocker. Split offset shoes clear the reverse feed path. The two entry channels use drilled cheek mounts. Seven transfer shafts have axial retainers. The deployment drive uses a 25 to 1 reducer and 15T to 45T sprockets. A slotted sector provides positive stops through 122.9° of travel. Four motor support slots provide ±1.5 mm of center adjustment. The lower rocker uses a 213-tooth 3M phase belt with a locking eccentric. The modeled flat belts assume 2% installation stretch.

**Lowline** uses a 177.8 mm ball model. Two inboard intake motors feed counter-rollers. The powered divider uses a D-shaft with a lower shoulder and a pinned upper collar. The continuous fold shaft has a half-inch hex section, a 24° clocking angle and an end washer secured by an M5 screw. The 9 mm fold belt uses 125 pitches at 5 mm and a slotted idler. The side drives have indexed eccentric take-ups. Both moving guides have tapped mounts, compression spacers and positive stops.

## Checks on the mounted design

The two STEP files reimported with all 820 solids valid. An independent mechanical review checked 69 selected interfaces. Four deliberate 0.1° overtravel tests engaged the modeled stops. These checks cover the tested interfaces and poses.

| CAD Inspector study | Result | Total duration |
|---|---|---:|
| BioBean · Seed to Silo | Passed | 3.252 s |
| BioBean · Two Seed pickup | Passed | 3.193 s |
| BioBean · Barn Door | Passed | 1.820 s |
| BioBean · Barn ascent | Passed | 6.250 s |
| BioBean · Battery exchange | Passed | 12.000 s |
| Lowline · Pickup and shot | 6 of 6 | 4.635 s |
| Lowline · High climb | Held | 10.865 s |
| Lowline · Medium climb | Held | 10.254 s |

Separate solver tests covered 5,812 flat BioBean entries across yaw, offset, speed and tread speed. Each reached the modeled rear exit from both seat sequences. Maximum combined closure was 19.66 mm against the model's 20 mm limit. Lowline scored all 284 single-ball approaches at each of 1,800, 3,600 and 7,200 Hz. At 7,200 Hz, 35 completion times differed from the 1,800 Hz results by more than 100 ms. The largest difference was 2.18 s. Use these tests to assess modeled outcomes. Timing and foam response still need physical validation.

## BioBean in Playground

While collecting, BioBean limits requested translation to 3.30 m/s. Lower speeds and steering remain under driver control. The drivetrain still accelerates and brakes through the physics model. Press intake before reaching the Seed so the robot can slow down and finish deploying. Full-speed arrivals at 4.51 m/s sometimes missed the index or exceeded 20 mm of combined compression. With the cap, all 222 simulated entries from the two starting pocket states seated below 20 mm of combined compression. This test covers flat Seeds and the sampled positions and orientations.

At nominal carpet height the deployed lead roller first reaches a Seed center about 666 mm away broadside or 691 mm away end-on. If the display says **Back up to deploy**, move away from the wall until the intake can extend, then drive forward again. The interlock does not move the robot for you. A Seed pinned deep in a right-angle corner can remain out of reach even when the bumpers touch both walls.

## Before fabrication

- Verify supplier working loads, pretension, alignment, tracking and bearing deflection. Lowline's estimated peak fold belt tension difference is 730 N, with 0.20 mm nominal edge allowance per side. BioBean's estimated peak deployment chain tension difference is 865 N. These are load differences across the drive, not tension settings.
- Resolve tooth engagement with actual sprockets, links and belts. Two BioBean drive contacts and three Lowline drive contacts still use smooth pitch envelopes that occupy mating tooth space. Check the actual servo, reducer, bearing and fastener packages under load.
- Measure piece compliance, grip and recovery over wear and orientation. Confirm the BioBean reverse route, guide loads, retention, jam recovery and clearance under deflection.
- Reconcile the complete native robot assembly, hardware list, wiring and mass before manufacturing. The match view uses simplified paths for some operations. Lowline follows two nominal retention trajectories into the magazine. Use the CAD Inspector for the detailed contact study.
