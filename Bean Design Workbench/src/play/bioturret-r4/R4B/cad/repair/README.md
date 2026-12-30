# Paired roller drive repair

The current assembled STEP can be restored with `python restore.py` from the R4B directory. For a parametric rebuild, run `python repair.py <original-B-yaw.step> <new-output-directory>` with build123d and NumPy. This consumes the original 346-occurrence module exported by the earlier R4B generator. The script checks its SHA-256 and maps each occurrence by count and bounding box before writing the revised B-yaw STEP, CSV and component metadata. Use those three files together before assembly and meshing. STEP timestamps can change the export hash.

## Installation and inspection

- Locate the 90T and 15T axes at 39.375 mm using a center-distance fixture. The two diagonal 6.35 mm OD precision spacers register into 6.38 mm bores 0.8 mm deep at both ends. Face both spacers to 29.28125 mm and the plain spacer to 27.68125 mm. Match bore positions in one setup. Inspect OD and concentricity before assembly.
- The registers constrain the carrier. The servo mounting ears still allow movement. Set the shaft centers in a fixture before tightening the four ear fasteners. Check mesh through a complete revolution with the power isolated. The STEP study showed tooth interference after only 0.149 mm of inward error. Check backlash and deflection under load on a guarded bench before use.
- Seat the M2.5 × 8 socket head against the 6 × 0.5 mm washer at the pinion. Drive the M4 flange screw from the flywheel side. Both shaft ends are nominally recessed 0.20 mm. Check stack length and verify the bearings turn freely after clamping. Threads use nominal envelopes.
- Install the six flat-head screws before bonding the rolled straps to the outer race. Keep adhesive clear of the bearing path. Validate surface preparation, bond strength, fatigue, service access, alignment and measured drive current on a physical sample.
- The spline hub, stepped 7075 shafts and turned balance rings require purchased equivalents or an outside machine shop. Catalog bearings, gears, servos and compliant wheels retain their existing geometry.
