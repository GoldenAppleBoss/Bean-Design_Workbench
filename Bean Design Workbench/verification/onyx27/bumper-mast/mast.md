# Onyx mast under horizontal bumper impact

## Mechanical changes

The outer rail has a closed belt channel, an outboard chamber and a raised spine. The middle rail has a taller ribbed chamber. Both retain their upper followers on integral journal lands. The two fixed-to-middle T ways extend 0.340 in farther at each loaded end. A return at each end carries that longer guide around its pulley flange. The overlap at the settled high pose grows from 2.414 to 3.094 in on this interface. The middle-to-inner engagement remains 2.414 in.

The design follows the rigid elevator and protected belt precedents in the 2025-604 and 2023-930 records. Clearance precluded a straight transverse brace through the arm, wrist and carriage sweep. The longitudinal chambers avoid that path. The middle side skin has a 1.2115 in maximum clear width between supports. Removing its internal rib would double the unsupported span and reduce the elastic panel buckling estimate by about a factor of four.

Four finished rails gain 2.1774 kg of section relative to the bored seats. Four replaced caps and sixteen replaced ears recover an estimated 0.1818 kg using 2700 kg/m³, leaving about 1.996 kg of reinforcement. This counts just the changed rail structures and retirements. The locking hardware and seat cuts are separate changes. Commissioning requires a weighed assembly and measured CG.

## Reproduction

Use the workbench root, Python 3.12, NumPy, SciPy, Shapely and Node. The analysis reads the actual packed model. The CAD generator additionally uses CadQuery. The four intermediate `*-world.step` files must first come from the locking-seat generator. Keep output directories separate from source.

```sh
node verification/onyx27/loads.cjs work
python verification/onyx27/bumper-mast/response.py work --output work/mast.json
python verification/onyx27/bumper-mast/response.py work --dx .10 --bins 9 --dt .0005 --pulses .067 .15 --output work/refined.json
python verification/onyx27/bumper-mast/response.py work --payload .65 --pulses .067 .15 --output work/gem.json
python verification/onyx27/bumper-mast/boxes.py work/bumper-hold work/bumper-mast
```

To compare with `f476378`, use its own `loads.cjs` output in place of `work` and pass its binary to the current response script using `--bin`. The external rib shapes and T-guide extension are read from the cross sections. A guide load case assumes the axial lock is engaged, so the older configuration gives a geometric stiffness comparison under the same ideal restraint. This does not recreate the free backdrive of the former hardware.

## Load case

The snapshot is the settled Gem plateau at 3.583 s, x = 54.517092 in and arm angle = 0.024749 rad. At this instant the simulated Gem is still on the pedestal. For a conservative held-object screen, the analysis adds 1.746784 kg at the hand. A second run uses 0.650 kg at that same location. The load is gravity plus a horizontal half-sine of specified peak applied at both base supports from rest. Static means constant horizontal acceleration. There is no approach speed assigned to Onyx.

The beam model integrates biaxial Euler–Bernoulli bending and transverse shear by virtual work through both rails. It cuts the actual guide profiles, holes and stiffener chambers, includes the product of inertia and uses a conservative 0.040 in² shear area in each direction. Assumed elastic properties are E = 9.8 Msi and ν = 0.33. Outer supports are idealized at u = ±12.80 in. Each way takes reaction at the centroids of the outer thirds of overlap. The carriage spans 15.3 in across the rails and 2.9 in along them. Its opposite shoes share yaw and pitch, with roll reacted by the left/right differential. The separate axial and full-yaw operators are alternative lock reactions. They must not be added to the transverse distributed load case.

The model uses signed mesh volume for rail mass, grouped stage hardware, separate left/right carriage and arm masses and a payload. Each rail uses five longitudinal mass bins by default. The compliance matrix and lumped inertia give undamped coupled modes. Each mode is solved for a finite half-sine followed by free vibration. Linear response is sampled every 1 ms for at least 0.8 s. Every scalar demand uses the continuous maximum over horizontal azimuth, |gravity| + hypot(X,Y), at each time. The 0° direction is +X and 90° is +Y of chassis acceleration. Gravity is preserved in the 10g and 20g overload cases.

## Results for packed binary `a1ce24ea`

The carriage group including the retained ring is 9.724 kg. Mast2 and Mast1 are estimated at 2.327 and 3.005 kg. The first three computed natural frequencies are 3.995, 5.603 and 8.410 Hz. The older structure with its own mass estimate gives 2.494 Hz for the first mode.

