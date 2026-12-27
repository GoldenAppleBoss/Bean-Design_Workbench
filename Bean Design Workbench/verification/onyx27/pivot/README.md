# Onyx intake pivot

The two openings visible from above were pockets cut into one part per side, DR-MOUNTL-0 and DR-MOUNTR-0. The lower section supported the spindle. The raised end stopped the intake at stow. The pockets saved weight but left thin, irregular walls above an unsupported strip of plate.

| Earlier left pivot | Revised left pivot |
| --- | --- |
| ![Old milled tower and narrow arm](before.png) | ![Revised tower, solid stop, wider arm and recessed base screws](after.png) |

Both views isolate the pivot from the stowed CAD. The surrounding cheek, guard, drive chain and module are omitted for visibility. The stop contacts the wide face of the arm at stow and clears it on deployment.

## Stock and assembly

| Component | Stock per side | Work required |
| --- | --- | --- |
| DR-LINK | 3/8 in 7075-T6 plate, 1.500 in across the main section | Cut the arm profile, broach a 0.3755 in hex and drill the two 0.257 in holes at the original 1.552 in spacing. |
| DR-MOUNT and P31-OUT | Two 1/4 × 2-1/4 in 6061 plates | Cut the inner to 4.995 in and the outer to 7.310 in with a single upper miter. The open edge relief in the inner plate clears the roller-drive pulley. |
| P31-FRONT, REAR and CAP | 1/8 in front and rear webs, 1/16 in flush cap | Join both webs to the uprights, cap and base. Leave the rear web set back for pulley clearance. |
| P31-STOP | 5/8 × 3/4 in 6061 solid bar, 2 in long | Join the ends and rear edge to the outer upright. Keep the weld off the contact face and out of the arm sweep. Finish the two stop faces together. |
| DR-FOOT | 3/8 × 2-1/4 × 3.630 in 6061 plate | Replace both the old shoe and the thin bridge. Drill two 0.196 in through holes and counterbore 0.350 in diameter × 0.250 in deep. Seat on the original module spacer. |

These are fabricated supports made from standard stock. Use a fixture, qualify the welds and account for loss of temper in the heat-affected zones. Line-bore each pair of plates after welding, then press the 1/2 × 5/8 × 1/4 in bronze sleeves flush. Gauge the 0.502 in installed bores. The left drive input now runs in sleeves seated directly in both uprights. The separate H0877 housing is retired. Install the recessed module screws before refitting the external panel.

![Section through the left arm and spindle](joint.png)

## Where the loads go

- **Weight.** Each arm uses two 1/4-28 × 1-1/8 in button socket screws in the original Citrus cheek, with load-spreading washers and locking nuts. Seal the composite bores and isolate carbon from aluminum. The thin guard receives no bearing credit.
- **Support.** The 0.500 in journals have 2.260 in between bearing centers, up from 2.035 in. Arm overhang falls from 0.786 to 0.611 in. Four wall edges seat on each base over a combined 1.579 in².
- **Torque.** The existing X44 drives the 16:1 reducer. A one-piece carrier spindle and broached adapter drive the 16T chain sprocket. The chain turns a supported input shaft and five indexed 20T, 24 DP gears drive the left pivot. The output gear and arm engage opposite 3/8 in hex ends on a common spindle. The right spindle is passive. The intake cross tube and cheeks couple the sides. The original roller axes, roller transmission and 2.43 rad deployment travel remain in place.
- **Retention.** Install the end washers and 10-32 screws against the stack, with 0.001 in nominal relief at each spindle end. Check engagement, face contact and end float before applying threadlocker and torque marks. Threaded holes and purchased fasteners use nominal envelopes. The drawing uses the installed model. It omits thread form and manufacturing tolerances.
- **Camera mounts.** VIS-L01 and VIS-R12 are full tapped 6061-T6 carriers. The earlier relief cut passed through their mounting region. Both plates now seat on the fixed braces, with eight fasteners per side. The STEP builder converts all 24 camera placements into the native assembly frame. The closest measured hoist belt gap is 0.071 in. See [vision verification](../../../src/onyx-vision/README.md).

The [team study](precedents.md) covers 2056, 1323, 2910 and 604. Onyx adopts separated support planes and a positive output connection. The check below treats one side as carrying the entire intake.

## Strength and limits

The [arm sections](sections.json) compare the installed models at seven heights, including the hex and both bolt holes. With the same alloy, bending stiffness at the stop section (z = 12.90 in) increases by factors of 3.83 and 4.73 about the two axes. Section modulus increases by factors of 2.81 and 3.12. These ratios describe the arm locally. They exclude fastener play and compliance elsewhere in the assembly.

The [one-sided static calculation](support.json) assigns all 6.65 lb of moving parts to one arm. Estimated demand is 25.3 lbf per cheek bolt and 1,549 psi peak projected sleeve pressure. The [horizontal 5g stow calculation](../lean/structural.json) gives 164.6 lbf at a single active stop and 2.17 ksi nominal arm stress, down from 7.67 ksi. Sharing between stops halves the demand. Modeled clearance to the carriage is 0.048 in after allowances. Acceleration in the opposite direction can lift the arms off the stops. A deployed hit needs a separate test.

**The module connection still needs proof.** The [base calculation](rock.json) estimates 8.84 ksi nominal bending stress across the gross section of the revised base versus 96.78 ksi in the previous bridge under the same one-sided 5g load. The model excludes local counterbore stresses and assumes rigid joints. With only one tower active, the fore-aft load needs a 951 lbf screw couple. A separate lateral case gives an estimated 1,575 lbf per screw for the assumed 0.148 in edge lever. These are reaction estimates. The model shows only 0.155 in nominal thread overlap in each module. Check actual tapped depth, screw material, preload, pullout, spacer rocking and weld integrity on a restrained fixture. No impact rating is established.

**Lifting capacity remains unverified.** The [drive calculation](loads.py) uses the [component ledger](../lean/mass.csv) and mesh centroids. Peak static demand is 7.16 N·m at 104.6° or about 45.1 A with 72.5% assumed efficiency. Using the maximum radius for every part gives 58.3 A. The Inspector uses simplified gravity and a 32 A command limit. At 60 A the calculated 9.22 N·m output gives 99.6 ksi nominal Lewis tooth stress. Measure breakaway torque, current, tracking and heating through the stroke before choosing a current limit. Verify gear material, spindle transitions, fatigue, retention and fastener preload.

The four single-piece elevator rails still exceed the earlier [5g lateral displacement limits](../lean/loads.md).

## Reproducing the checks

Follow the [rebuild instructions](../lean/README.md). Run `python verification/onyx27/pivot/web_section.py` from the Workbench directory with commit 1c69d50 available. Regenerate the drawing with `python verification/onyx27/pivot/drawing.py src/crystal/onyx-r9.bin joint.png`.

- [Drive fit](fit.json) covers four gear pairs at 73 positions each and the installed seating surfaces.
- [Assembly checks](assembly.json) cover the base, tool access, chain, screw stack and adjacent solids. The closest unrelated part to either base is 0.040 in away.
- [Arm sweep](sweep.py) tests 281 positions from stow to 2.43 rad. The only arm-to-tower contacts are the stops at stow. The [moving chain and tray check](travel.json) uses conservative bounding boxes against the fixed bases. The separate carriage sweep checks 695 moving parts against 192 stowed intake parts.
- [Inspector results](../scoring-results.json) record pickup, scoring and climbing on the released geometry. Each of the four deployment gear shafts uses its actual angle during self-collision tests. The Citrus roller locations, transmissions, motor commands and success criteria are unchanged.
