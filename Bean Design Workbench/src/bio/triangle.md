# BioBean v6.1 intake

The three intake rollers follow the layout visible in the Citrus 2024 reference views. The black rear roller sits above the bumper. The lower silver roller sits immediately past the bumper and below the front silver roller. The internal liners taper behind the front roller. The separate magazine retains its own belts. There are no belts crossing the pickup opening.

The dimensions are fitted to BioBean’s existing pivot, bumper, ramp and Seed. The photos do not establish exact centers or hidden transmission details.

| Roller | Forward mm | Height mm | Working width mm |
| --- | ---: | ---: | ---: |
| Rear | 454.38 | 310.33 | 387 |
| Lower | 499.93 | 46.00 | 374 |
| Front | 629.30 | 153.40 | 404 |

The pivot motor drives the rear shaft through a 355 mm 5M belt on 20T pulleys at 127.5 mm centers. The other side uses a 590 mm 5M belt on 24T pulleys at 235 mm centers from the rear to the front. BioBean’s existing offset belt and reversing gears drive the lower roller. The front and lower centers are 168.14 mm apart. The outer cheeks have a relief between the two low shafts. The backing stays behind the lower transmission. The front foam radius varies by 0.2 mm across the face.

## Verification and limits

Run triangle.py --publish with the v5.6 assets available to regenerate the full assembly, mesh, recovery data, mass changes and parts lists. From src/play run node triangle-checks.mjs and node biobean-step-check.mjs 6.1. The generator checks the changed solids with Open Cascade. The mesh test samples 101 poses, excluding intended hardware interfaces. Timing pulleys and belts use pitch envelopes. Check tooth profiles, tension, fastening, shaft loading and the full assembly in the target CAD system before fabrication.

Playground integrates the ramp approach at 1200 Hz. Two intervals have deck support without positive upper contact. The first uses contact dynamics. The second uses a minimum speed estimate for gravity and friction. A 170 mm projected entry depth and a critically damped two-strip contact model estimate magazine alignment. The seated tolerance remains 3 degrees. These are simulation assumptions, including foam compliance and friction.

Run node wing-live-checks.mjs for 222 approaches at full speed in both pockets, and node edge-checks.mjs for walls and corners. A straight approach along a tight corner bisector stops about 3–35 mm short of a pinned Seed. The tested 50 mm offset approaches reach the pinned end-on Seed. A Seed 60 mm clear of that corner is reachable in all tested orientations.
