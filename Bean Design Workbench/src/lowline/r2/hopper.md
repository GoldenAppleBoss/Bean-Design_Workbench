# Lowline R2 hopper retention

## Receiver

Cut a one-piece 3.175 mm polycarbonate blank with its rear edge at −68.58 mm and front edge at +26 mm, in forward robot coordinates. The lateral edges stay at ±200.025 mm. Retain the existing three holes, including the divider bore. Mill two open-ended notches from +26 back to −17, covering the two lateral intervals 142…182 and −182…−142 mm. Use R3 mm roots. The notches are necessary because the transfer belts and keyed cheeks sweep through those intervals at high fold angles.

The plate reuses the existing rear cross rib and two standoffs. Modeled sheet volume changes from 65,194.967 to 108,914.322 mm³, adding 52.46 g at 1.2 g/cm³. Inspect the support and all slot roots after cutting. Confirm the actual sheet stock, edge finish, fastener preload and deflection before testing.

## Meter clearance

Keep the 3.175 mm front sheet at X = 153…175 mm, trimming its right end to Y = −169 mm. Its left end and left mounting hole stay in place. The trim leaves 4 mm of stock beyond the right spring shoe. A one-piece stepped aluminum rib crosses above the exposed meter shaft and supports this end. Its right pad takes up the missing sheet thickness. Cut the right rail from a fresh blank with its front Ø5.159375 mm hole at X = 143 mm, Y = −192.405 mm. Locate the right standoff on that new axis. Leave the left rail at X = 166.55 mm. Confirm clearance at the pinion and shaft end, and proof-load the rib and shoe mounting before running the intake.

## What the opening excludes

At the keeper plane, the main gap between rear and forward panels narrows from 170 to 127 mm. Consider a center crossing the roof seam between X = 26 and 153 mm within the side fences at Y = ±204.978 mm. It is within 63.5 mm of the closer plate in the forward direction. At a notch it is within 20 mm of rear stock laterally. Even at the trimmed front corner, the lateral distance to stock is at most 35.978 mm. The conservative diagonal bound is 72.984 mm. The smallest simulated Bubble has radius 87.63 mm, leaving 14.646 mm radial overlap. This argument is restricted to the roof seam, with nominal geometry and an undeformed ball. It does not close the intake mouth, release gate or shooter.

## Simulation and limitations

The worker includes finite rear and front sheet contacts. The rear collision outline conservatively omits the extra material at each R3 root. Once a ball has crossed the beam the side fences have finite length and height. A ball can fail the simulation by crossing a retention boundary. The code records center escapes without constraining or teleporting the ball.

The focused test exercises 18 queue cases (one to six balls at 6.9, 7.0 and 7.1 inches), 8 full-queue impulses toward the sides, roof, gate or intake, and 32 upward seam challenges across two lanes, eight positions and two integration rates. This is a rigid-panel, compliant-contact study. It cannot establish immunity to ejection with damaged or highly compressed game pieces, structural flex, interrupted power, or unmodeled impacts. In particular, proof on hardware still requires loading the keeper at its overhang, checking side and reverse escape paths at full queue, and validating the front meter and gate through transients.

The keeper sweep tests the moving intake against conservative boxes enclosing the rear extension, right rail infill, right standoff and stepped rib. For the 124.8° rotation, the test uses lateral separation, radial separation or 501 angular samples with a half-interval displacement bound. For instance the transfer belts stay at least 273.3486 mm from the pivot, while the farthest crossbeam corner lies at 271.5817 mm. Roller envelopes bound all spin orientations. The guide bodies are separated laterally throughout independent hinge rotation. These checks use nominal moving meshes and omit deflection and fabrication tolerances.
