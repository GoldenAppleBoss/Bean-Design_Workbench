# Onyx Roll 2 bearing supports

The two 6061-T6 bearing cheeks carry the transverse Roll 2 shaft in the WCP-2057 bearing seats. The old relieved profile cut through the lower tower screw hole and removed the upper screw land. The forward end still had two screw stacks on each side. On one side the heads stood 0.160 in clear of the plate. On the other side they fastened a redundant feed hanger, H0447. Its idle bearing seat had no shaft. The short tie H0448 stopped 0.002 in from that hanger and 0.431 in from the nearest surface of the replacement intake hinge tower.

## Changes

- Delete the unused feed hanger, tie, four obsolete screw stacks and both unsupported forward ears. Leave both working bearing seats, the Roll 2 shaft axis and the tower mounting centres in place.
- Machine each 0.250 in bearing cheek with a closed lightening window and full screw lands. Match the paired 0.196 in holes at the tower lap. The two screws per side are 2.450 in apart. Each 10-32 head bears on the cheek and each locknut seats against a nominal 0.032 in washer on the 0.125 in lap. The CAD washer grip is 0.0321875 in to close the nominal stack. At assembly tighten against the measured stock and check the locking feature and thread projection.
- Clock the original native S2354 shaft definition from its local X axis to its local Z axis, retaining the complete rounded hex and bore. The STEP assembly transform already matches the viewer. The local stock axes differed. The corrected shaft spans 23.100 in across the two bearings. Both viewer meshes were already correct.

## Checks

[The native fit check](fit-check.json) follows the fixed interfaces through the bearing plates to S1536 and S1720 and both webs of each pivot tower. It checks full-depth screw support through both plates, thread projection and positive seating with zero solid overlap between the mating faces. Each nut has approximately 3.48 threads projecting. The plates and fastener stacks are fixed to the frame throughout motion. A solid cylinder enclosing every angular position of the rotating hex clears the two plates by 0.1665 in.

[The shaft check](shaft-check.json) compares all 110 unique mesh vertices with the corrected native end wires, checks the stock volume and measures the bearing, pulley and spacer clearances. The maximum point error is 0.000473 in. The nominal bearing clearance of 0.000197 in is particularly small. Measure both hex fits, runout, joint retention and engagement with actual parts before operating. These checks do not establish bearing life, weld capacity, fastener preload or carbon section strength.

Run the generators with the same Python environment as the other Onyx STEP tools. The bearing manifest replaces both original V17R2P entries in the base list. The shaft entry supersedes the stock-only S2354 row from the trim list. After building the full assembly, repeat the fit check and the separate 3,840-ray audit on the packed model.

~~~sh
python "$V/tidy/fit.py" "$ROOT" fit
python "$V/tidy/shaft.py" "$ROOT" fit
python "$V/tidy/check.py" "$ROOT" fit out
node "$V/tidy/fit-mesh.cjs" out/onyx-r9.bin
~~~
