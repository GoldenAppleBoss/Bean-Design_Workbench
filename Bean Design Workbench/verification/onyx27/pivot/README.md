# Onyx intake pivot

The moving plate now extends from the deployment spindle past the original two cheek bolts to three more holes in the existing Citrus assembly. Each tower also connects to the front frame rail. The five deployment gears sit in a bolted housing that supports both ends of the idler pins.

| Earlier two-bolt connection | Revised five-fastener connection |
| --- | --- |
| ![Narrow arm at full deployment](before.png) | ![Ribbed load plate spanning the side of the intake](after.png) |

These views isolate the left pivot and cheek at full deployment. Rollers, belts, rail and swerve module are omitted for visibility. The three small circles at the long end show the recessed tips of screws installed from inside the cheek.

## Bumper contact

![Deployed arm and bearing land in section](seat.png)

The loaded edge belongs to DR-LINK, the 3/8 in plate that transmits spindle torque to the five cheek fasteners. Its new 0.600 in inside radius follows the 0.540 in bumper corner. The flat sits on the 0.030 in fabric hem at 6.620 in. The [native section check](seat.json) measures 0.15225 in² of contact per side and at least 0.0239 in clearance to the bare corner. The small edge roll leaves 0.406 in of usable contact along a nominal 0.420 in land. Neither side cuts into the bumper. Keep the bearing land flat and ease the edges to avoid cutting the cover.

The spindle remains at X −12.36, Z 10.94 in. Translating the original cheek to close the existing offset at the bumper would also shift every Citrus roller. The deployed stop moves to 2.445 rad about the same axis. Workbench uses that angle at full deployment. In the Inspector, the motor targets 2.430 rad and the chain can overshoot. The drive model places a one-way inelastic limit at the output sprocket once it reaches the seat. It lets the motor and other links move independently. At 2.430 rad the land is about 0.044 to 0.050 in above the hem. The assembled angles in the drawing represent full travel. During pickup the intake can lift off the seat. It is not rigidly tied to the bumper.

Check both fabric witness marks with the actual bumper installed. Hem thickness, frame squareness, compression and drive backlash can change contact and roller height. Verify seating and handoff again under load. The projected area gives no impact rating.

## Mechanical connection

1. **Moving plate.** Machine each DR-LINK from 3/8 in 7075-T6 plate. The 3 in root has three triangular pockets cut 0.150 in deep. The three outer pockets are 0.300 in deep. Leave full-depth webs around the pivot and at all five fasteners. Broach the 0.3755 in hex and check both faces against the shaft shoulders. Keep both original 0.257 in cheek holes, two 1/4-28 × 1-1/8 in button screws and load-spreading washers.
2. **Long joint.** Fit the two original three-hole brackets DR-E248B10-0 and DR-E248B19-0 in 6061-T6. The previous material mapping grouped these with rubber parts. This is a new stock specification for Onyx. The source shape is unchanged. Isolate the aluminum from the composite, seal cut edges and install the three 10-32 socket screws from the counterbored side before the rollers. Use lengths 1-1/2, 1-1/8 and 3/4 in in order from the hinge. Tap only the plate. The [seat check](lap.json) gives 0.326 in nominal overlap and 0.049 in tip recess. Gauge the 0.191 in pass holes against actual thread crests and the assembled hole pattern. The 0.188 in shank model leaves only 0.0015 in nominal radial room.
3. **Fixed support.** Machine the inner 1/4 × 2-1/4 in and outer 1/4 × 3-3/4 in 6061 uprights. Keep the inboard pulley relief. Join both 1/8 in webs, flush 1/16 in cap, and the 3/8 × 2-1/4 × 3.630 in base in a fixture. The wider mitered ear carries a solid 5/8 × 3/4 × 2 in stop. Finish both stops together. Line-bore after welding and gauge the installed 0.502 in sleeve bores.
4. **Second frame attachment.** Each P32-TIE uses 1/2 in 6061 plate with 3/16 in relief on each side. Weld both 1.760 in lands under DR-FOOT. Before closing the front rail, install two 1.875 in anti-crush tubes. Fit two 10-32 × 2-1/2 in screws per side from below through existing S0002 rail holes and washers into the gusset. H0478 has two 0.438 in service slots. Seal their edges. The [tie check](tie_fit.json) verifies the rail, plate and clamp contacts. Check actual thread depth, weld quality, heat-affected material, panel access and module screw preload.

![Side plate and spindle section](joint.png)

## Deployment gearbox

| Earlier exposed train | New removable bearing cover |
| --- | --- |
| ![Uncovered idlers on the inboard wall](open.png) | ![Six-screw housing with relief for the intake jackshaft](closed.png) |

The X44 chain drive ends 3.266 in from the hinge. The three intermediate gears bridge that offset while preserving direction and the 1:1 transfer. Simply deleting them would break the torque path. A straight drive between the shafts also needs clearance for the existing jackshaft and pulley. This revision keeps the ratio and centers.

