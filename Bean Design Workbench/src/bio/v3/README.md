# BioBean v3 • BEAN 1833 • beforeCore

**Design review model, 26 December 2026.** The stowed AP214 assembly contains 2,227 solid instances across 1,560 selectable part records in eight systems. Open the STEP for exact surfaces or the offline HTML for inspection and motion. In Workbench use the CAD inspector to select an occurrence, open a supplier reference, isolate its system or play the pickup, Silo, Door and Barn studies. The STEP is 390,586,507 bytes. Its compressed transfer is about 73 MiB.

## Where the geometry came from

The FRCDesign library index supplies the family IDs and versioned Onshape references. Supplier STEP files supply the geometry. No private Onshape export or mate tree is implied. The BOM separates each geometry treatment. Each displayed ID matches an occurrence in the neutral file. Product references in product-index.csv cover 37 distinct products used here. Each X2i is one module, divided into three motion groups.

| Geometry | Records | Scope |
|---|---:|---|
| Direct supplier STEP | 537 | Includes X44 motors, flanged bearings, collars, fasteners, roller hubs, flex wheels, hex pulleys and reversal gears |
| Supplier subassemblies | 12 | Four WCP-1702 Swerve X2i corner modules, 102 solids each with geared drives and motors. Separate forks and driven wheels |
| Repaired supplier models | 4 | Three standalone X60 motors and the main breaker |
| STEP subset | 1 | Four exterior REV PDH solids |
| Machined stock | 46 | Four drilled WCP-0921 2 × 1 rails cut to 495.3 mm, 39 rounded WCP-0914 shafts, three WCP round roller tubes |
| Routed belts | 44 | Six WCP belt SKUs. Tangent runs solved from 5 mm pitch and pulley tooth counts. The catalog gives drawings, so these are smooth installed paths without molded teeth |
| Custom | 902 | Includes 384 cleats, 120 angled lift pads, 76 digit strokes and robot-specific guides, structure, tracks and fittings |
| Reserved space | 14 | Eight reducer spaces, four Seed sensors and two optical housings |

Each fixed X2i module passed Open Cascade validation with 66 solids after retaining the exterior shells of its two Kraken housings and removing invalid interior voids. The site assembles the two corrected AP214 definitions from the transfer manifest after decompression. The offline STEP already contains the corrected definitions. The SHA-256 in step-verify.txt covers the finished file.

The standalone WCP-0940 file gave a solid validity error on import. The repair retains the largest exterior shell and five other solids, excluding 13 nested shells. The resulting six-solid compound passed Open Cascade validity. The AndyMark breaker was sewn and capped from the supplier surface file, excluding two open nut and washer pairs. The PDH omits its internal terminal detail. See exceptions.csv for the complete custom and reserved-space list. Several pins, retainers, chain components and optical details remain design geometry. Select and fit those items before purchasing.

## Packaging and motion

The lower flywheel motor moved up and inward on a 1:1 belt drive to clear the rear module and climb drive. The upper/lower transfer belts have staggered lanes at the split. Seven central belts carry torque through the fold. The guides and canted pads aim to orient a football broadside without adding actuators. The rear pocket tilts through 33° from its 4° starting angle. The two pockets feed independently. Both intake and pitch remain interlocked during the four-track Barn sequence.

| Check | Result | Limits |
|---|---|---|
| Stowed | 866.2 mm square over bumpers, approximately 696.5 mm high above nominal ground | Wheel tessellation extends about 0.78 mm below the nominal floor |
| Running estimate | 56.40 kg with battery and bumpers, estimated CG height 196 mm, yaw inertia 5.74 kg·m² | CAD densities, assembly allowances and approximate rotating inertia. Wiring and build allowances remain open |
| Transfer | 147.32 mm broadside section has 0.22 mm minimum one-sided engagement and 19.63 mm peak combined squeeze | A prescribed centerline sampled at 0.1 mm. The margin is small. A 124.46 mm section loses contact and 170.18 mm needs 42.49 mm squeeze |
| Motion | 61 positions each for deployment, pitch and climb. Remaining cross-link flags are at the hinge collar and upper knee bearings | Triangle screen with nominal geometry, separate joint commands, 0.22 mm broad-phase filter and slight mesh contraction. The static log includes mating surfaces and possible interference |
| Barn | 611 samples on the nominal 6.1 s aligned route, 3.09 mm minimum rigid clearance | Tread engagement and tire compression are estimates. Validate grip, braking, structural loads and synchronizer torque |
| Playground | 429 nominal pickup cases seated. Full match conserved all 60 Seeds. Both release paths and climb preview exercised | Scripted physics trials do not establish real foam alignment or performance |

Before fabrication, check hex fit and spline engagement at the driven shafts, shaft-end retention, reducer and backstop geometry, screw clearances, continuous steering, wire routing and combined sweeps. Validate both pockets on foam at speed. The tests check the exported hierarchy and the modeled motions. They do not certify every supplier solid, fabrication fit, or game legality.

## Regenerate the assembly

Use Python 3.12 in this folder. The pinned supplier manifest includes hash checks. A supplier revision or missing download stops the import. The first build needs several GB of free space. Coordinates are millimeters with forward X, left Y and Z up, rotated −90° about Z for STEP.

```sh
python -m pip install -r requirements.txt
python restore.py
python build.py
python release.py stowed pack
python step_audit.py BioBean-v3.step
python audit.py
python check.py
python check.py all
python lod.py
python publish_assets.py . ../../../dist/play
```

Use the final command only in a Workbench tree, or substitute an empty destination for the staged files. Run the normal Playground and Workbench builds afterward. Use python render.py with a working VTK rendering backend for stills. Additional STEP poses are available via python release.py pickup silo barn. The 32 network blocks reassemble into a gzip stream. The full SHA-256 appears in counts.json. Regeneration can change export timestamps and entity numbering.
