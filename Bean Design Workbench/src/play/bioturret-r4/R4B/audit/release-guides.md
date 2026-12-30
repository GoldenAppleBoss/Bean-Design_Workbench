# R4F release guides

A reversal unloads the lower grips while the Seed is pitching toward the upper rollers. In [the baseline](original-reversals.json), steps one through three frames after commitment struck the bore on the first Seed. Frames five and six failed on the second. Increasing the roller setpoints alone did not resolve the lateral drift.

The [CAD source](../cad/guides.py) adds three stationary contact surfaces on the moving launch head. Coordinates below are millimetres in the launch frame with the origin on the yaw axis at carpet height. The 12 mm OD, 1 mm wall aluminum tubes have no motor or commanded velocity.

| Tube | Centerline | Reaction path |
|---|---|---|
| Lower cross tube | X 133, Z 456, Y ±50 | Two 3.175 mm stays to miter 4 |
| Side tubes | X −17, Y ±83, Z 497–699 | 4 mm stays to miters 1 and 7 |

Use the original R4F B-yaw STEP and JSON under input/ to run guides.py. For the delivered export we reused the corresponding component BREP cache. The [contact log](guide-fit.log) records the zero-volume mating interfaces. The toe stays sit 1.90 mm off the rotating inner race. The head gains 77.44 g and uses the same 20 high-current outputs. The drive mass and polar inertia samples include all seven new bodies. The upper servo model retains its conservative inertia estimate. The offset handoff closes over 600 ms so a tilted Seed has time to settle during a turning approach.

[Wheel and guide contacts](../../../r4/contact.mjs) use the same normal spring, damping, spin and velocity integration as the launcher. The guide friction coefficients 0.12 at the toe and 0.14 on the sides are dry sliding assumptions for a low-friction coating. Reactions load the head. No translation, rotation or spin reset occurs. The modeled contact surfaces are closed cylinders. End details, stays and weld beads need a loaded clearance check on hardware.

Run `node r4reversal-probe.mjs` from src/play. Each delay uses the original step or ramp, field inventory and two ordered IDs. The test rejects an incomplete wheel contact, bore fault or lost shot. [All 18 timing cases](reversals.json) clear. All 36 shots missed under the disturbed inputs. The [241-point check](dense-reversals.json) uses the same solver with 120 intervals on each half of the Seed medial axis in place of 12. Its minimum modeled clearance was 1.26 mm. Peak guide force was 20.96 N.

The new minimum half-speed Silo margin is 11.74 mm, down from 23.77 mm. The turning grid minimum is 7.22 mm, down from 9.02 mm. Verify with both Seed masses, worn surfaces, chassis flex and actual sensor timing. At 21 N tip load on a 202 mm cantilever, a 12 × 1 mm tube with assumed 69 GPa modulus gives about 1.58 mm deflection under a static end load. That exceeds the smallest bore margin. An additional [compliance sensitivity run](elastic-reversals.json) places the local cantilever stiffness in series with the foam and scales the normal damping by the same ratio. The beam stiffness is 3EI/L³ at the contact location. All 36 releases cleared under this approximation with 1.24 mm minimum clearance. The adverse_shots table in verification.json describes historical bench fixtures. Use reversals.json for live R4F results. Dynamic bending, weld compliance and coating friction remain open physical checks. Simulation only.