Machine P33-CASE from 1/2 in 7075 stock. Its internal pocket encloses the teeth. The side relief clears H0105. Six 8-32 × 5/8 in screws attach the cover to the tower. Line up the three blind idler bores with the tower before final reaming. Each solid 3/16 in steel pin is retained at the tower and supported in the cover. The two unsupported studs and the stepped stud with its screw and washer are retired. Check pin fit and gear float before tightening. The cap and case meet at a flush corner. Dress any projecting weld bead clear of that seam.

The [fit checks](fit.json) cover 43 drive parts and 73 positions across each of four tooth meshes. Minimum gear-to-cover clearance at stow is 0.007 in. The earlier H0879 display mesh intruded into H0880 because its polygonal bore was undersized. The released model re-tessellates the original P0725 STEP sleeve at its existing location. The nominal radial clearance is 0.00025 in. The packed surface and nominal fit are both checked. No collision pair is disabled.

- **Torque.** The existing X44 drives the 16:1 reducer. A one-piece carrier spindle and broached adapter drive the 16T chain sprocket. The chain turns a supported input shaft and five indexed 20T, 24 DP gears drive the left pivot. The output gear and arm engage opposite 3/8 in hex ends on a common spindle. The right spindle is passive. The intake cross tube and cheeks couple the sides. The original roller axes, roller transmission and 2.43 rad deployment travel remain in place.
- **Retention.** Install the end washers and 10-32 screws against the stack, with 0.001 in nominal relief at each spindle end. Check engagement, face contact and end float before applying threadlocker and torque marks. Threaded holes and purchased fasteners use nominal envelopes. The drawing uses the installed model. It omits thread form and manufacturing tolerances.
- **Camera mounts.** VIS-L01 and VIS-R12 are rear-pocketed 6061-T6 carriers with full-depth tapped bosses. The earlier relief cut passed through their mounting region. Both plates now seat on the fixed braces, with eight fasteners per side. The STEP builder converts all 24 camera placements into the native assembly frame. The closest measured hoist belt gap is 0.071 in. See [vision verification](../../../src/onyx-vision/README.md).

The [team study](precedents.md) covers 2056, 1323, 2910 and 604. Onyx adopts separated support planes and a positive output connection. The check below treats one side as carrying the entire intake.

## Loads and limits

The [deployed comparison](deployed.md) uses an independent 100 lbf load at one roller end for each direction. The calculated peak plate stress falls from 5.94 to 2.32 ksi in the front case and from 40.20 to 30.41 ksi in the side case. With all five holes bearing, the calculated peak front screw force falls from 358 to 45 lbf. The [section results](deployed.json) include a separate 200 lbf case with the three small screws taking the load first. A locked spindle still sees 86.6 ksi nominal torsional stress under that frontal load. These are static sensitivities, with no claim that a full-speed collision is survivable.

The [stowed 5g calculation](../lean/structural.json) gives 193 lbf at one active stop and an estimated 0.0471 in of clearance to the carriage after allowances. The stop can unload in the reverse direction. It provides no support when deployed. The [rail reaction model](tie_load.json) assumes equal axial compliance at all four fasteners on one side. The lateral case peaks near 181 lbf at a module screw. At the worst direction the estimated peak reaches 1,335 lbf. The original module screws have only 0.155 in nominal thread overlap. Verify pullout and spacer rocking. The [unsupported base calculation](rock.json) is a separate case with no credit for the new rail ties.

The [drive calculation](support.json) uses 8.22 lb of moving parts. With 72.5% assumed efficiency, peak static support takes 8.41 N·m or approximately 54.0 A. The Inspector uses simplified gravity and a 32 A limit. Its successful playback cannot establish lift capacity. The tooth, journal and spindle estimates omit fatigue and shock. Measure breakaway torque, holding current, heating, impact deflection, screw movement and permanent set on a restrained mechanism. The elevator still exceeds the earlier [full-extension sway limits](../lean/loads.md). The [mass estimate](../lean/README.md) leaves about 0.10 lb before wiring and missing electronics.

## Verification

Follow the [rebuild instructions](../lean/README.md). The [281-position sweep](sweep.py) covers the moving side plates and fixed supports. The stow abutments and deployed bumper lands are intended contacts. The [base clearance check](travel.json) projects every vertex onto additional separating axes when a world-aligned box is too coarse. Its lower bounds are 0.144 in to the moving intake and 0.314 in to the chain. The [Inspector logs](../scoring-results.json) cover all 43 scenarios.

From the Workbench directory run `python verification/onyx27/pivot/deployed.py` with b074d61 available locally. For the drawing run `python verification/onyx27/pivot/drawing.py src/crystal/onyx-r9.bin joint.png`. The archived [web comparison](sections.json) applies only to the two previous constant-thickness arms.
