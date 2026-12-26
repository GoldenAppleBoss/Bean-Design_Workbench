# BioBean V5.4 • Barn climber

| Right side installed | Same pose with the outside covers hidden |
| --- | --- |
| ![Closed Barn transmission](barn-cased.png) | ![Triangular drive and crawlers](barn-drive.png) |

The old long drive ran outboard of the rails. Each carriage now carries its own motor, intermediate shafts, relay belts and covers. The crawler contact points and lift link lengths stay fixed relative to the carriage. The transmission retracts with the four-bar. It moves beyond the rails during the climb.

## Power path

One X44 and a 25:1 PlanetaryX per side drive three equal 36T pulleys. A pair of unequal-length tangent runs connects the high motor to the two lower intermediate shafts. Each lower shaft drives a 24T pair at 115 mm centers. The 24T output and upper 30T crawler pulley share one shaft. One motor output turn advances both treads by 150 mm, the intermediate belt by 180 mm and each relay by 120 mm. The front ratchet still holds both pods through the two relays and common belt. A failed belt can defeat the rear hold.

| Per side | Belt | Pitch length | Width | Outermost edge from center | Stowed inset from rail |
| --- | --- | ---: | ---: | ---: | ---: |
| Common triangle | WCP-1785 | 1,050 mm | 15 mm | 343.90 mm | 11.70 mm |
| Forward relay | WCP-0645 | 350 mm | 15 mm | 297.00 mm | 58.60 mm |
| Rear relay | WCP-0619 | 350 mm | 9 mm | 313.10 mm | 42.50 mm |
| Each of two crawlers | WCP-2291 | 550 mm | 15 mm | 343.34 mm | 12.26 mm |

![From the chassis looking out, inboard relay plates hidden](barn-relays.png)

The narrower rear belt and recessed bearing plate clear the lower flywheel motor. The drive centers at X ±149 mm and the offset input at X −80 mm give 870 mm total straight length plus 180 mm of wrap. The smallest nominal engagement is 10.64 teeth on the common drive, 12 on each relay and 9.93 on a crawler. The model uses smooth belt pitch paths. The full tooth mesh, installed tension, tolerances and running deflection need hardware checks.

## Assembly

- Assemble the two relay drives between their bearing plates. The front relay has a thicker pocket to accommodate the ratchet. Fit the return strips before closing the outer plates. Clearance at the rear pulley flange is sensitive to axial float.
- Bolt the motor plate through four bosses into the flanged steel nuts. The 7.90 mm nut pilots fit the 8.10 mm web bores. Nominal 10-32 engagement is 4.72 mm. Check the flange seats against the plate and the nut does not bottom on the spacer.
- Seat the triangular drive on both intermediate shafts and the reducer. Confirm alignment, installed tension, tooth engagement and belt tracking before fitting the outer guard. Centers are fixed. Establish belt fit with the actual parts before drilling a production plate.
- The protective cassette uses a 3.175 mm 6061 carrier web and a 1 mm 6061 face with segmented PA6-CF edge returns. Bond the returns and five threaded standoffs to the face as one removable cover. Clamp it from the inside. The open center lets the service pin enter straight through the right side. The relay drives have separate two-sided covers and perimeter returns. Extended cheeks and upper returns shield the crawler belts. The lower contact runs must remain open to the ramp.

## Fit and load limits

[Internal checks](barn-fit.txt) cover full-radius spinning envelopes and unscaled belt meshes against fixed structure on each carriage. The smallest pulley clearance is 0.77 mm at the rear seal. The input retainer has 0.79 mm to the cover. The main belt has 1.11 mm to a clamp boss. Trimming the carrier tips to X ±161.2 mm gives 1.83 mm against the treads. The outer face sits 0.60 mm inside the rail plane. Some idler spacers, button heads and axle ends remain proud of the rail by up to 1.74 mm, inside the bumper perimeter.

[Motion sweep](barn-motion.txt) checks 181 positions per side for each independent mechanism. The closest external pair is a rear shaft screw and the lower flywheel motor, 2.09 mm apart during launcher pitch. The test excludes eight intended knee journal fits. It does not sample every combination of simultaneous motions. Use the stowed pickup and launcher during ascent.

At the [adverse modeled load](adverse-loads.json), peak traction torque is 7.71 N·m per heavy side. For initial sizing, allocating the entire side demand to a single 24T branch gives approximately 404 N in tight-side minus slack-side tension at the 19.10 mm pitch radius before losses. This is a demand estimate. Obtain a working rating for the 9 mm belt, test pretension, flange float, shock and shield deflection, and verify the end lock under independent restraint. No strength or impact rating is implied.

[Source geometry](barn53.py) · [Crawler mounts](climb.py) · [Belt and clearance calculations](barn_fit.py) · [Lock design](lock-design.md) · [Right-side pin](service-pin.md)
