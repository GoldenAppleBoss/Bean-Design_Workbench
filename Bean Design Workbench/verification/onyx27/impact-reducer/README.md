# Onyx v27 carriage build

Build in a clean scratch directory. Paths below are absolute variables for the Workbench root `W`, the scratch directory `D` and `V=$W/verification/onyx27`. The tools read the pinned published assembly and inspector from Git. Python 3.12, CadQuery 2.7 with OCP and VTK, NumPy, SciPy, Shapely 2, Node 22 and Git are required. The 3D model uses inches in the home frame and millimeters in STEP definitions.

## Order of operations

```sh
mkdir -p "$D/impact-load" "$D/impact-reducer"
python "$V/impact-guide/guide.py" "$W" "$D/impact-guide"
python "$V/impact-guide/skins.py" "$D/impact-guide"
cd "$D/impact-load"
python "$V/impact-load/build_webs.py" "$W" "$D/impact-guide"
python "$V/impact-load/build_stops.py" "$W"
python "$V/impact-reducer/reducer.py" "$W" "$D/impact-reducer"
cd "$D/impact-reducer"
python "$V/impact-reducer/fixture.py"
python "$V/impact-guide/guide.py" "$W" "$D/impact-guide" --verify "$D/impact-load/S0826-stiff.step" "$D/impact-reducer/S1061-case.step"
python "$V/impact-step/impact.py" "$W" "$D/out" "$D/impact-reducer/manifest.json" "$D/impact-load/final.json" "$D/impact-guide/manifest.json" "$D/impact-load/stops.json"
python "$V/impact-reducer/viewer.py" "$W" "$D/out"
python "$V/clearance.py" "$D/out/onyx-r9.bin"
```

The native packer validates exported definitions by reimport. It records a manifest, paired CSVs and an assembly hash. Regenerating timestamps can change file hashes. Keep every artifact from one build together. Copy Onyx-27.csv, Onyx-27.json and Onyx-27.delta.bin into dist/step. Copy Onyx-27.html, onyx-r9.bin and r9-parts.csv into src/crystal and onyx-match.bin into src/play. Run `node src/play/build.cjs`, `node build.mjs`, `node verify-onyx.mjs`, `node verification/onyx27/joint.cjs` and `node verification/onyx27/inspector.cjs` from the Workbench root. The [load checks](../impact-load/impact.md) use the same inspector.

## Drive path

The tapped motor plate receives four [Aspen SO088-1032X158X125X03](https://www.aspenfasteners.com/content/2D_PDF/product91/SO088-1032X158X125X03.PDF) alloy socket screws. Their modeled shanks use the nominal thread envelope. Each has 0.220 in nominal engagement. The bolts pass through the 0.125 in right bulkhead, extended output shoulder, both stationary 72T rings and their intermediate shoulder. Machine and match-drill the ears in one setup. Confirm the actual thread runout, pilot concentricity, assembly preload, clearance to the rotating boss and access before releasing drawings.

T0165 carries the output on an integral steel journal. The carrier turns about negative Y at the negative of the arm angle. Its 7/16 in hex therefore turns with S1200. Broach the hub through the back of its counterbore. Check the slip fit and the load pattern under reversing torque. The [fixture report](fixture.txt) gives the measured STEP distances. The 0.004 in output gap leaves axial float between the rotating thrust face and the stationary bulkhead. Confirm thrust wear, end float and axial retention under reversing load.

The fixture calculation assigns a conservative 78 N·m reaction plus the entire 9.7 kg carriage inertia to two opposed screws. It screens shear, bearing and tear-out. The hex bearing estimate uses six half-flats with linearly increasing pressure. Uneven contact can increase local stress sharply. Verify the heat treatment, bearing area, fit, preload, local stress concentrations and fatigue before service. The inspector does not simulate stripping, slip or axial float.

## What changed in the solver

The lower belt travels with the carriage. The innermost 34T pulley angle follows the signed carriage stroke at a pitch radius of 85/π mm, including the stop at 18.45 in. The rotating output and its hub use the same axis. The old quill and bulkhead collision exception is removed. Long members can overlap rectangular contact bins even with physical clearance. Surface checks project along the rail and test candidate triangles using their plane normals, edge products and in-plane separating axes. Thin hardware, spacers and gear solids remain in the model.

The contact solver allocates broad-phase handles by spatial cell. Changing their sequence can change the order of otherwise independent floating-point contacts. The grid in viewer.py stores cell bounds and ordering, never handoff times or trajectories. Cell masks are zero. Actual collisions use the installed geometry. The inspector checks actual ring spheres with linear motion, angular motion and carriage translation in the distance guard. The [independent contact probe](../joint.cjs) checks that every revised mesh becomes active at its surface. The normal Play loop retains the same motor limits, friction, gravity, grip criteria and simulation clock.
