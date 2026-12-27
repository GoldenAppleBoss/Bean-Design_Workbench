# Onyx parked at the Cave

**The revised mast and locks pass the nominal 5g member checks under the stated load-sharing assumptions. Onyx has no full-speed crash rating.** The limiting direct approach for the mast is a side strike. A rear strike can give a higher bumper force, while the front bumper and Cave take much of that load. A hard side strike at speed can exceed the yield reference in the guides. A fully seated lock with unmatched flanks can overload a receiver during reversal.

[Open the interactive force chart](envelope.html) in a browser from the checkout. [Download the contact sweep](parked.csv) to compare each assumption.

## What changed

The [full-height locks](../bumper-hold/README.md) transmit load directly between the two rail pairs, the carriage and the arm hubs. This takes holding load off the belt and reducers at the stationary index. The [rail design](../bumper-mast/mast.md) adds closed, ribbed sections, extends the first guide overlap from 2.414 to 3.094 in and retains the original stroke. The carriage does not need to move the intake. Twelve moving dogs in eight links use three banks. Inspection CAD includes the barrels, windings, magnets and mating sockets. This is a custom actuator design requiring qualification.

The controller waits for a stationary chassis, low relative rates and settled alignment within 0.0003 in for 40 ms. It rejects the overshoot near full stroke. All three banks travel in sequence with the drives still supporting gravity. The return command waits for retraction. The 15 ms per bank, 30 ms verification budget and resulting lock states are simulated commands. A real installation needs local confirmation of each pin, motor unloading before release, a motion inhibit on faults and an electrical and thermal qualification. There is no lock coverage at intermediate heights or while transitioning.

The [assembly checks](../bumper-step/README.md) cover 107,160 lift-to-intake pairs with 0.124452 in nominal minimum clearance, 281 moving pairs sampled at 95 positions and 284 lock pairs. The [STEP evidence](../bumper-step/evidence.json) includes reimport of all 18 revised solid definitions. Rigid nominal fit cannot establish strength.

## The 5g check

Onyx starts at rest with its mast at the settled Gem index. An opponent strikes the bumper 4.07 in above the floor. No force is applied directly to the mast. The 69 kg project chassis case plus a 1.746784 kg retained load gives **3.469 kN (780 lbf) net horizontal force at 5g**. The installed mass needs a scale check. The two-stage reinforcement alone adds about 2 kg. The 69 kg scenario is a reference gross robot assumption, without adding the same CAD masses twice. The [mass sweep](contact.json) also includes a 79.35 kg robot plus payload.

The [modal analysis](../bumper-mast/design.json) uses the installed cross sections and component masses, gravity, and both horizontal axes. Maximizing each linear response over azimuth includes directions between the 5° increments of the [wheel support table](support.csv). Net horizontal loading spans 1g to 20g. The 5g design input is independent of the collision calculation below.

| Input at the rail feet | Lateral carriage motion | Peak rail bending | Peak guide root | Required arm restraint |
|---|---:|---:|---:|---:|
| Constant 5g | 2.73 in | 27.96 ksi | 37.60 ksi | 15.7 N·m |
| 33 ms half-sine | 1.43 in | 16.03 ksi | 25.28 ksi | 46.9 N·m |
| 50 ms | 2.11 in | 22.05 ksi | 34.08 ksi | 53.3 N·m |
| 67 ms | 2.73 in | 28.11 ksi | 42.18 ksi | 63.6 N·m |
| 100 ms | 3.74 in | 37.83 ksi | 54.07 ksi | 76.3 N·m |
| 150 ms | 4.58 in | 45.42 ksi | 60.10 ksi | 74.9 N·m |

