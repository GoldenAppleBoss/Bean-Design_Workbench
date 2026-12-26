# Onyx v26 · exit traversal

## Measured simulation results

The full traversal includes the drive approach, three confirmed captures, two load transfers, and the final stow. Times are from the integrated simulator with the v26 model, dynamic pivot chains and fixed 60 Hz control updates.

| Case | Low seated | Middle seated | Top seated | Supported and stowed | Margin to 15 s | Highest hook envelope |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 69 kg, 12 V | 2.250 s | 3.783 s | 9.400 s | 12.800 s | 2.200 s | 53.528 in |
| 79.35 kg, 10.5 V | 2.267 s | 3.800 s | 9.750 s | 13.200 s | 1.800 s | 53.529 in |

V25 finished in 14.333 s and 14.533 s respectively. The nominal improvement is 1.533 s or 10.7%. The two v26 runs had zero blocked self-contact sweeps, zero pivot current clips and zero chain skips. Peak values across the pair were 515.33 N per high chain strand, 489.70 N per low strand, 43.01 N·m transmitted pivot torque averaged over one controller period, 31.40 A pivot current and 45 A winch current. The winch reached its current limit. The simulation uses the applied current when resolving acceleration.

## Changes and assumptions

The unused hook reaches forward under the first bar while the robot docks. Its reach stays at or below 26.25 in until the pivot is within 5 in of the low bar along the approach. The drive retains the 2.4 m/s cap and square-root braking limit, with a 5.15/s proportional approach. The radial approach uses a discrete braking distance calculated from the sum of the remaining frame velocities. The high hook extension checks both the requested and measured output angle, applying the tighter height bound with a 0.30 in radial reserve. This corrected a transient 53.813 in prediction against the 53.80 in design ceiling. The reported heights use a hook-profile projection at each controller tick.

The pivot loop uses a load-side angle and a motor-side speed estimate. It assumes both are observable. A 10/s position gain and 36/s speed gain give a linear, rigid, unsaturated damping ratio of approximately 0.95 before losses. A 50 N·m·s/rad relative-speed correction acts through the current-limited drive. The free-arm drag saturates at 3.2 N·m and follows tanh(6ω), where ω is output speed in rad/s. Peak rate commands are bounded by 2.55 rad/s or 80% of voltage-adjusted free speed, whichever is lower. The pivot command limit is 13.5 rad/s². Actual rates can differ as the chain unloads. The simulation integrates the pivot controller 12 times per frame and resolves chain impulses in steps of at most 1/3600 s.

The two X60 winches retain 60∶1 reduction and both X44 pivot drives retain 233.33∶1 overall reduction. The two arm assemblies retain the 44-tooth locks, original speed limits for the loaded handoffs, 83 ms seat confirmation and load-based release. Gains and drag are simulation tuning assumptions. Shaft sensing, lash, shock, motor heating and loaded braking still require physical testing.

## Interrupted traversal

The two powered runs supplied one starting state per 1/60 s from first latch until stow. Each state was replayed through the passive planar arrest model for at least two seconds. This study uses gravity, delayed dog engagement, reflected inertia and compliant stops. The model constrains yaw and roll, holds free arms near their cut pose, and does not model every residual chain vibration after power loss.

| Arrest parameters | Starts above 1.1 in | Lost support | Largest lock reaction | Largest twist | Largest drop |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nominal, 32 substeps | 1,262 | 0 | 65.93 N·m | 19.59° | 0.799 in |
| Four material and delay corners | 5,048 | 0 | 83.03 N·m | 26.83° | 1.019 in |
| Nominal, 64 substeps | 1,262 | 0 | 65.80 N·m | 19.55° | 0.797 in |

Nominal sleeve shear modulus was 4.6 MPa, damping was 4.2 N·m·s/rad and spring return took 30 ms. The corners combine 3.68 or 5.52 MPa with 2.1 or 6.3 N·m·s/rad and a 45 ms return. None of the 7,572 above-threshold starts reached the 29° hard stop. The first such cuts occurred at 2.467 s nominal and 2.500 s heavy. Of 162 earlier cuts at or below 1.1 in indicated lift, 94 held clear, 56 returned to carpet and 12 failed to maintain the required 0.10 in clearance. These early cuts receive no guarantee of a suspended finish.

Peak loads occur at different times. Material, release timing and friction are assumed parameters. These checks establish model behavior and provide no hardware load rating.

## Full-solver cross-check

Ten additional 79.35 kg, 10.5 V full-solver cuts tested both shear-modulus extremes, 45 ms spring return and 2.1 N·m·s/rad damping. The cuts span the first transfer, second staging lift, second transfer and withdrawal. All ten retained support without a chain skip, a blocked sweep or hard-stop contact. Separate peaks were 83.21 N·m lock reaction, 26.89° twist, 1,360.29 N effective line reaction and 1.021 in drop. The 29° stop leaves 2.11° of simulated twist margin. The line load is a telescoping-arm reaction and differs from the chain strand load.
