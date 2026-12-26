# BioBean v5.4 lower structure

One flat **1/16 in (1.5875 mm) 6061 aluminum sheet** seats directly against the bottoms of the four WCP-0921 rails. Forty vertical screws secure the sheet. The bumper bolts go through the side walls independently. The sheet and all four swerve modules stay installed during a [battery exchange](battery.md).

![Underside showing the four fastener rows and module reliefs](structure-underside.png)

## Sheet and rail pattern

All dimensions are in millimetres. X points forward, Y left and Z up in the design model. The pan spans 711.2 across either axis, from −355.6 to +355.6. Its lower face is at Z 42.8625 and its upper face at Z 44.45. Cut the outline and holes in a single plane. No bending operations are required.

Each station is measured along its rail from the midpoint. The pan bores are Ø5.10 on the tube centerline, 12.7 mm from the outer edge of the sheet. Match-drill **only the lower wall** of the rail at these stations.

| Rail pair | Arm width before flare | Width under rail | Screw stations on each rail | Count per rail |
| --- | ---: | ---: | --- | ---: |
| Front and rear, X = ±342.9 | 290 | 375.6 | 0, ±38.1, ±76.2, ±114.3, ±152.4, ±177.8 | 11 |
| Left and right, Y = ±342.9 | 270 | 324.8 | 0, ±38.1, ±76.2, ±114.3, ±152.4 | 9 |

The flares run from 254 to 321 from center before corner rounding. Each arm overlaps the entire 25.4 width of its rail. The inner corners have a 25.4 radius. The 6.35 radii at the flare transitions and ends round off the cut edges. The shape leaves the four modules and both motors at each corner clear. The shorter side rows leave room for the Kraken X60s. The final pan holes are 10 from the side edge of each arm.

The finished [flat pattern](BioBean-v5.4-pan.dxf) contains 40 perimeter holes, 14 battery mounting holes and four inboard stringer ties. Fourteen rounded relief windows clear the mounting rows. All 58 holes are Ø5.10. The [isolated STEP](BioBean-v5.4-pan.step) weighs **1.169 kg** at 2.70 g/cm³. The clamp hardware adds an estimated 208 g for 40 screws, 80 washers and 40 nuts.

## Battery load path

Two independent 6061 angles run below the sheet along the guide rows at Y ±92, from X −352 to +352. Each is 31.75 × 19.05 × 1.5875. Four rail screws at the front and rear ±76.2 stations capture their ends. Six guide mounts at X −183, −98 and −46 pass through the angles. Four ties at X 121 and 298, Y ±82 keep the forward spans against the sheet. Fit the angles while installing the pan. Their combined mass is about 296 g.

The [first bending estimate](bay-review.txt) treats the two angles as simply supported beams sharing the 5.86 kg loaded pack equally at midspan. This gives 1.20 mm deflection and 31.4 MPa gross bending stress. The calculation omits twist, fastener flexibility, holes, sheet stiffness, other equipment and dynamic loads. Validate the joint and panel together under load before use.

## Joints

![Direct pan attachment cut through the center station](structure-pan-section.png)

From below, each joint uses one WCP-0266 #10-32 × 1/2 in screw and a WCP-0197 washer. The screw passes through the sheet and the bottom wall, then a second washer and WCP-0326 thin locking nut inside the tube. At 36 stations the screw projects about 3.18 beyond the nut and the head ends at Z 37.32. At the four shared angle stations the washer bears on the angle before the sheet. Nominal projection there is 1.595 and the head ends at Z 35.73. Check that the actual screws fully engage the locking feature with the measured washer and angle thicknesses. The upper tube wall remains intact over the clamp.

![Independent bumper joint cut through the lower row](structure-section.png)

Each 495.3 rail retains its 5.08 × 45° corner bevels and four vertical swerve bores at ±203.2 and ±241.3 through both walls. Two horizontal WCP-0259 bumper bolts sit at ±101.6 and Z 57.15. Another two sit at ±63.5 and Z 82.55. WCP-0226 compression sleeves span the rail interior. Face them to the measured inside dimension, nominally 22.225. Each 15.875 wood backer has Ø10.8 counterbores 8.2 deep for these bolts. The aluminum spreader fills the 8.0625 gap between board and rail. With two 0.8 washers and a 4.7498 nut, the 50.8 through-bolt projects about 3.31 beyond the nut.

At each bumper corner, a tapped angle has 50.8 legs, 6.35 walls and 82 height. Fit two WCP-0266 screws with washers per leg at Z 54 and 112 through Ø10.8 counterbores 9.45 deep. Nominal thread engagement in the angle is 5.475.

## Initial assembly

1. Deburr the sheet and holes. Jig the four rails square with the underside accessible. Confirm that the battery retaining hardware and electronics will clear the frame and that the panel seats flush.
2. With the rail ends open, place each inner washer and locknut using a slim holder. Start at the center and work toward each end so the installed bolts stay behind the next nut location. Start the screws loosely from underneath. Recheck both diagonals, then tighten evenly and inspect each seat for distortion.
3. Pass the sleeves along the tube near Z 69.85 to clear the pan screw tips. Move each sleeve onto a pilot pin at its bumper station and retain it against migration. Install the hopper anchors through the rail ends, beginning with the ±101.6 pair before ±114.3. Then install the swerve modules.
4. Fit the end boards with their corner angles first. Fit the overlapping side boards next with the spreaders between the wood and rail. Verify actual wood thickness, nut locking position and counterbore depth. Apply the removable foam sleeves after tightening.
5. For bumper service, expose the heads, release the side-board splice screws and remove each board separately. Leave the pan fasteners installed. For routine battery changes follow the [battery exchange procedure](battery.md).

## Verification and limits

Run `python structure_check.py --views` after `python build.py`. The check verifies one flat solid, the sheet's material and height, the lower-wall and module drilling pattern, washer and nut positions, the sleeved bumper joints and the corner screws. Inspect the [whole frame](structure-frame.png), [fastener row](structure-joint.png), [corner splice](structure-corner.png) and [steering sweep](swerve-screen.txt).

The CAD checks establish nominal fit. Before field use, measure center deflection under a restrained battery and electronics load, check permanent set after unloading, inspect hole edges for pull-through and verify fastener retention. Test steering through its full travel with the chassis loaded. Tool access, wiring clearances, impact strength and fatigue life still need physical verification.
