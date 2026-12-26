# BioBean v2 · 1833-26o-0000
**BEAN design review • beforeCore • 25 December 2026**

Start with BioBean-v2.step for the colored assembly. The other STEP files freeze the pickup, Silo and fully lowered Barn supports in robot coordinates. For the actual ramp attitude, choose **Barn ascent** in the viewer. Click any part for its occurrence number, estimated mass, check and applicable component family. The part IDs match BOM.csv. Use **Only** to examine an assembly or **Ghost** to see through a part. The offline viewer includes the stowed STEP and BOM.

## What changed

The new solid model keeps the Rev G transfer datums so a design change can be compared against the existing field and drive tests. The structural profiles, purchased component envelopes, mounts, rolling gear and motion groups were generated afresh. The eight assemblies contain 2,862 occurrences of 198 shared solid definitions. These include 384 replaceable cleats, fastener components and trim. Count distinct parts by profile, material and process before ordering. The count measures selection granularity, not manufacturing completeness.

The 28 × 28 in frame has continuous front protection. Lifting the Seed over the bumper preserves a broad entry. At 147 mm diameter there is no credible straight under-bumper path in the present package. The single-pivot front cartridge keeps its motors on the frame. Thirteen rise bands and twelve staggered turn bands interleave at the elbow. A common lower roller has five sections with canted grip pads. Passive alignment has a known weakness at nearly end-on incidence. Test both rotation directions and the exact centerline.

The first pocket sits 105 mm behind the split. The second sits 160 mm forward. Stop the rear meter while filling the front. Hold pitch at 4° across the split, then rotate the rear cassette another 33° about its upper inlet. The magazine and second Seed stay fixed. Reverse the forward interval for the Door. Use chassis yaw to aim. The arm folds ahead of the top wheel. The full intake, structural and drive mass must be included in acceleration testing.

## Four design decisions

