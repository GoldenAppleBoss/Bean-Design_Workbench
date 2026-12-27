# Onyx v27 · installed vision

![Installed left camera and brace clamp](installed.png)

The Workbench **Solid STEP** export includes both cameras under **A05 Elevator**. Search the assembly CSV for VIS-L and VIS-R. The [offline close-up](Onyx-Vision.html) includes 184 neighboring parts. The [22-part service assembly](vision-kit.step) shares the full robot origin. Import it only for standalone review. Adding it again to the current robot would duplicate the mounts.

## Hardware

| Qty | Geometry | Fit |
| ---: | --- | --- |
| 2 | [Limelight 4 supplier STEP](https://downloads.limelightvision.io/cad/LIMELIGHT4CAD_STEP.stp) | Four Ø5.1054 holes on a 72 × 40 mm rectangle. Exterior solid, no internal electronics. |
| 8 | [WCP-0256 supplier STEP](https://wcproducts.info/files/frc/cad/WCP-0256.step) | #10-32 × 1.25 in button head, 5.75 mm nominal thread engagement through the camera ears |
| 8 | [WCP-0255 supplier STEP](https://wcproducts.info/files/frc/cad/WCP-0255.step) | #10-32 × 1 in button head, 3.56 mm nominal engagement through the front caps |
| 1 each | [Left](carrier.step) and [right](carrier-right.step) carriers | 6061-T6. Eight tapped holes per carrier. |
| 2 | [Front cap](cap.step) | 0.100 in 6061-T6. Flip the second cap about X. |

The solid export uses the supplier bodies. Match mode uses lower-detail screw meshes. The CAD register and mesh identities match the inspector. Supplier availability is unconfirmed. The hash checks in mount.py identify the exact files.

Clamp S0845 and S0610 at Z 15.45 in. Put the cameras inboard, with the right camera rolled 180° about the optical axis. The nominal back faces are X 16.62 in and centers Y ±8.65 in. No drilling into the braces is needed. Machine the carrier holes for #10-32 using the appropriate tap drill. The modeled Ø4.88 bores represent the installed thread clearance. Do not use that diameter as a drill size. Check torque, thread pullout, brace crush, panel flex and slip under impact before release. The four aluminum parts add about 286 g calculated at 2.70 g/cm³. The solver uses its existing mass assumptions.

## Tag acquisition

Crystal Caverns manual V2 pages 5–7 describe the scoring and loading targets. The [field results](results.json) give one viewing station per tag face. Use the field STEP mesh index for identification here. The manual does not supply a tag-ID mapping in this model. Distances are horizontal from the lens plane to the panel center. Position the robot at the reported midpoint in inches and point it at the face center. In field coordinates robot yaw equals normal + skew + 180°, modulo 360°.

| Panel center above carpet | Faces | Tested distance |
| --- | ---: | ---: |
| 9.50 in | 16 | 36 in |
| 14.88 in | 2 | 36 in |
| 53.38 in | 4 | 96 in |
| 79.34 in | 4 | 152 in |

The [Limelight 4 specification](https://docs.limelightvision.io/docs/docs-limelight/getting-started/limelight-4) gives 82° horizontal and 56.2° vertical view. The CAD lens-face references in inches are approximately (17.904, +8.65, 15.101) and (17.904, −8.65, 15.799). Account for the right camera roll when setting extrinsics. Measure the optical centers on the installed robot.

The field check derives the thin face and its normal from each paired 10.5 in square plate and backing. It rejects stations with field triangles in a 38 × 36 in footprint from Z 0.45 through 27 in. For each eye it tests the center, four corners and four edge midpoints against field geometry and a pinhole projection. All 26 selected stations cleared both eyes with at least 3.11° angular margin. The separate robot sweep projects those same rays through the moving robot at 781 snapshots across eight routines. Both cameras cleared all nine samples at each selected station. No unintended kit-to-robot crossings were found in the sampled screen. The screen excludes the two intended support braces and uses three bounding boxes for each stepped carrier.

These are acquisition positions. A straight approach can hide a high tag behind another structure, and the extended gripper can mask closer targets. Acquire early, reject ambiguous poses and keep manual alignment available. The test does not prove a driveable route, continuous visibility, loaded-piece clearance, optical calibration, network latency or successful decoding. Playground renders the hardware and does not implement a tag detector.

## Commissioning and verification

Provide separate protected power and Ethernet per the manufacturer's guide. Secure the plugs, restrain cables to fixed structure and check cable bends and wrist clearance through the full stroke. Harnesses and plugs are outside this CAD revision. Check calibration against surveyed tags after shocks and service. Test with the real game pieces, lighting and exposure before using vision corrections.

From the Workbench root with Node 22 and Python with NumPy, run

```sh
node src/onyx-vision/verify.mjs
node src/onyx-vision/tags.cjs
node src/onyx-vision/sweep.cjs mine 0 low high slot gem climb summit
python src/onyx-vision/check.py
```

tags.cjs reads the shipped compressed field STEP. Its JSON output is the fixture for sweep.cjs. check.py checks the embedded, Workbench and match assets and regenerates the close-up.

For CAD regeneration, run mount.py in an empty working directory with CadQuery and the absolute supplier directory as its argument. In that same directory run install.cjs with the absolute Workbench root. It rebuilds the vision placements from the pristine cbb5573 archive and replaces the current v27 CAD outputs. Use only against that archive layout. Then run the normal Playground and Workbench builds and repeat verification.
