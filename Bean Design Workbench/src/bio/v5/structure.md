# BioBean lower structure

The pan, the rail walls and the bumper backers share four through-bolts per rail. A fifth bolt retains each pan flange when the bumpers come off. The wood corners have separate metal splices. The battery strap feet and the two battery stops bolt into or through the pan.

## Inspect the assembly

Run `python structure_check.py --views` after `python build.py`. The check reads cylindrical faces from the built BReps and verifies their axes against the hardware placements. It generates four review views from the built meshes. The section cuts through the +X rail at Y = 101.6 mm and leaves the bolt whole. Blue indicates the frame, gray the formed pan and spacer, teal the load spreader or corner angle, brown the wood and amber the fasteners. The foam, covers and unrelated mechanisms are hidden.

| Output | What to inspect |
| --- | --- |
| `structure-frame.png` | All four pan bends, backer joints and module openings |
| `structure-joint.png` | Staggered clamp rows, central retainer and bend |
| `structure-section.png` | Bolt, two washers, sleeve, rail walls, wood recess and locking nut |
| `structure-corner.png` | Overlapping boards and tapped metal splice with two screws per leg |

## Dimensions and fastening

All dimensions below are millimetres. Tangential station zero is the center of each rail.

| Detail | Nominal geometry |
| --- | --- |
| Pan | One formed 1.5875 sheet, inside bend radius 2.38125. Deck top Z = 27.79375. Four integral flanges finish at the rail inner faces, 330.2 from center. Use bendable aluminum sheet and develop the flat pattern with the shop's measured bend allowance. |
| WCP-0921 tube | 495.3 long, 25.4 wide and 50.8 high. Four 5.08 × 45° corner bevels keep the wheel sweep clear. Outside faces are 355.6 from center. |
| Pan retention | One WCP-0266 and two WCP-0197 washers per rail, with a WCP-0326 lock nut inside the tube. Station 0 at Z = 57.15. |
| Through joints | Two at ±101.6 and Z = 57.15, two at ±63.5 and Z = 82.55. WCP-0259 bolts use WCP-0197 washers at both ends and WCP-0326 thin locking nuts on the inside. |
| Compression sleeves | Face WCP-0226 spacers to 22.225, then match to the measured inside width of the tube. The sleeves support the rail walls in compression. |
| Bumper | 15.875 backers, outside face at 379.5375. A relieved metal spreader fills the 8.0625 rail-to-board gap at each pair of clamps. Through-bolt counterbores are Ø10.8 × 8.2 deep, beneath the foam. |
| Corner | 50.8 legs, 6.35 wall and 82 height. Use two WCP-0266 screws and washers per leg, at Z = 54 and 112. Counterbore the wood Ø10.8 × 9.45 deep. Tap the angles through for 10-32. Thread engagement is 5.475. |
| Battery | Four strap foot screws pass through the eye and pan into lock nuts. Four upward screws through the pan engage tapped stop webs. |

The bumper through-bolt stack uses 7.675 of wood, 8.0625 of spreader, 25.4 of tube, 1.5875 of pan, two 0.8 washers and 4.7498 of nut. A 50.8 bolt projects **1.7252 mm**, or 2.17 nominal pitches. Confirm actual plywood thickness, thread engagement and nut locking position before cutting the counterbores.

## Assembly and service

1. Fit the pan to the rails before closing the rail ends with the SDS modules. Use the open ends to position the four center nuts and the 16 compression sleeves. Support each sleeve on a pilot pin during assembly and retain it against migration for service. Install the eight hopper anchors with washers through the open ends too, starting with the ±101.6 stations. A bare 5/32 inch hex key clears the matching outer rail holes. The sleeve retention method is a shop detail.
2. Fit the two end boards first with the corner angles attached. Install the two overlapping side boards next. Install each board radially with the spreaders between the wood and the tube. Use the exposed head recesses for driver access. The complete bumper ring cannot slide over the chassis with all studs engaged.
3. Fit removable foam sleeves over the heads after tightening. To service, expose the heads, remove the side-board splice screws, remove the through-bolts and take off each board separately. Isolate power and support the deck before releasing any bolts. Leave all four center clamps in place for bumper-only service.
4. Inspect each wood seat for crushing, each bend for cracking and each sleeve for compression fit. Check the full steer sweep under load and measure deflection with a restrained battery before field use.

The CAD checks establish seating and bore alignment. Threaded hardware uses nominal major diameters against modeled tap geometry. Clearances in the wood, bend allowances, washer embedment, impact strength and fastener retention still need a physical fit and load test.

### Battery access

Plan a workshop tray drop for battery replacement. A straight lift reaches the hopper tie after about 2.4 mm. Even with straps, eyes and stops removed, the first 1 mm slide samples showing contact were 36 mm rearward at the IMU, 64 mm forward at the radio, 55 mm left at the roboRIO and 59 mm right at a magazine collar. With the chassis independently supported, isolate and unplug the battery, disconnect all tray wiring, support the loaded pan, remove the bumpers and undo the four center clamps. Allow rail-end access to restrain the internal nuts, which may require removing modules. Keep the battery strapped to the pan until the tray is clear. A stowed CAD sweep of the pan and all electrical parts sampled every millimetre from 0 to 125 mm down found no interference, allowing the flush flange faces to slide along the rails. At 125 mm the tray top sits 18.26 mm below the wheel contact plane and its lowest screw sits 105.11 mm below that plane. Provide additional clearance for the fixture and horizontal withdrawal. Wiring, support tooling, actual nut retention and sliding tolerances still need a physical trial. This layout does not provide a quick pit swap.