The previous static lateral estimate was 7.10 in. At 150 ms the ratio to the nominal 70 ksi 7075-T6 yield reference is only 1.16 for the guide. The panel buckling estimate is 52.2 ksi. Confirm the actual product, temper, orientation and minimum properties against mill certification. See [ASM wrought alloy tables hosted by NIST](https://materialsdata.nist.gov/bitstream/handle/11115/179/Properties%20of%20Wrought%20Aluminum.pdf?isAllowed=y&sequence=3#page=54). The assumed load sharing, undamped modes and rigid base are important limits. A payload may need another 4.1 in of free radius at 67 ms or 6.3 in at 150 ms, before chassis motion. The clearance to the pole, fingers, game piece and field under impact still needs measurement.

## How hard can a 130 lb robot hit?

The 130 lb figure is total moving mass, 58.967 kg. The closing speed is the opponent speed alone. The 4.8 m/s Onyx setting becomes 4.978 m/s in Playground after its speed multiplier. [Team 5687 reports measuring just over 6.2 m/s](https://www.chiefdelphi.com/t/5687-the-outliers-cad-release-and-our-2024-robot-barry/477880), used here as a severe attainable benchmark. At that speed the opponent brings **365.6 N·s of momentum and 1,133 J**. It needs at least 2.18 m of run-up from rest at an assumed constant 0.9g acceleration. Actual lanes, traffic, traction and gearing may limit speed.

A full-width front strike would have to pass through the Cave. The model considers a rear impact directed into the Cave and a side impact parallel to its face. Contact incidence below is measured from the bumper normal. It differs from load direction relative to the mast.

| Centered normal hit | Exposed side | Rear with front touching Cave |
|---|---:|---:|
| 4.8 m/s | 12.76–31.76 kN | 13.16–31.91 kN |
| 4.978 m/s | 13.23–33.34 kN | 13.65–33.49 kN |
| 6.2 m/s | 16.48–44.68 kN | 17.00–44.88 kN |

| Incidence at 6.2 m/s | Side | Rear |
|---|---:|---:|
| 15° | 15.91–42.66 kN | 16.42–42.85 kN |
| 30° | 14.27–36.88 kN | 14.72–37.05 kN |
| 45° | 11.65–28.15 kN | 12.02–28.27 kN |
| 60° | 8.24–17.73 kN | 8.50–17.81 kN |
| 75° | 3.68–8.53 kN | 3.70–8.80 kN |

**44.88 kN (10,090 lbf)** is the largest calculated opponent contact peak in the completed parked scenarios. This is a conditional estimate. There is no finite maximum from weight and speed alone. A single highly elastic 6.2 m/s case exhausted the front bumper's travel. That row is flagged and excluded from ranges. Further load depends on the backers, mounting compliance and crushing or failure after foam travel runs out.

### How to read the estimates

- [Parked impacts](parked.csv) include 576 cases. The incoming robot and Onyx can translate separately. A rear impact compresses two contacting bumper faces and one additional front face against the Cave. The measured CAD layer is 2.5 in per face. Model the side as free to slide tangentially along the Cave. Bumper force and net force differ. In the rear case, net force on Onyx is opponent force minus Cave reaction, which can reverse during rebound.
- Assume force varies with compression as F = k xⁿ with n = 1 or 2. Set k so a 6.2 m/s normal strike on an immovable reference compresses two faces by 2, 3 or 4 in. Keep that same k for every speed and angle. Each identical single face uses 2ⁿ k. The unloading branches retain 25% or 100% of loading force. These assumptions span soft and hard responses. The actual foam curves are unknown. A 20 μs integration step resolves independent velocities. Halving it checks the largest force at each tabulated speed. Tangential friction, steering force, spin, field flex and local contact patch changes are omitted.
- [Energy checks](contacts.csv) independently calculate 1,512 load cases for specified crush, free or fixed target, 0 or 250 mm yaw offset, three masses and seven angles. Normal energy is ½ m_eff (v cos θ)². For a free target, 1/m_eff = 1/m_opponent + 1/m_Onyx + offset²/I_z. For an immovable target use the striker mass. Average force over displacement is E/d. Peak force for the assumed loading law is (n+1) E/d. The 66.93 kN fixed-target value is an ideal rigid restraint sensitivity. It does not bound a hard stop. These checks prescribe crush independently at each centered strike, unlike the parked integration.
- [Dock projection](parked.json) clips the STEP-derived Cave triangles to bumper height and width. At the proposed centered bumper datum, the 1.557 m target implies 0.29 in of front compression. If the dock coordinate is the raw CAD origin the discrepancy is 2.84 in, greater than the foam depth. The inspector has a simplified 0.98 m radial collider. Therefore the impact model starts at first contact, with zero preload. Verify the docking datum, actual compression and ring or cone reach on the field. The straight frontal route is blocked under either convention.
- [Rocking estimates](rocking.csv) use the wheel track, bumper height, extended mass distribution and three assumed residual chassis heights. They test gravity-barrier crossing with one loaded wheel edge and free horizontal slip. The 180° direct frontal case is a free-standing counterfactual, excluded at the Cave. The reference model predicts possible side rollover for a 100 ms 5g pulse. It can unload wheels earlier. This separate planar calculation omits secondary bumper or frame contact, the pole, tire damping, sliding resistance and yaw. It does not certify stability.

### Why full-speed survival is still open

[Coupled pulse results](shock.json) feed the signed calculated net acceleration, including reversal, into the mast modes over 0.8 s. They sample two contrasting foam assumptions at each speed. They do not feed mast deflection back into contact. For the 6.2 m/s rear hit, both trials put guide stress near 49.5 ksi. For the same speed from the side, guide demand ranges from 65.8 to 97.0 ksi. The hard side trial also reaches 75.4 ksi at 4.8 m/s. Linear results at or above yield flag overload. They do not predict post-yield motion. Whole-robot angular response, pin seating under flash loads, backer attachment and electronics survival remain unverified.

Before competition use, verify seat registration and both flanks under reversed load. Matched pins give a nominal 47.3 ksi bearing estimate in the independent 5g reversal check. A single pin striking first can reach 76.3 ksi. Measure the actuator force and time and confirm all pins clear under load and temperature variation. Use controlled instrumented testing with the actual bumpers, restraint and representative payload. Record acceleration at both mast feet, wheel lift, lock slip, frame movement, permanent set and tip travel. Compare the measured pulse and resulting clearance with the estimates before increasing energy.

## Reproduction

Use the Workbench root, Node 22, Chrome and the Python environment in the [CAD build](../bumper-step/README.md). Use a scratch path for `work`. The viewer generation reads the pinned public predecessor. The [comparison](compare.cjs) verifies the two shipping meshes against that revision, including the untouched intake and transfer occurrences.

```sh
node verification/onyx27/loads.cjs work
python verification/onyx27/bumper/contact.py work
python verification/onyx27/bumper/parked.py work
python verification/onyx27/bumper/shock.py work
python verification/onyx27/bumper-mast/response.py work --output work/mast.json
node verification/onyx27/joint.cjs
node verification/onyx27/inspector.cjs
```

All 631 intake and transfer occurrences match f476378 in both exported models. All 31 handoff and completion times matched exactly. The [43 inspector runs](../scoring-results.json) test operation with nominal loads. The [lock model](../bumper-hold/README.md) and the structural calculations test the independent impact load cases. The inspector runs do not simulate a collision with another robot.
