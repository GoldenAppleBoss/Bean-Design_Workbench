# BioTurret R4F roller intake

The 2026 2910 donor supplies the fixed axle nose, paired pivot, brace and counter-rotating lower section. Lowline's Summit H intake separates the moving head from the fixed receiver. This version keeps that split and places five driven roller surfaces above the Seed. Every new timing drive sits at a side. The contact model uses no belt on the upper moving face.

The Seed is modeled as 254 × 147.32 mm. Its mass and friction remain engineering estimates. Lowline's spherical 177.8 mm Bubble cannot serve as a proxy for the end-on, oblique and broadside contacts. The independent R/D feed pair and fixed index belts take over behind E. Both guide extensions are stationary. No moving link or belt runs from the intake to the magazine.

## Installed axes

Robot coordinates use X forward, Y left and Z up, in millimeters.

| Shaft | X | Z | Running radius | Working Y | Relative angular speed |
| --- | ---: | ---: | ---: | --- | ---: |
| N | 622.1565 | 161.3354 | 23.5875 | −175.75 to 162.2 | 1.0 |
| A1 | 582 | 228.6970 | 19.5373 | ±150 | 1.6 |
| C | 541 | 297.3919 | 16.3623 | ±150 | 1.6 |
| A2 | 482.5 | 319.3919 | 16.3623 | ±150 | 1.6 |
| E | 424 | 341.3919 | 16.3623 | ±150 | 1.6 |

The 15 mm N steering ring is centered at Y +16 with radius 25.3 mm. The new rollers use 300 mm cut lengths of WCP-1272 and WCP-1271 aluminum tube with a 0.5 mm bonded traction layer. Each end uses a WCP-1238 hub, cut WCP-0914 rounded hex stub, WCP-2057 flange bearing, WCP-0523 washer and WCP-0266 screw. A1 has two reducer sleeves. Bond the shafts and register surfaces using compatible retaining compounds. The shoulder screw and washer close the outside stack against the bearing inner race. The stub end is recessed 0.12 mm. Shaft ends require #10-32 tapping.

A WCP-0564 24T core bored to 26 mm and bonded to N drives a WCP-1420 15T pulley on A1. Each downstream pair uses two WCP-1420 pulleys. The HTD-5M pitch lengths are 255, 235, 200 and 200 mm in sequence, with 9 mm width. The side belts use backing envelopes without individual molded teeth. The original side supply loops are retained geometry. Confirm purchased lengths, pitch engagement, tension, alignment and loaded tracking before fabrication. Fixed centers assume nominal pitch paths. The model includes no adjustable tensioner.

Bond the keyed sockets at 204–210 mm on both sides over the full 6 mm depth using the 0.05 mm structural adhesive gap on all four flats. The right brace insert has 1.75 mm nominal relief. The smallest measured drive gap is 1.45 mm to the end block. Confirm under load. Two 1/8 inch polycarbonate liners lap the existing 5036 and 5096 faces by 63 mm. The liner tips stop at X 387 to clear the moving cheeks.

## Verification and reproduction

The sources in parts.json identify 68 WCP solids across nine part numbers. Some are cut or machined. Supplier geometry does not establish stock availability. The full assembly STEP includes commercial subcomponents as separate solids.

Run geo.py with the Bean CAD environment and the original local project caches. Then run patch.py, mesh.py, review.py, sweep.py and inertia_installed.py. The STEP export uses the R4B light host as the datum and reads back 120 revised parts. Host and full assembly hashes differ because the host excludes the turret, drives and sponsor panels. lite.py uses the Workbench mesh decimator on revised parts for match display only. It verifies exact quantized extents, occurrence identities, source metadata and unchanged legacy components.

The estimated head inertia at the 25.95 mm reference radius uses STEP principal shaft inertias and includes 80 g allowance and X60 rotor inertia. The pickup simulator uses the same 1.201033 kg effective mass. Belt traction, grip material, bond strength, sensor fidelity, impact loading, compression and residual backlash require physical testing.


## CAD build inputs

Set `BEAN_R4_CACHE` to the BioTurret-R2 cache root with the original R4B host, R4D and R4E preview assemblies and intakeMass replacements. The adjacent FrontStow, Dumper-F and bio27 vendor libraries supply the original donor files. Work in a writable copy of this directory and point lite.py at the Playground sources with `--play`. These are generation inputs. No cache is needed to download the complete STEP or run the simulation. To repeat the fold check alone, place the released host.bin and the parent verified.json beside sweep.py.
