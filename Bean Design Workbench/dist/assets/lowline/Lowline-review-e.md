# 1833 Lowline Summit E

**Engineering prototype. Fabrication remains on hold.** This revision reconnects the folding arms to the frame and recesses both shooter motors. In the CAD inspector, open Controls and use Detail to inspect either hinge or motor. The hinge views deploy the intake. Drag the Intake slider to follow the full rotation. Hide guards reveals the drive hardware.

[Download the STEP](Lowline-Summit-E.step.gz) · [Part register](summit-e.json) · [Reimport](readback-e.json) · [Independent measurements](checks-e.json)

## Slapdown connection

![Deployed intake, pivot plates and linkage](intake-e.png)

Revision D left both outer travel stops beyond the motor registration plates. Both new 6.35 mm fixed plates span the stowed stop, pivot and deployed stop. A transverse return joins each plate to the chassis beam. Each 6 mm moving cheek rides on a retained sleeve. The left flange drives the cheek through two 3.175 mm dowels. The right journal turns independently. The roller shaft can turn while the hinge is stationary.

The local Team 1678 Epsilon E-0800 STEP, PD-212338, supplied the paired support geometry. Solids 115 and 124 measure 6.35 × 254.00 × 139.58 mm. Solids 111 and 128 provide the 6 mm moving cheeks. The 1.5875 mm outside skins and 9 mm belt tracks carry over. Epsilon uses a separate clevis between the fixed and moving plates. Summit integrates that connection into its cheek and pinned flange to keep the two roller lanes, folded width and belt clearance. The first plate outline touched the apron shaft. The revised leading edge clears its sweep.

| Measured on the reimported STEP | Left | Right |
|---|---:|---:|
| Beam to return, return to plate and plate to sleeve gap | 0 mm | 0 mm |
| Sleeve engagement inside cheek | 5.949 mm | 6.000 mm |
| Nominal radial running gap | 0.0254 mm | 0.0254 mm |
| Radial gap at both outer stop pins | 0.0254 mm | 0.0254 mm |

Both dowels engage the drive flange by 1.702 mm and the cheek by 5.873 mm. Five altered joint configurations exercise missing or misplaced support, stop, dowel and guide failures. See the [joint tests](../../../src/lowline/linkage.test.cjs).

## Shooter packaging

![Rear view of the recessed direct-drive shooter](shooter-e.png)

The local HighTide 4414 TIDEPOD study from 2024 describes a short feed into a fixed-heading differential launcher with four motors. The local index supplies no installed shooter STEP for that robot. Summit keeps its own two direct-drive WCP-0940 X60s and 20-motor budget. The exact positions below come from fitting the motors to Summit's shafts, bearings and ball paths.

Each flange moves from 9.31275 to 7.050 in from center. The motors pass through the sculpted side spars. Three stays and an open end plate surround each motor in place of the gray shells. The black motors lower on the conveyor are separate X44s. Support the shooter before removing the three ties for motor service.

| Measurement | Result |
|---|---:|
| Motor to nearest side of frame, both banks | 73.34 mm, previously 15.86 mm |
| Lower motor to rear of frame | 10.96 mm |
| Outermost guard fastener from center | 10.36 in |
| Motor to spar / end guard, STEP minimum | 2.31 / 2.34 mm |
| Smallest sampled ball to new fixed plate gap | 8.30 mm |
| Motor mounting screw insertion / bottom clearance | 7.14 / 0.93 mm |

The detailed screw threads overlap the modeled tap-drill bore as expected. The reviewer measured insertion separately. A whole-compound boolean on these thread pairs was unreliable.

## Checks and limits

- The reimport has one assembly root, 1,157 placed components and 1,759 solids. The 914 definitions passed the pre-export validity check. There are 286 supplier placements. Sixteen closed belt loops and the separate winch chain envelope remain in the model.
- The estimate is **85.32 lb dry**, including a 1.4 kg reserve and excluding battery and bumpers. Including both gives **102.62 lb** before game pieces. The folding assembly is 5.97 kg. See [balance](balance-e.json).
- The [motion screen](sweep-e.txt) found no overlap candidates across 601 deployment poses and 1,230 loaded lift poses in its tested pairs. An independent review measured 113 selected pairs and checked moving cheek clearances at 13 positions. Other contacts between samples or outside those pairs remain possible.
- In [three automatic shot trials](shooter-fit-e.json), all 18 balls crossed the modeled opening at offsets of −0.75, 0 and +0.75 in. Forced paired feeding missed shots at nonzero offsets. The automatic controller switches to alternating feed. Stow remains inhibited when loaded or when the sensor is lost. The [46 transport and 34 climb cases](results-e.json) include expected fault outcomes. Nominal high and medium holds occurred at 9.39 and 8.82 s. See [power interruptions](arrest-e.json).
- The independent reviewer moved isolated STEP solids, reopened them, transferred the measured shifts into the contact and mass model and reconstructed crossings from trajectories. Lowering the guard by 58 mm raised guard contact from zero to 51.27 N. Lowering the lower shooter shaft by 30 mm reduced its peak contact from 96.06 to 15.48 N. Each change reduced six crossings to zero. Raising the moving cheek centroid 50 mm changed deployed gravity torque from 10.36 to 10.74 N·m. The same solver supplied the trajectories. This checks selected geometry dependencies.

**Before fabrication** resolve the physical 48:1 folding drive assumed by the solver. Peak gravity torque is 11.22 N·m. Qualify the welded returns, journal fit, dowel retention, belt tension, motor cable bends, fastener preload and guard deflection. The 6.55 in low-strike screen still reaches a roller on 33 of 97 sampled approaches. Verify the reduced-drive assembly, bash protection, loaded climb, fall arrest and ball handling on hardware.
