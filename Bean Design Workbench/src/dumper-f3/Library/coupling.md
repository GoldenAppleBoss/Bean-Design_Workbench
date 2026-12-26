# Dumper F3 folding drive

The fold motor turns a 20∶1 PlanetaryX. Its ½ in hex output drives a transverse jackshaft through two parallel 15T-to-15T HTD 5M belts. Each end of the shaft drives a separate 12T-to-18T #25 chain. The two chains carry the two arms together. The nominal reduction from the motor to the arms is 30∶1. The pickup rotor has its own drive at the same pivot.

## Interfaces

Dimensions are in inches unless marked. Y stations below use the left side, with mirrored placement on the right for the chains and arms.

| Station | Assembly and retention |
| --- | --- |
| Belly and gearbox | Four #10-32 fasteners secure the new WCP-1317 web to the belly. Three more secure the 3/16 in saddle. Four screws from below engage the planetary housing. A two-screw front plate supports the middle WCP-2057 bearing on the jackshaft. |
| Planetary output | The WCP-0914 shaft spans Y 3.752 to 6.00625. Its 0.488 in nominal insertion reaches the hex socket. A turned spacer, two WCP-1420 pulleys, an outer spacer, a WCP-0523 washer and a #10-32 end screw form the axial stack. |
| Belt planes | Y 4.96375 and 5.52625. Both centers measure 37.5 mm apart, giving 150 mm pitch length for each 30T belt. Clock both driver pulleys and their socket one 15T tooth ahead of the jackshaft. The backing meshes omit the molded teeth. |
| Jackshaft | The shaft spans Y ±13.381. The matched pulley pair seats against the center bearing through a 0.1825 in spacer and is captured by a WCP-0799 clamp. A bearing in each fixed tower carries the end loads. Turn the end spacers to 0.640 in OD to clear the chain leaves. Keep the 12T sprocket hexes. Install the shaft-end washers and #10-32 screws last. |
| Driven sprockets | At Y ±13.306, face each WCP-0559 18T blank to a 0.100 in web, bore to 0.804 in and drill nine 0.125 in clearance holes on a 1.032 in bolt circle. Drive each cheek through a 0.106 in 6061 ring and nine WCP-2355 screws. Tap the cheek #4-40 from the outside. Fit these screws before installing the pickup pulleys. |
| Pickup | The WCP-2058 in each fixed tower and the WCP-2057 in the moving cheek share the pickup spindle. Fit both bearing flanges inboard. The bored 18T web clears the spinning pickup spacer. The 24T pickup pulleys have reseated guide flanges and recessed shaft-end hardware for the narrowed belt. The nose bore and the guard use the 277.5 mm belt center distance. |

## Load screen and commissioning

For a 13 lb horizontal arm assembly with its combined center 8.42 in from the pivot, gravity contributes 109.46 lbf·in. With equal side sharing and no losses this gives 76.0 lbf differential tension in each chain and 77.6 lbf in each belt. Each of nine fasteners at a 0.516 in radius sees an average 11.8 lbf tangential load per side. If only three engage initially, that rises to 35.4 lbf apiece. These estimates exclude the hopper, game pieces, acceleration, impacts and belt preload. Uneven sharing increases the peak load on a single side.

Before fabrication, verify the load rating and available pitch lengths of the selected belts, match belt lengths, and check fixed-center tension on the actual parts. Allow for shimming the saddle and rechecking the middle bearing alignment if necessary. Check the bearing seats, shaft runout, spacer thrust faces and chain side play through a complete cycle under load.

The chain has tight clearances. Sampling the projected edges of all 44 inboard plates every 0.1° from 0° through 108° gave a minimum radial gap of 0.00784 in at the drive ring and 0.04469 in at the jack spacer. The nominal axial gap between the chain pins and the pickup pulleys is 0.012 in. Measure the assembled gaps and check for runout and deflection before applying power.

WCP-2355 screws require trimming to 0.313 in under the head and turning the heads to 0.150 in OD. Nominal engagement in the cheek is 0.107 in, about 4.3 thread pitches before chamfers. Confirm thread pullout capacity and usable head section after machining, test the tool fit and use a validated retention method. Confirm the housing thread depths, cross-shaft bending, battery tray clearance and pan stiffness before release. The CAD represents threaded interfaces by their major diameter. Mesh fit checks cannot establish service life or operating torque.

## Regenerating the geometry

Run `coupling.py` in a scratch folder with the supplier STEP files listed below and `pulleys_stock.json`. Place the resulting `coupling.json` alongside `coupling.cjs`. The electronics profile import regenerates its own intermediate JSON in that scratch folder. The assembly hook runs after `bankdrive`, before `drivefit` and `armor`.

- WCP-0559, WCP-0799, WCP-0914, WCP-1142, WCP-1315, WCP-1316, WCP-1317 and WCP-2355, named `WCP-####.step`.
- The configured FRCDesignLib 24T HTD 5M pulley as `P24.step`.
- Existing shared `transfer.json` supplies the unmodified 15T pulley bodies and rims, bearings, washers and screw meshes at assembly time.
