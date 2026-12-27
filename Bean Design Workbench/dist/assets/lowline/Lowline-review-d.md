# 1833 Lowline Summit D

**Engineering prototype for review.** This revision replaces the open belt spans, reinforces the intake and moves both launch motors inside the frame. It preserves the ball axes, two scoring lanes, high and medium climb, and 20-motor configuration of Summit C.

Use **Hide guards** in the offline inspector to see the belts and motors. Select **Show guards** to inspect the installed configuration. Changing visibility leaves the physical model unchanged.

## Measured CAD and mass

| Item | Result |
|---|---:|
| Dry estimate, including 1.40 kg reserve | 86.24 lb |
| Room below the 100 lb dry target | 13.76 lb |
| Battery allowance | 5.90 kg |
| Bumper assembly estimate | 1.945 kg |
| Operating estimate with reserve and no game pieces | 103.53 lb |
| Six additional 142 g pieces | 1.88 lb |
| Moving intake and linked parts | 5.96 kg |
| Stowed intake half-width / half-frame | 12.8425 / 12.875 in |
| Measured X60 can to frame boundary on each side | 15.86 mm |
| Minimum lateral shooter shield screw margin | 2.79 mm |

The dry basis includes the battery mount, restraint, all robot-side wiring allowances, six belt enclosures, both shooter guards and all twenty motors including four servos. Only the battery and bumper group were subtracted. The estimate combines material volumes, stock masses and allowances. Weigh the assembled robot and verify the game-specific inspection basis. The operating load and dry comparison serve different purposes.

## Changes and evidence

1. **Source audit.** The Summit C register used two independent straight bars per loop. Several pulley centerlines differed slightly from their shafts. Rechecked the cached vendor models and BREP fingerprints. Measured the local 1678 Epsilon E-0800 intake STEP, including its 6 mm cheeks, 1.5875 mm outside sheets and 9 mm belt tracks. Applied those dimensions to Lowline's own axes and motion.
2. **Packaging.** Thickened both main arms, reinforced the impact tube to a 0.125 in wall, added returns and service covers to all six intake drives and changed the stops for shaft clearance. The arm folds and the counter roller rides on its own moving carrier. The shooter now uses guarded inboard X60s, with vented removable covers, bored supports and 7075 shaft sockets derived from the actual spline. Remove the cover screws and shell before withdrawing the motor and carrier. Verify cable bends, cooling, tapped engagement, manufacture and service access on hardware.
3. **STEP and motion.** Rebuilt the installed model with 294 vendor register placements plus two separately verified WCP-1118 adapters. The WCP-0563 pulleys are the full supplier model. A 9 mm belt runs between flange shoulders 10.2875 mm apart. Each of 16 belts has two circular returns and two common tangents forming one closed solid. The winch chain has a separate closed travel envelope. Belt backing, clamp drive lands, custom 30T/27T apron pulleys and chain are engineering profiles. Tooth-by-tooth mesh, stock belt pretension and individual chain links remain outside the representation.

| Drive | Pitch path on installed axes | Nearest nominal | Difference |
|---|---:|---:|---:|
| Nose | 754.938 mm | 755 mm | −0.062 mm |
| Corner | 284.771 mm | 285 mm | −0.229 mm |
| Crest | 299.902 mm | 300 mm | −0.098 mm |
| Bridge | 335.347 mm | 335 mm | +0.347 mm |
| Counter roller | 720.000 mm | 720 mm | 0.000 mm |
| Apron | 136.372 mm | 136 mm | +0.372 mm |
| Clamp screws | 131.884 mm | 132 mm | −0.116 mm |

Positive differences indicate stretch required at the modeled centers. Verify availability, tensioning, tracking, flange gaps and engagement before ordering. The apron drive preserves the 10:9 motion ratio. Confirm coupling, supported journals and positive retention at build time. The tightest reviewed pulley-to-lip clearance was 0.0089 in on the apron. The motor tip to cover gap is 0.01925 in. These are nominal dimensions and need a tolerance stack.

## Test record

- The deployment sweep sampled 601 poses with 29,457 moving pairs. The lift screen compared 8,996 pairs across 1,230 frames. Both had zero flagged overlaps within the screen. Parts sharing motion and unrelated stationary pairs need separate checks. See the attached independent measurements. Repeated the registered pulley and adapter checks with changed spline clocking. A 6° clock clears the X44 spline. The zero-degree placement produced 55.26 mm³ interference.
- At a static 400 N center load the bash bar deflected 0.596 mm at 22.47 MPa bending stress. The earlier 0.063 in wall gave 1.008 mm at 37.97 MPa in the same simply supported model. The independent reviewer reimported both wall sections and measured a 40.8% reduction in deflection. This does not rate collision energy, fastener survival or joint flex.
- The bar and cheeks intercept the modeled 7.75 and 8.50 in bumper tops where tread is present. A narrow 6.55 in high corner still reached the central roller at 33 of 97 lateral samples. Keep this risk open. Extending a shield through that space would affect the 7 in pickup path.
- The 46 transport and 34 climb scenarios include deliberate failure cases. Six centered pieces crossed the scoring opening in 4.731 s, 4.721 s with half the timestep. Automatic alternating feed got six at ±0.75 in offsets. Forced paired shots got four. A clear return finished at 5.087 s. Sensor loss and retained pieces inhibit folding. High and medium nominal holds occurred at 9.392 and 8.823 s. These are simulated outcomes.
- With the new mass and centroids, the deployment calculation uses the linked parts' instantaneous gravity torque and estimated inertia. The independent reviewer lowered the virtual bar 55 mm in a disposable configuration. Simulated guard contact increased from zero to 28 N and six successful crossings fell to zero. This checks the tested geometry dependency. The contact model still simplifies the tread, conveyor, piece and field contacts.
- **Fabrication hold.** Peak modeled gravitational demand is about 11.22 N·m. The transport runs assume a synchronized 48:1 folding reduction with 79% efficiency. The STEP lacks a complete physical reducer and linkage for that assumption. A direct drive cannot meet this load at the modeled current limit. The nominal climb also needs restraint, cable, fall arrest and loaded bench qualification. Confirm the remaining low-corner exposure, axial retention, service gaps, belt selection and actual impact capacity before fabrication.

[Scenario outcomes](results-d.json) · [Assembly register](summit-d.json) · [STEP readback](readback-d.json) · [Independent measurements](checks-d.json)
