# Onyx carriage clearance under load

**The simulated scoring motions retain clearance with the assumed supports. Physical clearance remains unverified.** Closing the original gap provides a seat for the return. The structural calculation assumes that the return is joined, the reducer is positively restrained, the attachment screws are seated without slip, and the guides support the carriage. The solid model alone cannot establish those conditions.

## Predicted gaps

The unloaded minimum to the stowed intake is 0.12445 in. For the estimated mass and recorded accelerations, the local calculation leaves 0.09515 in. Subtracting a further 0.02273 in of rail movement leaves **0.07242 in**. A sensitivity check increases the calculated loss by 25% and subtracts 0.040 in of unmeasured relative motion. That leaves **0.01941 in**. The analogous hub check starts from 0.05253 in of packed clearance and uses a 0.020 in allowance for play. These are assumed allowances. They are not measurements or manufacturing tolerances.

| Load case | Roller after elastic loss (in) | Roller with allowances (in) | Hub with allowances (in) |
|---|---:|---:|---:|
| Recorded motion, estimated masses | 0.07242 | 0.01941 | 0.03048 |
| Recorded motion, drive torque | 0.09617 | 0.04910 | 0.03115 |
| Reversed inertia torque | 0.07435 | 0.02183 | 0.02963 |
| 3.4 g resultant at arbitrary angles | 0.02528 | -0.03951 | 0.03000 |
| Simultaneous 3.4 g on X and Z | 0.00104 | -0.06982 | 0.02966 |

Negative reserves mean the model cannot rule out contact. The last two cases combine the full ring with either sign of 22.41 N·m through the close approach. They deliberately decouple load direction and actuator demand from their timing. The last case combines orthogonal components into a 4.81 g resultant. These cases are sensitivity checks. They do not describe measured collisions or establish impact resistance.

## Method and limits

