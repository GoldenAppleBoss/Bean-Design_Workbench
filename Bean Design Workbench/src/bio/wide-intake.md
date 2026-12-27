# BioBean v5.4 slapdown intake

[WildStang's 2025 coral intake tests](https://www.chiefdelphi.com/t/wildstang-robotics-program-team-111-and-112-build-blog-2025/477716/331) motivated the staggered flexible flaps and retention of the powered bottom roller. BioBean needs a broadside Seed at transfer. The two different approach angles let one end begin turning first, then the existing belts and inner guides finish alignment.

## Installation and geometry

Replace both internal liners with the [two STEP solids](../../dist/play/BioBean-wide-liners.step). The file uses deployed robot coordinates in mm, +X forward, +Y left, +Z up. Rotate −90° around Z for the archived assembly frame. Keep the three mounting seats on each side. The v5.4 base STEP and its BOM remain archived separately. Playground and the inspector substitute the reimported meshes at load time.

| Part | Side | Tangent X | Tangent Y | Estimated mass |
| --- | --- | ---: | ---: | ---: |
| 4131 | Right | 749 | −285 | 105.97 g |
| 4137 | Left | 765 | 285 | 107.88 g |

The 3 mm PA6-CF leaves narrow to 38 mm tall at the waist. Each has a 9 mm outer radius return. The 570 mm entrance feeds the original 404 mm throat. Estimated pair increase is 59.68 g at 1.11 g/cm³. Check the folded height of 751 mm and the deployed reach of 770 mm from the robot origin against the intended envelope before fabrication.

## Playground checks

Hold F or LT about 4 m before contact at maximum speed. In an open lane, aim within 150 mm of the Seed center. At a wall the tread needs direct contact. The model uses a finite tangent face, estimated 800 N/m tip stiffness in series with the foam, and sliding friction of 0.10. It neglects contact on the back of the curl and uses a prescribed vertical path. Leaf stiffness, impact durability and foam response need physical testing.

Run `python wide_liners.py` with cadquery-ocp-novtk 7.9.3.1.1 to regenerate the STEP and meshes and verify both solids and their combined volume. From src/play run `node wing-checks.mjs` for 101 sampled clearance poses and `node wing-live-checks.mjs` for the match-engine pickup matrix. This covers seven offsets through ±150 mm, 13 Seed angles from −90° to 90°, and both pocket states. All 182 trials at 4.511 m/s seated the Seed with inventory conserved. The trials isolate a straight approach to a stationary Seed on open carpet.

## Pivots

Run `python wide_pivots.py` to compare the triangular velocity profiles with the archived 9.5 V load model. The existing 25:1 reductions pass the assumed 65 A stator and 35 A supply limits. Both 20:1 alternatives exceed stator limits.

| Axis | Travel | Old time | New time | Peak stator | Peak supply | Estimated torque margin |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Intake | 160° | 0.95 s | 0.74 s | 57.33 A | 33.17 A | 0.61 N·m |
| Shooter | 33° | 0.70 s | 0.34 s | 54.82 A | 20.69 A | 3.84 N·m |

These are simulation settings. Check current, braking and hard-stop clearance under load on hardware before adopting them.
