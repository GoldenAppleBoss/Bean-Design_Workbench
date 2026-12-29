# R4B Seed register

The lower race carries two mirrored 25 mm parallelograms. The 1.5 mm rectangular carbon end fences stand clear of the profile while the Seed rises. Once the receiver has the piece they approach symmetrically, stay closed during lower-stage rotation and release for the next intake. Their 106 × 50 mm contact faces track the Seed tips rather than resetting the Seed center in the simulation.

## Datums

Call `tips.install(push, around)` from the lower carrier. Pass `half_gap` in millimeters to inspect any position from 146 (open) through 127 (closed). In local grip coordinates before its initial 90° rotation the two inner faces are at ±half_gap on X with Y from −53 to +53 mm. For d = half_gap − 136.5, the lower edge is Z = 380 + sqrt(625 − 9.5²) − sqrt(625 − d²) mm. Both ends are vertical throughout. The horn and three passive links pivot with angle −asin(d/25) about +Y, then the opposite side repeats with 180° rotation about +Z. The full stroke is about 44.67°.

## Hardware

* Each REV-41-3334 drives one 25T broached bar secured by its coaxial M3 screw. Two drilled and tapped strips tie the four servo ears together. Each hanger meets the existing riser cap face. Weld 6061 joints before fitting the servo, pins and carbon. Use aligned fixtures for the two 14.5 mm pin spacings. Peen the 3.2 mm rivets against a shoulder to leave the 3.30 mm moving bores free. Bond each face to both returns.
* The source BREP is from the matching vendor STEP. The supplier solid represents the rotor and case together. A coaxial internal partition makes the original splined region move with the horn. Three fully enclosed cavities are excluded because their unexposed creases import inconsistently after STEP rotation. This preserves the exterior, tapped hole, ear faces and 62 g supplier mass including the shaft.
* The complete two-sided set has 80 solids and 205.657 g of modeled mass. It needs two 6 V PWM servos. Wire, adhesive and weld allowances require the overall build margin.

## Checks and limits

Run `python verify.py` in the CAD environment. The fit screen samples nine positions of one mirrored half against its post envelopes, cap seats and the adjacent grip drive envelopes. The register report records overlaps and the open-position mounting graph, allowing the intended 0.05 mm radial clearance at pivot pins. The spindle and screw have contact surfaces derived from the supplied servo. Those internal matching-thread and partition pairs are excluded from boolean overlap testing. Confirm clearance to other chassis parts using the installed model. At the receive pose the complete register was exported and read back at the installed world locations with 80 valid solids.

For a 0.50 s half-cosine closure the greatest carriage speed is 59.7 mm/s. Peak horn speed is 2.39 rad/s. A straight-line 6 V speed–torque screen from 1.324 N·m stall and 7.48 rad/s free speed gives 0.90 N·m or about 36 N at the fastest point, before losses. This is a short-duration estimate. Check regulator voltage, servo temperature, tip force, return bond, pin play and end-fence flex on the assembled mechanism before sustained cycling. Use the release simulation to assess actual Seed motion.