- The two actual CAD web profiles, including the bearing seats and cutouts, are meshed for a linear plane-stress solve with the two screw seats restrained. The calculation considers both extremes of how the transverse load divides between the two webs. The motor torque goes to the positive-Y web through the return.
- The model uses a Young’s modulus of 9.8 million psi and Poisson ratio of 0.33 as elastic assumptions. Compare the [Kaiser 6061 sheet and plate data](https://online.kaiseraluminum.com/depot/PublicProductInformation/Document/1015/Kaiser_Aluminum_6061_Sheet_Coil_and_Plate.pdf#page=1). The return uses the [rectangular section torsion approximation](https://engineeringlibrary.org/reference/beam-torsion-air-force-stress-manual) with a conservative 1.355 in effective height. The gearmotor and bulkhead add bending and rotation.
- The rail estimate combines three simply supported 25.726 in members on one side. It uses reduced bending inertia and shear area for service openings. The numerical check deducts peak rail loss even if peak local plate flex occurs at a different instant.
- The assumption of a rigid stowed intake excludes drum deflection, actual bearing backlash, weld distortion and frame impacts. The model does not establish weld strength, fatigue life, fastener slip, out-of-plane distortion or hard-stop loads. The 0.010 in shoulder-to-plate separation near T0173 and the lack of identifiable reducer retention require a physical mounting check.

## Travel beyond the rear roller

The close approach covers 1,872 samples from −0.5 to +3.5 in of horizontal slide. For the other 6,956 samples, through 54.638 in of horizontal motion, a separating plane bounds rigid clearance to the drum at 1.294 in or more. The later-travel calculation includes a sensitivity for the held Gemstone, using the ring mass at a 21 in lever. Deducting the local and rail displacement estimates and the same penalties leaves 0.1429 in to the roller and 0.0254 in to the rotating hub. These estimates cover the revised parts and motor relative to the drum and boss. They are not a flexible-body analysis of the entire robot.

The final web meshes use 81,225 elements. Refining the web mesh from 0.05 in to 0.032 in changed the predicted roller gap for the inertia case by 0.000125 in. The [computed results](deflection.json) retain both solutions.

## Physical acceptance checks

Verify the guide and belt attachments, the two joined return faces, and a positive reducer torque path first. With the intake mechanically stowed, measure actual cold clearance to the rotating hub and rear drum. Use a restrained fixture and noncontact displacement measurements to check movement during loaded extension and braking on return. Include the held ring and both torque directions. Under the recorded-motion model, the allowance remaining for all extra relative displacement after the 25% penalty is 0.05941 in at the drum and 0.05048 in at the hub. Recalculate with measured dimensions and play. Confirm positive clearance throughout the stroke before treating the machine as ready to run.

## Reproduction

Run these commands at the Workbench root with Node 22, Python 3.12, NumPy, SciPy and Shapely 2. Use a scratch directory for the raw samples.

```sh
node verification/onyx27/loads.cjs tmp/onyx-loads
python verification/onyx27/deflection.py tmp/onyx-loads --spacing 0.05 0.032
```

The [input summary](load-inputs.json) includes the tested HTML and CAD digests.

## Recording the loads

From the Workbench root run `node verification/onyx27/loads.cjs <output-directory>` with Node 22. The script replays the field and open-floor versions of L1, L2, Classifier and Gemstone. It loads the installed inspector and CAD payload, omits rendering and records each integrated motor substep. Run the Chrome tests separately to verify playback.

The 60 Hz controller uses four motor substeps per tick. The eight replays produced 8,828 samples. The table lists separate maxima. They need not occur together.

| Scope | Effective wrist acceleration including gravity | Arm output torque magnitude | Equivalent hoist force magnitude |
| --- | ---: | ---: | ---: |
| Horizontal travel 0 to 3 in, ring held | 19.61 m/s² | 9.93 N·m | 201.2 N |
| Horizontal travel 0 to 3 in, all runs | 33.36 m/s² | 11.21 N·m | 326.9 N |
| Entire runs | 42.92 m/s² | 22.41 N·m | 326.9 N |

The L2 return passes 1.303 in from home with the ring released. At that sample the hoist draws 55 A, the arm delivers 11.11 N·m and the wrist needs support acceleration of (19.41, 0, 27.14) m/s². The simulated controller can run below nominal home on deceleration. L2 reached −0.289 in and open-floor Gemstone reached −0.364 in. Include the negative excursion when checking stops and clearance.

## Output and assumptions

- `summary.json` identifies both source payloads and reports outcomes and maxima. `whole.json` covers all runs. `loads.json` selects −0.5 to +3.5 in horizontal travel, including return overshoot.
- `k` identifies the run, `t` is seconds and `x` is horizontal carriage displacement from home in inches. `a` and `p` are arm and wrist angles in radians. `w` and `alpha` are arm angular velocity and acceleration. `V` and `A` are rail speed and acceleration in SI units. `Ia` and `Ih` are amperes and `Ta` and `Th` are signed output torques in N·m. `load` is `Th` divided by the 85/π mm pitch radius. This represents aggregate tangential drive force before distribution among the stages.
- Required local support accelerations in m/s² are (`pivotAx`, `ay`, `pivotAz`) at the arm pivot and (`wx`, `ay`, `wz`) at the wrist. Reverse the sign for the force each mass applies to the structure. The planar estimate uses chassis translation at 60 Hz, omits chassis yaw and treats the held ring as centered at the grip. `ringX` and `ringZ` give that center relative to the arm pivot in meters. Apply the payload only while held. The controller tick supplies the possession state.
- `masses.json` gives estimated mass `m` in kg and home centroid `P` in inches. Signed triangle volumes and assumed densities yield about 1.51 kg for the carriage, 0.62 kg for the arm and 4.55 kg for the wrist and gripper. The simulated ring weighs 1.747 kg. The script identifies motor and servo allowances. Verify uncertain materials, hardware and centers of mass by weighing subassemblies.
- The solver uses lumped inertia and load torques. For example its 7.2 cos(a) N·m arm load is about 7.11 N·m at home. The estimated arm and wrist alone imply about 10.86 N·m there, or 17.36 N·m with the ring. Treat these as separate load estimates. Adding them together would double-count gravity. Replay times do not demonstrate physical actuator capacity.

## Lift support

The animation prescribes three collinear slides on a 0.65 slope. The CAD shows incline timing belts, including S0759 and S0783 on the inner stage. A distinct cable or clamp tying these belts to the carrier was not identified. The solver does not check belt anchorage or rail reactions.

A STEP check of the negative-Y side found a 0.002 in lateral gap between H0313 and S0757, consistent with a side liner. S0826 is 0.035 in from guide cap S0758 and 0.2347 in from S0759 at home. Bearing S0828 ends at Y = −7.3175 in while the cap stops at −7.395 in. Translation along the rail cannot close the 0.0775 in lateral separation. The side liner alone does not establish the guide reaction perpendicular to the rail within the lift plane. Verify the load path, belt retention, guide engagement and deflection before relying on a restrained-carriage analysis.
