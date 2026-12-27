# Onyx lift mass revision

Run the following commands in an empty scratch directory. Set `ROOT` to the workbench root that contains `src/crystal`, and `V` to `ROOT/verification/onyx27`. Use the Python and Node environment from the adjacent `lean-step` packer, plus Shapely, NumPy, SciPy and python-fcl. The source reader uses Git at commit `2f1e7cf`.

```sh
python "$V/lean-lift/lift.py" "$ROOT"
python "$V/lean-lift/laminate.py"
python "$V/lean-step/impact.py" "$ROOT" preview lift.json --preview
python "$V/lean-lift/lands.py" preview/onyx-r9.bin
```

Include the generated `lift.json` once alongside the other subsystem manifests for a full build. It contains 97 changes, comprising 23 replacement solids, four separate torque boxes, four bond layers and 66 stock changes. Their isolated net saving is 6.576 lb against the unmodified mass ledger. This excludes every other subsystem change, including the titanium hardware. All 31 solids are exported and re-imported in millimetres. The generator checks solid validity, connectivity and volume. The fixed chamber and adhesive include an additional summit clearance cut.

## Geometry and load paths

- S1061 carries the motor and reducer. It keeps a solid lower bridge beneath four rounded windows. The opposite web S0826 has seven. Moving the additional windows to the unloaded side of the actuator preserves a stiffer path from its return to the captured shoe. Both webs retain the original pivot bore, dog sockets, belt and guide interfaces.
- The inner rails retain both continuous T lands. Blind 0.234 in flutes remove stock outside the shoe race. The two outer stages retain 7075 guide roots, return lips, follower ears, detent seats and full-length metal closures. Side pockets leave 0.045 in minimum wall. Torque boxes retain a 0.046 in middle rib and sole with 0.041 in outer skins.
- The hoist machining retains keyed shafts, bearing registers and tooth geometry. The two lower pulleys have eight windows. The four gears retain radial spokes with 0.156 in nominal minimum width. Prove tooth-root strength, gear web fatigue, idler side-plate bending and fastener bearing under stall torque before use. The existing 0.310 in through bore of S1082 remains unchanged.
- Redirect flanges and sleeves use [POM-H](https://www.ensingerplastics.com/en-gb/shapes/acetal-tecaform-ad-natural-) at 1,430 kg/m³. Check temperature, belt tracking, bearing interference, creep and glazing. Carbon brackets, covers and tubes require sealed edges, isolation from aluminum, controlled preload, load spreading and joint proof tests. A stock substitution assumes equivalent interfaces. A welded aluminum connection cannot simply be welded to a laminate. Confirm the bonded or bolted joint schedule and any inserts, sleeves or added fasteners before fabrication and weighing.

The only new rail material outside the old profile occupies the fixed closure and widened first-stage cap foot. `lands.py` compares those volumes with independent relative translations up to 23.44, 46.88 and 65.33 in, holding secondary hinges at home. The lift-only preview had no contact there, with about 0.0265 in to the follower and 0.0170 in to the high-pivot components. This supplement does not test simultaneous deployment or compliance.

## Summit clearance

The High stage swept through the rear of the original fixed cap. Shorten its lower chamber and bond from −3.60 to −2.40 in along the rail and its upper chamber from +2.40 to +2.80 in. Retain the metal closure and keep the two separate outer box volumes in inspector collision checks.

The 768-pose nominal summit trace at 60 Hz from the original solver covered High angles from −1.02963 to +0.64650 rad. The FCL sweep found a 0.17137 in minimum from the moving booms to either revised box at 3.80 s, 0.56903 in to either bond layer and 0.03700 in to the metal rails. The check moves the base and nested telescoping stages including their attached meshes, with minor local pulley spins held at home. It samples recorded poses. It does not bound inter-sample vibration, installation error or elastic deflection. The complete inspector replay is a separate verification.

To regenerate a trace from the installed solver, log a JSON array after each 60 Hz step of the nominal summit case with entries time in seconds, High tilt, Low lean in radians, hook and reach in inches. Save one array per line. Use the same packed model for both arguments to test all installed components.

~~~sh
python "$V/lean-lift/summit.py" "$BIN" "$BIN" summit.jsonl
~~~

## Reading the structural checks

Run the existing workbench load extractor on the assembled revision. Use its `whole.json` and `masses.json` for both analyses, with the same packed assembly passed to `--bin`.

```sh
python "$V/impact-load/impact_load.py" "$WORK" --bin "$BIN"
python "$V/bumper-mast/response.py" "$WORK" --bin "$BIN" --output "$WORK/response.json"
```

The close-pass calculation slices the actual window pattern and reorients the world-space inner mast before integration. It omits bonded-cap stiffness for that clearance screen. The hub check covers the two added lock lobes over measured travel and compares their swept envelope to the corner of the motor return. It checks every hub vertex against the assumed cylinders. Treat the 2× response as a separate overload sensitivity.

The extended-state calculation integrates the actual metal and composite profiles separately. It solves for the axial couple in the two layers by minimizing the sum of bending, axial and adhesive shear energy. Axial force vanishes at both ends of each cap. Its derivative divided by bond width gives the average shear across the joint. Mass includes the wider foot and the adhesive. The two flutes remain explicit in the innermost beam. The solver still idealizes bearing play, base support, section shear and rail torsion. It does not predict local peel, substrate failure, temperature effects, hard-stop shock or progressive delamination.

### Materials to qualify

- The co-cured box uses a target cured density of 1,600 kg/m³. The proposed balanced thin-ply sequence is [+45, −45, 0, 90, 0, 0] mirrored about the midplane, with 0° along the rail. This requires matched prepreg areal weights or equivalent qualified sublaminates at the specified gauge. [NASA Table II](https://ntrs.nasa.gov/api/citations/20170010327/downloads/20170010327.pdf#page=10) supplies IM7/8552 elastic constants and [Hexcel](https://www.hexcel.com/wp-content/uploads/2026/01/HexPly_8552_us_DataSheet-1.pdf) supplies typical material data. The laminate calculation gives 12.02 Msi axial modulus. The mast uses 11 Msi to allow for manufacturing variation. Check the laminate stresses separately from metal bending. The orthotropic simply supported plate estimate in `laminate.py` gives about 35.6 ksi for the middle sides. Use that figure for carbon in preference to the generic isotropic plate estimates in the response output. The estimate neglects bend-twist coupling. Run panel buckling and compression coupons on the actual layup.
- The full-width 0.926 in joints use 0.022 in fixed and 0.031 in moving bond thickness, including glass isolation. The model budgets 1,500 kg/m³ and uses the room-temperature [3M 2216 B/A shear modulus](https://multimedia.3m.com/mws/media/1235397O/2216-b-a-technical-data-sheets.pdf?fn=2216.pdf#page=5) of 49,580 psi. The [2,500 psi minimum lap result](https://multimedia.3m.com/mws/media/82941O/2216-b-a-scotch-weldtm-epoxy-adhesive.pdf#page=1) applies to etched aluminum at 25 °C. It cannot certify the thicker glass-isolated carbon-to-aluminum joint. Its actual temperature, aging, bond thickness, cure and peel resistance require testing. Failure of the joint removes much of the mast stiffness.
- A 0.280 in roller stud spanning 0.930 in between two retained ears sees about 16 ksi in bending at a 660 N central load, equivalent to a 180° belt turn at 330 N line tension. The [low-end Grade 5 titanium modulus](https://www.azom.com/properties.aspx?ArticleID=1547) gives 0.00052 in elastic sag, about 0.00023 in above steel. These studs support the belt followers. The T guides and locking pins react the modeled bumper pulse. Actual preload adds to belt load and a single unsupported ear invalidates this check. Verify fretting, galling, retention and bending under measured belt tension.

These are design screens. Neither a scale weight nor a physical impact result follows from the CAD model. The 5g case assumes that the lower frame, posts, joints and attachments transmit the prescribed base acceleration. Any compliance of the new carbon support joints must be measured and included before treating calculated clearances as guaranteed.