1. **Strategy.** The [7691 manual](https://docs.google.com/document/d/1T1K9HsD3XEr2cJYLEOsb_eukgTN9IX3WucK4bIaguUA/edit) and Workbench scoring study support one preload, two possessed Seeds, Silo as the primary target, and a ten-point Barn finish. The climb gains eight over parking. The eleven-point teleop award is for releasing a whole Silo floor after 10–12 accepted Seeds. Averaging across a full pocket, eight points corresponds to 7.3–8.7 Seeds or about four loaded trips. A nearly full pocket changes the decision. Take an immediate release if time remains to align and climb. Keep both exits and start the climb only after clearing the split.
2. **Architecture.** Use the [2056 cradle and alignment study](https://2056.ca/wp-content/uploads/2025/05/OPR25-2056-Technical-Binder.pdf#page=9) to maintain possession through the bend. OP used independent drives. The passive bias here is an unproven adaptation for football-shaped foam. [1678](https://www.citruscircuits.org/2026-robot) and the team library informed the compact belt packaging.
3. **Packaging.** Stowed height is 27.34 in and the estimated CG height is 7.66 in. Running mass with battery and bumpers is 54.92 kg before cable and accessory allowances. The moving intake alone is 2.31 kg and about 0.158 kg·m² at the hinge. It is heavier than the preceding 1.69 kg study. Keep additional mass near the hinge. Confirm the battery path, radio access, usable grip width and both extreme steering positions with COTS models installed. Rule compliance and service access remain open.
4. **Endgame.** [1540's driven climbing wheels](https://www.team1540.org/2019) and [118's four-bar forks](https://773cbb55-5509-49bc-8d49-05aa4e1c4c70.filesusr.com/ugd/209e0c_40103d44bfcb4b2b877c4b14bb9d1563.pdf#page=9) inform the architecture. Two pairs of 218 mm parallel links on each side move four short powered crawler pods out and down. Hold the synchronized lift shafts and brake the traction axes independently. The backstop envelope does not establish holding capacity. Static grip must exceed tan(36.87°) = 0.75 before allowing for acceleration. The nominal 6.10 s route begins aligned.

## Validation and limits

| Check | Finding | Boundary |
|---|---|---|
| Neutral file | All four colored STEP poses reimported with 2,862 valid solids each | Reopen logs include the summed volume ratio. No Onshape mate tree is embedded. |
| Motion | 61 positions per commanded motion with pickup, pitch and Barn operated separately | BVH triangle screen on nominal meshes. It skips shallow AABB overlap under 0.22 mm and slightly contracts each template. Free shaft rotation, tolerances and combined manual poses require further work. |
| Static fit | Representative triangle contacts rechecked by solid intersection | One pair per link and part-name combination, with mirrored crawler repeats omitted. This is not an exhaustive interference certification. |
| Ramp | 611 nominal samples, 3.09 mm minimum for rigid structure, 0.10 mm maximum tread penetration | 1016 mm run by 762 mm rise from the Workbench field layout. Assumes aligned deployment. No chain stretch, flex, broken traction or impact model. |
| Seed channel | At 147.32 mm diameter, 1.28 mm minimum one-sided engagement and 19.32 mm peak combined squeeze | A broadside circular section on the prescribed path sampled every 0.1 mm. This does not model foam force, rib torque or slip. |
| Range | 124.46 mm loses contact. 170.18 mm needs 42.18 mm squeeze | Do not finalize the belt spacing until measured with real foam. The 254 mm length and 170 g mass are assumptions. |
| Simulation | 429/429 nominal heading and offset cases seated inside ±50 mm. Two paired releases hit each exit. A full match conserved 60 Seeds. | The same idealized pickup and trajectory solver is used for both designs. These are software regressions, not physical success rates. |

The calculator comparison in sizing.txt uses illustrative 45 A stator limits. Start bench tests at 45:1 fold and 120:1 pitch. Predicted unloaded control margins depend on the estimated mass distribution and assumed efficiency. The 0.56 s fold and 0.45 s pitch in the viewer deliberately allow settling. Verify full-current sag, shaft torque, braking, climb gearbox and belt retention before building. No final gearbox selection, exact shaft fit, native purchased parts, mounting hole approval, wire routing or shop release is implied.

## Rebuild and inspection

The generator uses millimeters in a forward, left, up frame. STEP rotates by −90° around Z for BEAN front at negative Y. Start with the frame, constrain the four module envelopes, then the control deck. Keep the lower assembly fixed. Rebuild profile sketches in the corresponding part studios before mating. Use profile IDs and labeled instances in BOM.csv to group repeated geometry. The joint table and shaft centers are in joints.json. Specify hard stops, fastener engagement and fits from measured stock. Choose the native part from the family links where available. Those URLs identify families only.

Run these commands from the source directory with Python 3.12 and the dependencies in requirements.txt.

1. Run `python build.py` to regenerate the shared B-reps, tessellations and drive axes.
2. Run `python release.py stowed pack pickup silo barn` to write the CAD package and compressed viewer mesh.
3. Run `python release.py BioBean-v2.step BioBean-v2-pickup.step BioBean-v2-silo.step BioBean-v2-barn.step` for the neutral file check.
4. Run `python check.py > cross.log`, then `python check.py all > all.log` and `python contacts.py > contact.log`. An empty cross.log or contact.log means that screen returned no hits. Inspect all.log for rejected candidates.
5. Run `python audit.py` for CG, swept ramp positions and channel sensitivity. For the optional field inventory use `python fieldcheck.py /path/to/field.step`. Use [the field download in Playground](https://bean-1833-design.jsarratt0529.chatgpt.site/play/?game=beforecore). The rigid clearance calculation uses the two ramp planes and the floor, not every field surface.
6. Run `python render.py` with VTK and a working OpenGL or EGL backend. The HTML viewer is prebuilt. Its source integration lives in the Workbench checkout.

The actual game-piece size, allowable compression, belt tension, steering interference under load, lift and brake testing, mass allowances and climb traction are the first release gates. Review each with the team before committing stock.