| Horizontal input | Carriage lateral in | Normal to incline in | Payload radius bound in | Rail bending ksi | Guide root ksi |
|---|---:|---:|---:|---:|---:|
| 5g static | 2.732 | 1.084 | 3.611 | 27.96 | 37.60 |
| 5g 33 ms | 1.431 | 0.843 | 2.040 | 16.03 | 25.28 |
| 5g 50 ms | 2.105 | 1.119 | 2.886 | 22.05 | 34.08 |
| 5g 67 ms | 2.733 | 1.352 | 3.654 | 28.11 | 42.18 |
| 5g 100 ms | 3.742 | 1.639 | 4.864 | 37.83 | 54.07 |
| 5g 150 ms | 4.579 | 1.737 | 5.838 | 45.42 | 60.10 |
| 10g 33 ms | 2.859 | 1.454 | — | 30.55 | 45.43 |
| 20g 33 ms | 5.715 | 2.674 | — | 59.60 | 85.76 |
| 10g 67 ms | 5.464 | 2.470 | — | 54.71 | 79.26 |
| 20g 67 ms | 10.925 | 4.707 | — | 107.90 | 153.44 |

The old 5g static, 67 ms and 150 ms carriage lateral results were 7.095, 4.638 and 9.289 in. Their respective bending screens were 57.69, 39.25 and 74.73 ksi. Large-deflection values or values above yield are overload indicators only. Permanent deformation and post-yield trajectories cannot be inferred from this linear model.

The 0.650 kg case gives 2.440 in lateral motion under sustained 5g, 2.560 in at 67 ms and 4.111 in at 150 ms. Guide root estimates are 35.61, 43.40 and 57.93 ksi. The lighter load raises the first frequency to 4.210 Hz. Its 67 ms root demand is slightly higher than the ring case.

Refining the retained-ring case from 5 to 9 mass bins per rail, 0.20 to 0.10 in integration spacing and 1.0 to 0.5 ms time sampling gives 2.736 in static, 2.735 in at 67 ms and 4.586 in at 150 ms. Peak bending at 150 ms becomes 45.42 ksi and guide demand becomes 60.11 ksi. These comparisons check numerical resolution only.

### Support and clearance requirements

* At 5g and 67 ms the largest reactions per fixed endpoint are 189.5 lbf lateral and 201.7 lbf normal to the incline. At 150 ms these rise to 318.6 and 256.7 lbf, respectively. At the fixed-to-middle guide the corresponding 150 ms maxima per loaded zone are 2614 and 2068 lbf. Different extrema need not occur at the same azimuth. At 150 ms the largest bending is on S0921 at 281.2°, and carriage sway peaks near 270.5°.
* The payload radius uses the norm of the gravity displacement plus the largest singular value of the two horizontal unit responses at each time. It bounds elastic motion at the modeled payload point. Opposite loading of guide faces with 0.002 in lateral and 0.004 in normal one-sided play could add 0.186 and 0.372 in at that point, or 0.416 in in combination. Applied at the nominal outer envelope, allow at least 4.1 in additional space for the 67 ms case and 6.3 in for the 150 ms case before adding chassis translation, rotation, compliance of the robot frame, local arm motion, hand rotation and build tolerances.
* The elevated hand can be beside a scoring target. Remaining clear of the field depends on target pose and whole-robot motion. A target or robot inside that swept region can strike the hand, with a new load path outside this model. Check the hand's outside corners, game piece, cables and neighboring fixed hardware at the actual field pose under controlled loading.

### Local strength and limits

The paired T-guide calculation repeats the bearing and reversible root stress equations from `impact-guide/strength.py`. It assumes both parallel ways share load and each end carries pressure on one third of the overlap. The 150 ms guide screen gives a ratio of 1.16 against a nominal 70 ksi yield reference for 7075-T6. The 10g 67 ms and 20g 33 ms cases exceed that reference. Thread contact, lip edge loading, machining radii, surface damage, fatigue, distorted or misaligned ways and loss of a loaded flank can govern sooner.

For the 0.340 in guide extensions, a uniform loaded length L at each end and reaction R give root moment R × 0.340² / (2 L). The section immediately beyond the original rail end gives a 2.88 ksi peak return bending screen at 5g and 150 ms. Peak mean shear in the rails is 11.76 ksi at that duration. This is a cross-section average and does not resolve local shear flow or pulley journal bearing pressure.

The elastic plate screen uses k π² E (t/b)² / [12 (1 − ν²)]. With k = 4 and simple longitudinal supports, the new middle box skins give 52.2 ksi versus the 45.42 ksi maximum nominal rail bending. The corresponding estimates for closed fixed chambers and the main closed belt channel exceed 88 ksi. For the free edge of the 0.083 in return around a pulley, k = 0.43 over 0.831 in gives 38.8 ksi against the local 2.88 ksi bending check. Values above yield confer no extra allowable stress. This screen assumes flat, continuously supported skin. Interrupted lands, the follower bores, transition shear, small edge distances and local distortional modes still require inspection and proof testing.

Before using the design, verify temper and wall thickness after machining. Confirm support stiffness, pin clocking, guide clearances, load sharing and timing-belt tracking over full travel. With a restrained and instrumented mock load, increase proof loads in steps, measuring accelerations, actual pulse duration, guide strains, displacement and residual set. Inspect both flanks, the pulley returns, bearing lands and mounts for distortion or binding after unloading. The calculated margins depend on seated stops and locked stages. The model does not predict local joint failure, repeated impacts, full-assembly collision safety or the acceleration actually delivered by a particular opponent.
