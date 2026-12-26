# Onyx 26 · mechanical detail review

## What changed

This revision replaces 362 placements with 43 distinct STEP definitions. The CAD uses 89 solids across the definitions. A captive component such as a shielded bearing remains one occurrence containing its individual solids. The original assembly IDs, kinematic links, placements and mechanism count are retained.

| Area | Placements | Changes |
| --- | ---: | --- |
| Planetary reducers | 66 | 33 lined steel planets and 33 ground pins across seven gear profiles. The installed 3/16 in OD bronze liners have a 0.1400 in bore on a 0.1390 in pin. Both ends have insertion relief. Existing tooth profiles and carrier datums remain unchanged. |
| Elevator guides | 106 | 20 grooved bearings, 20 mating flanges, 18 journals, 24 lined followers and 24 studs. Each bearing contains two races, a pocketed cage, ten balls and two shields. Two stations use the original headshafts. |
| Frame and tray rivets | 78 | Bored aluminum shells, rolled tails and recessed retained steel mandrels at the three installed grip lengths. |
| Imperial and metric screws | 54 | 16 socket screws with 8-32 threads, six 10-32 socket screws, 12 panel buttons, 16 low head M3 screws and four M4 screws. The drives now have blind sockets, with rounded head edges and helical thread cuts. |
| Nuts and shoulders | 58 | 16 M3 nuts, 30 stainless locknuts with captive nylon, six shoulder spindles with runout and six retaining nuts. Four 3.625 in panel buttons previously had locknuts labeled 10-24 on a shared geometry. These four joints now use 10-32 on both components. |

## Verification

- OpenCascade re-imported all 43 STEP definitions. Every solid passed the validity and positive volume checks. Every display mesh edge belonged to two triangles.
- Measured 149 installed axis and station pairs, including 33 planet journals, 24 followers, 20 radial bearings, 20 flanges and 52 retainers. Each pair matched its expected station within 0.000001 in in the mathematical model. This precision describes placement data only.
- Checked the liner against each gear and its pin, and the rivet stem against each shell, with solid common-volume operations. Also checked the two bearing designs at representative ball, race, cage and shield interfaces.
- Nine threaded combinations representing 50 assembled joints passed the solid overlap check. A separate radial sweep of the display meshes sampled 24 azimuths and 320 axial stations per combination. The minimum sampled gap was 0.000174 in. The remaining two reduced pedestal shanks use minor-diameter representation at the nut.
- The first female-thread pass exposed two cases where kernel validity alone missed an incomplete cut. Rebuilding the helix away from the surface seam resolved both cases before the final radial sweep.

## Limits before fabrication

These are engineered replacements at the original packaging dimensions. The bearing internals, captive mandrels, cut sleeves and reduced heads are custom CAD. Procurement needs a supplier drawing or a dimensionally equivalent replacement. Confirm installed liner bore, bonding or mechanical retention of the cantilevered planet pins, bearing seat tolerance and axial retention, rivet grip, driver access and actual assembly preload. Inspect two existing headshaft fits separately. The other 18 new bearing journals have 0.0007 in nominal diametral clearance.

The bearing cage and balls share a component transform in the viewer. Their individual contact forces and spin are outside this dynamics model. Nylon is shown after installation. Verify prevailing torque physically. Supplier housings and their existing minor-diameter tapped interfaces remain nominal. Internal threads were generated for the matched retainers only. These tests do not establish manufacturing tolerances, vendor identity, strength, thermal performance or a robot-wide interference clearance.

## Additional servo spline check

A separate set of five definitions updates 16 placements on the four wrist servos. Each screw keeps its original cap and shank IDs. A 6 mm shank increases nominal engagement through the 25T adapter from 1.52 to 2.52 mm. The cap has a 1.5 mm blind socket in the existing head envelope. Insert the screw before installing the hex shaft. [REV specifies an M3 thread and a 6 mm maximum depth](https://docs.revrobotics.com/rev-crossover-products/servo/smart-robot-servo-v2/srs-v2-specifications). Verify effective engagement and holding torque on the selected servo before use.

The modeled output rotates with the screw and adapter. The original spline had a 0.496 mm³ overlap against the adapter profile. Relieving its outer flanks brought nominal common volume to zero. A separate radial section sweep of the engaged thread measured 0.000751 in minimum sample clearance. The output profile, adapter and thread are represented at nominal size. Check backlash and availability of the reduced head. The battery remains a rounded packaging envelope with no supplier terminal geometry.
