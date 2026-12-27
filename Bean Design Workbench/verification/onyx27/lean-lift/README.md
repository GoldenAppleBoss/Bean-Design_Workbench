# Onyx lift mass revision

Run the following commands in an empty scratch directory. Set `ROOT` to the workbench root that contains `src/crystal`, and `V` to `ROOT/verification/onyx27`. Use the Python and Node environment from the adjacent `lean-step` packer, plus Shapely, NumPy, SciPy and python-fcl. The source reader uses Git at commit `2f1e7cf`.

```sh
python "$V/lean-lift/lift.py" "$ROOT"
python "$V/lean-lift/laminate.py"
python "$V/lean-step/impact.py" "$ROOT" preview lift.json --preview
python "$V/lean-lift/lands.py" preview/onyx-r9.bin
```

Combine the generated lift.json with the remaining manifests as described in the [current build procedure](../lean/README.md). There are 23 machined solids, 58 stock changes and 20 retired placements. The pre-lightening input is pinned, so the carbon chambers and adhesive added in 7ed078e are omitted entirely. None of their solids or masses enters this build.

## Geometry and load paths

- S1061 carries the motor and reducer. It keeps a solid lower bridge beneath four rounded windows. The opposite web S0826 has seven. Moving the additional windows to the unloaded side of the actuator preserves a stiffer path from its return to the captured shoe. Both webs retain the original pivot bore, dog sockets, belt and guide interfaces.
- The inner rails retain both continuous T lands. Blind 0.234 in flutes remove stock outside the shoe race. The two outer stages retain 7075 guide roots, return lips, follower ears, detent seats and full-length metal closures.
- Machine the four outer and first moving rails in one piece. Leave the guide and follower footprints intact. The middle 18.62 in of each return channel has a nominal .694 in internal width. The .590 in belts have .052 in clearance per side. The axial sweep using lands.py found no penetrations. The tightest side clearance was .017 in to a high pivot gear. Check guide play, belt tracking and deflection before running.
- Each of the four constant-force strips ended in space with no anchor at the next stage. The drum, arbor and two reel cheeks went with each strip. Only the driven belts and positive locks are credited. Verify lift current and holding force on the actual mechanism.
- The hoist machining retains keyed shafts, bearing registers and tooth geometry. The two lower pulleys have eight windows. The four gears retain radial spokes with 0.156 in nominal minimum width. Prove tooth-root strength, gear web fatigue, idler side-plate bending and fastener bearing under stall torque before use. The existing 0.310 in through bore of S1082 remains unchanged.
- Redirect flanges and sleeves use [POM-H](https://www.ensingerplastics.com/en-gb/shapes/acetal-tecaform-ad-natural-) at 1,430 kg/m³. Check temperature, belt tracking, bearing interference, creep and glazing. Carbon brackets, covers and tubes require sealed edges, isolation from aluminum, controlled preload, load spreading and joint proof tests. A stock substitution assumes equivalent interfaces. A welded aluminum connection cannot simply be welded to a laminate. Confirm the bonded or bolted joint schedule and any inserts, sleeves or added fasteners before fabrication and weighing.

## Validation

The lateral stiffness screen for the fully extended elevator **fails** after removing the boxes. The sustained 5g estimate changes from 2.38 to 3.84 in of lateral travel. A plain removal before retaining more rail stock gave 4.48 in. The corresponding 150 ms response changes from 4.06 to 6.05 in on the finished rails. See the [fresh section and guide load analysis](../lean/loads.md) for other pulses and the separate stow clearance test.

- A 0.280 in roller stud spanning 0.930 in between two retained ears sees about 16 ksi in bending at a 660 N central load, equivalent to a 180° belt turn at 330 N line tension. The [low-end Grade 5 titanium modulus](https://www.azom.com/properties.aspx?ArticleID=1547) gives 0.00052 in elastic sag, about 0.00023 in above steel. These studs support the belt followers. The T guides and locking pins react the modeled bumper pulse. Actual preload adds to belt load and a single unsupported ear invalidates this check. Verify fretting, galling, retention and bending under measured belt tension.

These are design screens. Neither a scale weight nor a physical impact result follows from the CAD model. The 5g case assumes that the lower frame, posts, joints and attachments transmit the prescribed base acceleration. Any compliance of the new carbon support joints must be measured and included before treating calculated clearances as guaranteed.
