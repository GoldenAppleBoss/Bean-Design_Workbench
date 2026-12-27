# Onyx v27 · installed vision

![Installed left camera and brace clamp](installed.png)

The Workbench **Solid STEP** export includes both cameras under **A05 Elevator**. Search the assembly CSV for VIS-L and VIS-R. The [offline close-up](Onyx-Vision.html) includes 184 neighboring parts. The [24-part service assembly](vision-kit.step) shares the full robot origin. Import it only for standalone review. Adding it again to the current robot would duplicate the mounts.

## Hardware

| Qty | Geometry | Fit |
| ---: | --- | --- |
| 2 | [Limelight 4 supplier STEP](https://downloads.limelightvision.io/cad/LIMELIGHT4CAD_STEP.stp) | Four Ø5.1054 holes on a 72 × 40 mm rectangle. Exterior solid, no internal electronics. |
| 8 | [WCP-0257 supplier STEP](https://wcproducts.info/files/frc/cad/WCP-0257.step) | #10-32 × 1.50 in button head, 5.59 mm nominal engagement through the grille feet and camera ears |
| 8 | [WCP-0255 supplier STEP](https://wcproducts.info/files/frc/cad/WCP-0255.step) | #10-32 × 1 in button head, 3.56 mm nominal engagement through the front caps |
| 1 each | [Left](carrier.step) and [right](carrier-right.step) carriers | 6061-T6. Eight tapped holes per carrier. |
| 1 each | [Left indexed cap](cap.step) and [right indexed cap](cap-right.step) | Machine the returns and eye integral with the cap. |
| 2 | [Vented guard](grille.step) | Bare 6061-T6. Roll the right guard 180� to match the lens. |

## What locates the plate?

The four WCP-0255 screws pull the cap against the rear carrier. The clamp carries normal operating loads by friction. The original flat plate could slide vertically if preload was lost. The new cap has a closed eye over the existing hoist screw head and returns along the sides of the rectangular brace. That gives a mechanical stop in both vertical directions and constrains sideways movement. The existing hoist screw retains its washer, grip and nut. Do not count on the eye to carry a crash load.

![Outboard view of the indexed cap](locator.png)

1. Isolate power and mechanically support the hoist. Install the cap before the hoist fastener. Fit the original washer and slide the head into the eye as the fastener is installed. Recheck the original hoist joint. Do not trap the tab under the head.
2. The eye center is X 17.46, Z 12.635 in. Use B0081 on S0845 and B0053 on S0610. The nominal �0.325 eye surrounds the �0.3125 head over 0.150 in of depth. Verify actual head diameter and washer clearance before machining. The 0.560 in channel fits a 0.550 in brace. Seat the same side of the clearance each time, then tighten evenly and witness mark. Clearance in the eye and screw holes allows slight movement. Recheck extrinsics after service.
3. Seat each grille on its four integral feet. The 0.095 in face has thirteen ventilation slots, a 1.120 in optical opening and four recessed heads. The camera lens is 0.171 in behind the outer face. Large frontal contacts meet the guard first. Small objects can still enter the opening. A strike can load the camera ears through the feet. Bench-test deflection, temperature, retention and image quality before use. Replace any bent guard.
4. For service, support the camera and remove the four WCP-0257 screws. Leave the indexed clamp installed. Use natural metal and housing finishes on replacement parts.

The solid export uses the supplier bodies. Match mode uses lower-detail screw meshes. The CAD register and mesh identities match the inspector. Supplier availability is unconfirmed. The hash checks in mount.py identify the exact files.

Clamp S0845 and S0610 at Z 15.45 in. Put the cameras inboard, with the right camera rolled 180° about the optical axis. The nominal back faces are X 16.62 in and centers Y ±8.65 in. No drilling into the braces is needed. Machine the carrier holes for #10-32 using the appropriate tap drill. The modeled Ø4.88 bores represent the installed thread clearance. Do not use that diameter as a drill size. Check torque, thread pullout, brace crush, panel flex and slip under impact before release. The six aluminum parts add about 369 g calculated at 2.70 g/cm³. The solver uses its existing mass assumptions.

## Tag acquisition

Crystal Caverns manual V2 pages 5–7 describe the scoring and loading targets. The [field results](results.json) give one viewing station per tag face. Use the field STEP mesh index for identification here. The manual does not supply a tag-ID mapping in this model. Distances are horizontal from the lens plane to the panel center. Position the robot at the reported midpoint in inches and point it at the face center. In field coordinates robot yaw equals normal + skew + 180°, modulo 360°.

| Panel center above carpet | Faces | Tested distance |
| --- | ---: | ---: |
| 9.50 in | 16 | 36 in |
| 14.88 in | 2 | 36 in |
| 53.38 in | 4 | 96 in |
| 79.34 in | 4 | 152 in |

The [Limelight 4 specification](https://docs.limelightvision.io/docs/docs-limelight/getting-started/limelight-4) gives 82° horizontal and 56.2° vertical view. The CAD lens-face references in inches are approximately (17.904, +8.65, 15.101) and (17.904, −8.65, 15.799). Account for the right camera roll when setting extrinsics. Measure the optical centers on the installed robot.

The field check derives the thin face and its normal from each paired 10.5 in square plate and backing. It rejects stations with field triangles in a 38 × 36 in footprint from Z 0.45 through 27 in. For each eye it tests the center, four corners and four edge midpoints against field geometry and a pinhole projection. All 26 selected stations cleared both eyes with at least 3.11° angular margin. The separate robot sweep projects those same rays through the moving robot at 781 snapshots across eight routines. Both cameras cleared all nine samples at each selected station. No unintended kit-to-robot crossings were found in the sampled screen. The screen excludes the intended brace contact and separately checks the locating eye against the existing head and washer. It splits each cap and carrier into boxes and tests the optical rays against the grille triangles.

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
