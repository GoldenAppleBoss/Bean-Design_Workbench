# Onyx intake pivot and external camera mounts

The left arm drives the intake. Both towers carry it. The previous short link used a single round attachment at the cheek, with no second bolt to react a turning moment. A circular spindle in a circular bore also left the means of transmitting torque unspecified.

![Section through the left arm and spindle](joint.png)

## Where the loads go

- **Weight.** The four Citrus bars transfer load to the original cheeks. Each cheek uses both existing 0.257 in bores, 1.552 in apart, to engage one 0.275 in thick 7075-T6 arm. Two 1/4-28 × 1 in socket screws, load-spreading washers and prevailing-torque nuts clamp each stack. Check the composite bearing surfaces and isolate exposed carbon from aluminum. The thin guard receives no bearing credit.
- **Support.** Each 0.500 in journal turns in two 0.250 in long bronze sleeves spaced 2.035 in center to center. The arm center is 0.786 in beyond the outer bearing. The machined tower transfers both reactions into the saddle. Cut relief for both existing jackshaft pulley flanges. Line-bore after joining, gauge running fit after pressing and verify the two stowed stop faces meet together.
- **Torque.** The existing X44 drives the 16:1 reducer. A one-piece carrier spindle and broached adapter drive the 16T chain sprocket. The chain turns a supported input shaft and five indexed 20T, 24 DP gears drive the left pivot. The output gear and arm engage opposite 3/8 in hex ends on a common spindle. The right spindle is passive. The intake cross tube and cheeks couple the sides. The original roller axes, roller transmission and 2.43 rad deployment travel remain in place.
- **Retention.** Install the end washers and 10-32 screws against the stack, with 0.001 in nominal relief at each spindle end. Check engagement, face contact and end float before applying threadlocker and torque marks. Threaded holes and purchased fasteners use nominal envelopes. The drawing uses the installed model. It omits thread form and manufacturing tolerances.
- **Camera mounts.** VIS-L01 and VIS-R12 are full tapped 6061-T6 carriers. The earlier relief cut passed through their mounting region. Both plates now seat on the fixed braces, with eight fasteners per side. The STEP builder converts all 24 camera placements into the native assembly frame. The closest measured hoist belt gap is 0.071 in. See [vision verification](../../../src/onyx-vision/README.md).

The [team study](precedents.md) covers 2056, 1323, 2910 and 604. Onyx adopts separated support planes and a positive output connection. The check below treats one side as carrying the entire intake.

## Engineering limits

| Static estimate | Result |
| --- | ---: |
| Carried assembly | 6.31 lb |
| Peak gravitational torque at 104.66° deployment | 7.08 N·m |
| Conservative load per attachment screw without friction | 25.6 lbf |
| Nominal bearing stress in the composite cheek | 0.43 ksi |
| Arm throat bending stress | 1.60 ksi |
| Combined spindle stress at the reduced section | 13.51 ksi |
| Worst projected bronze bearing pressure, including gear reaction | 1,550 psi |
| X44 stator current to balance gravity at peak | 44.5 A |

The [calculation](support.py) uses the [actual occurrence ledger](../lean/mass.csv), mesh centroids and conservative force addition. See [all results](support.json). It assumes 72.5% transmission efficiency across two planetary stages, the chain and four spur meshes. The static estimate excludes acceleration, backlash impact, shaft transitions, fatigue and thermal loading. The motor current is sensitive to drivetrain losses. Assigning each part its largest model radius raises the estimate to 56.6 A.

**The Inspector run cannot certify lifting capacity.** Its simplified gravity term and 32 A command limit predate this revision. At that limit the drive cannot balance the modeled assembly at its worst angle. At 60 A the estimated output is 9.22 N·m, with a nominal Lewis tooth stress of 99.6 ksi. This sensitivity case is not a continuous-current recommendation. Verify tooth material and hardening, shaft shoulders, sleeve pressure and duty cycle. Support the mechanism on a fixture to measure breakaway torque, lifting current and heating through the stroke. Verify the passive side tracks the driven side under a one-sided load and check cheek deformation, hole damage and fastener preload after repeated cycles.

At stow, the machined abutments take the inward load. In the [horizontal 5g model](../lean/structural.json), contact at just one stop produces 162.6 lbf at the land and 7.67 ksi nominal arm bending stress. Two stops sharing equally halve those values. The estimate leaves 0.04084 in of carriage clearance after play and allowances. An outward acceleration can unseat the arm. Do not credit these stops as a two-way lock or apply this result to a deployed impact.

The four elevator rails remain single pieces. No torque boxes, adhesive strips or free return reels are fitted. The existing [full-extension sway failure](../lean/loads.md) still applies.

## Reproducing the checks

Follow the [rebuild instructions](../lean/README.md) with CadQuery, NumPy, Shapely, Matplotlib and python-fcl available. The [drive check](check.py) measures tooth profiles at 73 angles across one pitch of each of four gear pairs and tests the stowed drive against nearby components. The [fit report](fit.json) records the results. The [arm sweep](sweep.py) samples 281 positions through the installed stroke, checking the two arms, through hardware and supports. The only arm-to-tower contacts are the two intended stops at stow. The four measured spindle-to-bearing radial gaps stay above 0.0008 in in the tessellated geometry. The separate carriage check covers 695 moving parts and 182 stowed intake parts.

In the first Inspector run the output gear jammed against an idler. The display rotated both gears, but the self-collision model grouped the idlers with the stationary frame. The [viewer build](../lean/viewer.py) now evaluates each of the four shafts at its actual angle. The checker still evaluates contact between mating gears. No collision pair was suppressed.

From the Workbench root, regenerate the drawing with `python verification/onyx27/pivot/drawing.py src/crystal/onyx-r9.bin joint.png`. Verify the native camera placements with `python src/onyx-vision/verify_carriers.py`. The [Inspector results](../scoring-results.json) record playback on the released geometry.
