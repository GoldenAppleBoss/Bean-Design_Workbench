# Lowline R2 · divider and folded clearances

## Motor and mount

The local WCP-0941 (Kraken X44) STEP dated 2024-10-25 supplies both solids, including the splined output, can and terminal cover. The source digest is SHA-256 `503dff32f3e25502adfa7a0b7f9733b0b7b08e677be5a03c8c82386ba2dfade1`. The matching local BREP import has SHA-256 `2b9550d686261ee1f02231d8a291facb7b861ef436b168091b226b4d59ef0ee7`. The STEP and BREP both have two valid solids with volumes 112,107 and 2,516 mm³ to the nearest mm³. The installed model is transformed rigidly. No mesh scaling or motor cuts were used.

The mounting face moves from 502.495 to 517.895 mm above the floor. The shaft points down at 46.736 mm behind center and zero lateral offset. The vendor nose reaches 37.357 mm below the face, and the body extends 74.613 mm above the face. The motor reaches Z 592.508 mm. The 51 mm reducer cartridge retains the original four pedestal screws and 6.35 mm D-shaft. The axial separation between shaft tip and D-shaft end is 4.538 mm. The 19.15 mm pilot seat gives the 19.05 mm motor boss 0.05 mm radial clearance. The spline sleeve uses the motor section taken 20 mm forward of the mounting face and a 1.2% profile allowance. This is a fit study, not a production broach tolerance.

Two opposed #10-32 × 2 in cap screws enter from the cartridge underside on the measured 34.925 mm motor bolt circle. Each extends 4.8 mm into a motor tap modeled to 6.35 mm depth. Attach the cartridge to the motor before placing it on the pedestal. The output socket turns with the D-shaft. The two vendor bodies share 1.011 mm³ of internal overlap in the local model. Both are retained as delivered. New motor-to-hardware pair checks found zero positive common volume, including the stem, sleeve, housing, pilot and screw contacts.

The original 0.3402 kg motor allowance is apportioned by volume. The reducer body uses an effective 1800 kg/m³ to represent a hollow gearbox. Its internal 12:1 train, bearings and lubrication are unresolved. The factory CAD represents can and motor shaft as one solid, so shaft rotation inside the motor is not resolved. Confirm gear packaging, backlash, fastener preload, wiring bend radius, actual loads and electrical routing before release.

## Two stow conflicts

Orders below refer to the R1 source STEP. The intake rotates about the lateral axis, so the following transverse separations remain independent of deployment angle while these host parts are fixed.

- Order 13 formerly struck the Q19 motor with a button head. A reduced 100° countersunk head and a 1.30 mm countersink in order 205 preserve the original shank, spacer and thread length. The R2 head is recessed 0.04 mm, leaving 0.622 mm nominal transverse separation from Q19. The 1.5875 mm cheek retains 0.2875 mm below the sink. The fastener is custom. Verify bearing stress, seat strength and actual tolerances.
- Order 209 formerly swept into the jaw and spring hardware. The unused inboard spline extension now ends at lateral coordinate −296 mm. It preserves the outboard tapped attachment and clears the Z66 collar laterally by at least 6.821 mm. Its nominal bearing radial clearance measures 0.028 mm. Order 90 uses root diameter where it engages the tapped hole, replacing a preexisting 51.401 mm³ overlap between major- and minor-diameter thread conventions. Threads are schematic.

The seven exact Boolean checks in `pins.py` found no positive common volume across the reworked screw, seat, spacer, bearing, spline, attachment and arm interfaces tested. These local geometric checks do not establish material strength or dynamic performance.
